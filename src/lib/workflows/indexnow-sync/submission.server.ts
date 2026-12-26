import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  INDEXNOW_KEY_LOCATION,
  INDEXNOW_MAX_URLS_PER_REQUEST,
  SITE_ORIGIN,
} from "./shared.ts";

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

  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(SITE_ORIGIN).hostname,
      key: INDEXNOW_KEY,
      keyLocation: INDEXNOW_KEY_LOCATION,
      urlList: urls,
    }),
    signal: AbortSignal.timeout(45000),
  });
  if (![200, 202].includes(response.status)) {
    const body = await response.text();
    throw new Error(`IndexNow submission failed [${response.status}]: ${body.slice(0, 500)}`);
  }
  return urls.length;
}