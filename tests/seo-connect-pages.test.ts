import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { CONNECT_SITEMAP_SLUGS, connectCanonicalPath } from "../src/lib/seo/connect-clients.ts";

test("claude-desktop declares /connect/claude as canonical, other clients stay self-canonical", () => {
  assert.equal(connectCanonicalPath("claude-desktop"), "/connect/claude");
  assert.equal(connectCanonicalPath("claude"), "/connect/claude");
  for (const slug of [
    "claude-code",
    "cursor",
    "codex",
    "vscode",
    "lovable",
    "hermes",
    "openclaw",
  ]) {
    assert.equal(connectCanonicalPath(slug), `/connect/${slug}`);
  }
});

test("sitemap lists indexable connect client pages and the two new SEO pages", () => {
  const source = fs.readFileSync(
    new URL("../src/routes/sitemap[.]xml.tsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /CONNECT_SITEMAP_SLUGS/);
  assert.match(source, /\/tools\/skill-md-checker/);
  assert.match(source, /\/alternatives\/skills-sh/);
  assert.ok(!CONNECT_SITEMAP_SLUGS.includes("claude-desktop"));
  for (const slug of [
    "claude",
    "claude-code",
    "cursor",
    "codex",
    "vscode",
    "lovable",
    "hermes",
    "openclaw",
  ]) {
    assert.ok(CONNECT_SITEMAP_SLUGS.includes(slug as (typeof CONNECT_SITEMAP_SLUGS)[number]), slug);
  }
});

test("approved SEO copy avoids dashes, confirmation markers, and backstage phrasing", () => {
  const files = [
    "../src/lib/seo/connect-clients.ts",
    "../src/routes/tools.skill-md-checker.tsx",
    "../src/routes/alternatives.skills-sh.tsx",
  ];
  const banned = [
    "\u2014",
    "\u2013",
    "TO CONFIRM",
    "homepage says",
    "llms.txt says",
    "current page says",
    "/connect page gives",
    "/evaluation",
    "telemetry",
  ];
  for (const file of files) {
    const text = fs.readFileSync(new URL(file, import.meta.url), "utf8");
    for (const phrase of banned) {
      assert.equal(text.includes(phrase), false, `${file} contains ${phrase}`);
    }
  }
});
