import { test } from "node:test";
import assert from "node:assert/strict";
import { isNewOauthSignup } from "../src/lib/telemetry/oauth-signup.ts";

const CLICK = Date.parse("2026-12-16T12:00:00Z");
const MIN = 60 * 1000;

test("an account created after the Google click counts as a sign-up", () => {
  assert.equal(
    isNewOauthSignup({
      startedAt: CLICK,
      userCreatedAt: "2026-12-16T12:00:20Z",
      now: CLICK + MIN,
    }),
    true,
  );
});

test("a returning user signing in with Google is not a sign-up", () => {
  assert.equal(
    isNewOauthSignup({
      startedAt: CLICK,
      userCreatedAt: "2026-11-02T09:00:00Z",
      now: CLICK + MIN,
    }),
    false,
  );
});

test("a session that shows up long after the click is not counted", () => {
  assert.equal(
    isNewOauthSignup({
      startedAt: CLICK,
      userCreatedAt: "2026-12-16T12:00:20Z",
      now: CLICK + 16 * MIN,
    }),
    false,
  );
});

test("a missing or unreadable creation date is not counted", () => {
  assert.equal(isNewOauthSignup({ startedAt: CLICK, userCreatedAt: null, now: CLICK }), false);
  assert.equal(isNewOauthSignup({ startedAt: CLICK, userCreatedAt: "nope", now: CLICK }), false);
});
