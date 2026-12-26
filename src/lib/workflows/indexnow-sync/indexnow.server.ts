import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  SITE_ORIGIN,
  diffSitemapSignatures,
  parseSitemapSignatures,
  type SitemapSignatures,
} from "./shared";

const STATE_ID = "published-sitemap";
const signaturesSchema = z.record(z.string(), z.string());

export async function loadIndexNowDiff() {
  const [stateResult, sitemapResponse] = await Promise.all([
    supabaseAdmin.from("indexnow_state").select("url_signatures").eq("id", STATE_ID).maybeSingle(),
    fetch(`${SITE_ORIGIN}/sitemap.xml`, { headers: { Accept: "application/xml" } }),
  ]);
  if (stateResult.error)
    throw new Error(`Could not read IndexNow state: ${stateResult.error.message}`);
  if (!sitemapResponse.ok) {
    throw new Error(`Could not read the published sitemap [${sitemapResponse.status}].`);
  }

  const previous = stateResult.data
    ? signaturesSchema.parse(stateResult.data.url_signatures)
    : null;
  const current = parseSitemapSignatures(await sitemapResponse.text());
  return { current, ...diffSitemapSignatures(previous, current) };
}

export { submitIndexNowBatch } from "./submission.server";

export async function saveIndexNowSnapshot(signatures: SitemapSignatures): Promise<void> {
  const { error } = await supabaseAdmin.from("indexnow_state").upsert({
    id: STATE_ID,
    url_signatures: signatures,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(`Could not save IndexNow state: ${error.message}`);
}
