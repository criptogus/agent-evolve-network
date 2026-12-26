import assert from "node:assert/strict";
import test from "node:test";
import { submitIndexNowBatch } from "../src/lib/workflows/indexnow-sync/submission.server.ts";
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

test("release-sized and maximum batches use one request without per-page delays", async (t) => {
  for (const size of [190, 10_000]) {
    const urls = Array.from({ length: size }, (_, i) => `${SITE_ORIGIN}/marketplace/skill-${i}`);
    const request = t.mock.method(globalThis, "fetch", async (_url, init) => {
      assert.deepEqual(JSON.parse(String(init?.body)).urlList, urls);
      assert.equal(init?.method, "POST");
      assert.ok(init?.signal instanceof AbortSignal);
      return new Response(null, { status: 202 });
    });
    const delay = t.mock.method(globalThis, "setTimeout", () => {
      throw new Error("Per-page delays must not be used");
    });
    assert.equal(await submitIndexNowBatch(urls), size);
    assert.equal(request.mock.callCount(), 1);
    assert.equal(delay.mock.callCount(), 0);
    request.mock.restore();
    delay.mock.restore();
  }
});

test("invalid batches fail before any network request", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () => new Response());
  await assert.rejects(submitIndexNowBatch([]), /1 to 10000/);
  await assert.rejects(submitIndexNowBatch(Array(10_001).fill(`${SITE_ORIGIN}/`)), /1 to 10000/);
  await assert.rejects(submitIndexNowBatch([`${SITE_ORIGIN}/`, "https://example.com/"]), /Only published/);
  assert.equal(request.mock.callCount(), 0);
});

test("provider failure or request timeout rejects the submission instead of reporting success", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () => new Response("Unavailable", { status: 503 }));
  await assert.rejects(submitIndexNowBatch([`${SITE_ORIGIN}/`]), /503.*Unavailable/);
  request.mock.mockImplementation(async () => { throw new DOMException("Timed out", "TimeoutError"); });
  await assert.rejects(submitIndexNowBatch([`${SITE_ORIGIN}/`]), { name: "TimeoutError" });
});
