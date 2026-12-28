import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const source = fs.readFileSync(new URL("../src/routes/sitemap[.]xml.tsx", import.meta.url), "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
type RouteConfig = { server: { handlers: { GET: () => Promise<Response> } } };
let route: RouteConfig | undefined;
const query = {
  select: () => query,
  eq: () => query,
  order: () => query,
  limit: async () => ({ data: [], error: null }),
};
const db = { from: () => query };
const requireStub = (name: string) => {
  if (name === "@tanstack/react-router")
    return { createFileRoute: () => (value: RouteConfig) => (route = value) };
  if (name.includes("client.server")) return { supabaseAdmin: db };
  if (name.includes("use-cases")) return { USE_CASES: [] };
  if (name.includes("comparisons")) return { COMPARISONS: [] };
  if (name.includes("connect-clients"))
    return {
      CONNECT_SITEMAP_SLUGS: [
        "claude",
        "claude-code",
        "cursor",
        "codex",
        "vscode",
        "lovable",
        "hermes",
        "openclaw",
      ],
    };
  if (name.includes("version")) return { PLATFORM_BUILD_DATE: "2026-12-28" };
  if (name.includes("agents/catalog"))
    return { listAgentSummaries: () => [{ slug: "cto" }, { slug: "cmo" }] };
  throw new Error(name);
};
Function("require", "exports", js)(requireStub, {});
test("public sitemap excludes intentional noindex and authenticated routes", async () => {
  assert.ok(route);
  const response = await route.server.handlers.GET();
  assert.equal(response.status, 200);
  const xml = await response.text();
  for (const path of ["/signup", "/skillforge", "/login", "/account"])
    assert.ok(!xml.includes(`<loc>https://superagentskill.com${path}</loc>`), path);
  assert.ok(xml.includes("<loc>https://superagentskill.com/marketplace</loc>"));
  assert.ok(xml.includes("<loc>https://superagentskill.com/docs/mcp</loc>"));
});

test("public sitemap lists every Agent Store agent page", async () => {
  assert.ok(route);
  const xml = await (await route.server.handlers.GET()).text();
  for (const slug of ["cto", "cmo"])
    assert.ok(xml.includes(`<loc>https://superagentskill.com/agents/${slug}</loc>`), slug);
});
