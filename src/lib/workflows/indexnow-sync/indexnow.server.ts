import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  INDEXNOW_KEY_LOCATION,
  INDEXNOW_MAX_URLS_PER_REQUEST,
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

export async function submitIndexNowBatch(urls: string[]): Promise<number> {
  if (urls.length === 0 || urls.length > INDEXNOW_MAX_URLS_PER_REQUEST) {
    throw new Error(`An IndexNow batch must contain 1 to ${INDEXNOW_MAX_URLS_PER_REQUEST} URLs.`);
  }
  for (const value of urls) {
    const url = new URL(value);
    if (url.origin !== SITE_ORIGIN || url.protocol !== "https:") {
      throw new Error(`Only published ${SITE_ORIGIN} URLs can be submitted.`);
    }
  }

  for (const [position, singleUrl] of urls.entries()) {
    if (position > 0) await new Promise(resolve => setTimeout(resolve, 500));
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_ORIGIN).hostname,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList: [singleUrl],
      }),
    });
    if (![200, 202].includes(response.status)) {
      const body = await response.text();
      throw new Error(`IndexNow submission failed [${response.status}]: ${body.slice(0, 500)}`);
    }
  }
  return urls.length;
}

export async function saveIndexNowSnapshot(signatures: SitemapSignatures): Promise<void> {
  const { error } = await supabaseAdmin.from("indexnow_state").upsert({
    id: STATE_ID,
    url_signatures: signatures,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(`Could not save IndexNow state: ${error.message}`);
}
