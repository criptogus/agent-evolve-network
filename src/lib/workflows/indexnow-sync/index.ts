import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";
import { loadIndexNowDiff, saveIndexNowSnapshot, submitIndexNowBatch } from "./indexnow.server";
import { chunkUrls } from "./shared";
import { indexnowSyncV1 } from "./v1";

export const indexnowSync = createWorkflow({
  id: "indexnow-sync",
  version: "v2",
  description: "Submits only new, changed, and removed public sitemap URLs to IndexNow.",
  input: z.object({}),
  output: z.object({
    status: z.enum(["baseline", "submitted", "unchanged"]),
    scanned: z.number(),
    submitted: z.number(),
    removed: z.number(),
  }),
}).previousVersions([indexnowSyncV1]).handler(async (ctx) => {
  const snapshot = await ctx.step("detect-sitemap-changes", () => loadIndexNowDiff(), {
    timeout: 60000,
    retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
    meta: {
      title: "Detect sitemap changes",
      description: `Reads the published sitemap and the last saved snapshot.
- Compares every public URL and its last modification marker.
- Finds new, changed, and removed URLs.
- Does not resubmit unchanged pages.`,
    },
  });

  const batches = chunkUrls(snapshot.changedUrls);
  await Promise.all(
    batches.map((urls, index) =>
      ctx.step(`submit-indexnow-batch-${index}`, () => submitIndexNowBatch(urls), {
        timeout: 60000,
        retry: { maxAttempts: 3, backoff: "exponential", baseMs: 2000 },
        meta: {
          title: "Submit changed URLs",
          description: `Sends one batch of changed public URLs to IndexNow.
- Includes new, updated, and removed pages only.
- Sends no customer data.
- Sends up to 10,000 URLs together in one request, without per-page pauses.`,
          group: { id: "indexnow-batches", label: "IndexNow submission batches" },
        },
      }),
    ),
  );

  if (snapshot.isBaseline || snapshot.changedUrls.length > 0) {
    await ctx.step("save-indexnow-snapshot", () => saveIndexNowSnapshot(snapshot.current), {
      meta: {
        title: "Save sitemap snapshot",
        description:
          "Saves current URL markers after the first scan or a successful IndexNow submission so the next hourly run does not resubmit unchanged pages.",
        branches: [
          {
            id: "snapshot-save-required",
            description: "The first scan or a sitemap change requires a new snapshot",
          },
        ],
      },
    });
  }

  const submitted = snapshot.isBaseline ? 0 : snapshot.changedUrls.length;
  return {
    status: snapshot.isBaseline ? "baseline" : submitted > 0 ? "submitted" : "unchanged",
    scanned: Object.keys(snapshot.current).length,
    submitted,
    removed: snapshot.isBaseline ? 0 : snapshot.removedUrls.length,
  };
});
