import assert from "node:assert/strict";
import test from "node:test";
import {
  SITE_ORIGIN,
  chunkUrls,
  diffSitemapSignatures,
  parseSitemapSignatures,
} from "../src/lib/workflows/indexnow-sync/shared.ts";

test("sitemap parsing records URL modification markers", () => {
  const signatures = parseSitemapSignatures(`
    <urlset>
      <url><loc>${SITE_ORIGIN}/</loc><lastmod>2026-12-20</lastmod></url>
      <url><loc>${SITE_ORIGIN}/marketplace/example?a=1&amp;b=2</loc><lastmod>2026-12-19</lastmod></url>
    </urlset>`);
  assert.deepEqual(signatures, {
    [`${SITE_ORIGIN}/`]: "2026-12-20",
    [`${SITE_ORIGIN}/marketplace/example?a=1&b=2`]: "2026-12-19",
  });
});

test("sitemap parsing rejects URLs outside the published site", () => {
  assert.throws(
    () => parseSitemapSignatures("<urlset><url><loc>https://example.com/</loc></url></urlset>"),
    /non-production URL/,
  );
});

test("the first scan establishes a baseline without resubmitting the site", () => {
  const current = { [`${SITE_ORIGIN}/`]: "2026-12-20" };
  assert.deepEqual(diffSitemapSignatures(null, current), {
    changedUrls: [],
    removedUrls: [],
    isBaseline: true,
  });
});

test("unchanged sitemap signatures produce no IndexNow submission", () => {
  const current = { [`${SITE_ORIGIN}/`]: "2026-12-20" };
  assert.deepEqual(diffSitemapSignatures(current, current), {
    changedUrls: [],
    removedUrls: [],
    isBaseline: false,
  });
});

test("new, modified, and removed URLs are submitted exactly once", () => {
  const previous = {
    [`${SITE_ORIGIN}/changed`]: "2026-12-19",
    [`${SITE_ORIGIN}/removed`]: "2026-12-19",
    [`${SITE_ORIGIN}/same`]: "2026-12-19",
  };
  const current = {
    [`${SITE_ORIGIN}/changed`]: "2026-12-20",
    [`${SITE_ORIGIN}/new`]: "2026-12-20",
    [`${SITE_ORIGIN}/same`]: "2026-12-19",
  };
  assert.deepEqual(diffSitemapSignatures(previous, current), {
    changedUrls: [`${SITE_ORIGIN}/changed`, `${SITE_ORIGIN}/new`, `${SITE_ORIGIN}/removed`],
    removedUrls: [`${SITE_ORIGIN}/removed`],
    isBaseline: false,
  });
});

test("URL batches respect the configured protocol limit", () => {
  assert.deepEqual(chunkUrls(["a", "b", "c", "d", "e"], 2), [["a", "b"], ["c", "d"], ["e"]]);
  assert.deepEqual(chunkUrls([], 2), []);
  assert.throws(() => chunkUrls(["a"], 10_001), /Batch size/);
});
