import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyReferrer } from "../src/lib/telemetry/visit-source.ts";

const OWN = "superagentskill.com";

test("a visit with no referrer has no source", () => {
  assert.equal(classifyReferrer("", OWN), "none");
  assert.equal(classifyReferrer("not a url", OWN), "none");
});

test("navigation inside the site is not a source", () => {
  assert.equal(classifyReferrer("https://superagentskill.com/pricing", OWN), "none");
  assert.equal(classifyReferrer("https://www.superagentskill.com/", OWN), "none");
});

test("search engines count as search", () => {
  assert.equal(classifyReferrer("https://www.google.com/", OWN), "search");
  assert.equal(classifyReferrer("https://www.google.com.hk/search?q=x", OWN), "search");
  assert.equal(classifyReferrer("https://duckduckgo.com/", OWN), "search");
});

test("any other site counts as a referral", () => {
  assert.equal(classifyReferrer("https://github.com/criptogus", OWN), "referral");
  assert.equal(classifyReferrer("https://zeroagency.ai/", OWN), "referral");
});
