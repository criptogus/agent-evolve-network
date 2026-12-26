import { test } from "node:test";
import assert from "node:assert/strict";
import { statelessMcpGetResponse } from "../src/lib/mcp/stateless-get.ts";
import { touchTokenIfStale, TOKEN_ACTIVITY_INTERVAL_MS } from "../src/lib/auth/token-activity.ts";
import { touchMcpToken } from "../src/lib/auth/token-activity.server.ts";

test("stateless GET notification streams terminate with 405 with or without a session", async () => {
  for (const session of [false, true]) {
    const headers: Record<string, string> = { Accept: "text/event-stream" };
    if (session) headers["Mcp-Session-Id"] = "test-session";
    const response = statelessMcpGetResponse(new Request("https://example.com/api/public/mcp", { headers }), {
      "Access-Control-Allow-Origin": "*",
    });
    assert.ok(response);
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), "*");
    assert.equal(response.headers.get("Allow"), "POST, DELETE, OPTIONS");
    assert.equal((await response.json()).error.code, -32000);
  }
});

test("POST, DELETE and OPTIONS continue to the existing MCP handler", () => {
  for (const method of ["POST", "DELETE", "OPTIONS"]) {
    assert.equal(statelessMcpGetResponse(new Request("https://example.com/api/mcp", { method }), {}), null);
  }
});

const now = Date.parse("2026-12-26T11:00:00Z");
test("fresh activity skips writes, including future timestamps", async () => {
  for (const timestamp of [now, now - TOKEN_ACTIVITY_INTERVAL_MS + 1, now + 1000]) {
    await touchTokenIfStale(new Date(timestamp).toISOString(), async () => assert.fail("unnecessary write"), now);
  }
});

test("first use and activity at least five minutes old write the current time and cutoff", async () => {
  for (const timestamp of [null, new Date(now - TOKEN_ACTIVITY_INTERVAL_MS).toISOString()]) {
    let writes = 0;
    await touchTokenIfStale(timestamp, async (value, cutoff) => {
      writes++;
      assert.equal(value, "2026-12-26T11:00:00.000Z");
      assert.equal(cutoff, "2026-12-26T10:55:00.000Z");
    }, now);
    assert.equal(writes, 1);
  }
});

test("activity write failures do not fail verified authentication", async () => {
  await assert.doesNotReject(touchTokenIfStale(null, async () => { throw new Error("telemetry unavailable"); }, now));
});

test("persisted activity is rechecked and writes are scoped to the verified token", async () => {
  const calls: Array<[string, unknown]> = [];
  const query = {
    update(value: unknown) { calls.push(["update", value]); return this; },
    eq(column: string, value: string) { calls.push([column, value]); return this; },
    async or(filter: string) { calls.push(["filter", filter]); return { error: null }; },
  };
  const client = { from(table: string) { calls.push(["table", table]); return query; } };
  await touchMcpToken(client as unknown as Parameters<typeof touchMcpToken>[0], { id: "verified-token", last_used_at: null });
  assert.deepEqual(calls[0], ["table", "mcp_tokens"]);
  assert.deepEqual(calls[2], ["id", "verified-token"]);
  const timestamp = (calls[1]?.[1] as { last_used_at: string }).last_used_at;
  const cutoff = new Date(Date.parse(timestamp) - TOKEN_ACTIVITY_INTERVAL_MS).toISOString();
  assert.deepEqual(calls[3], ["filter", `last_used_at.is.null,last_used_at.lte.${cutoff}`]);
  calls.length = 0;
  await touchMcpToken(client as unknown as Parameters<typeof touchMcpToken>[0], { id: "verified-token", last_used_at: timestamp });
  assert.equal(calls.length, 0, "recent activity must not even issue an UPDATE");
});