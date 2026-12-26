const SITE_ORIGIN = "https://superagentskill.com";
const INDEXNOW_KEY = "0fae882edb894f722707db2a00db8860";
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const KEY_LOCATION = `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`;
const MAX_URLS_PER_REQUEST = 10_000;

function decodeXml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

async function readSitemapUrls() {
  const response = await fetch(`${SITE_ORIGIN}/sitemap.xml`, {
    headers: { Accept: "application/xml" },
  });
  if (!response.ok) {
    throw new Error(`Could not read the sitemap [${response.status}]: ${await response.text()}`);
  }
  const xml = await response.text();
  return Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => decodeXml(match[1] ?? ""));
}

function validateUrls(values) {
  const urls = [...new Set(values.map((value) => new URL(value).href))];
  if (urls.length === 0) throw new Error("No URLs were supplied.");
  if (urls.length > MAX_URLS_PER_REQUEST) {
    throw new Error(`IndexNow accepts at most ${MAX_URLS_PER_REQUEST} URLs per request.`);
  }
  for (const value of urls) {
    const url = new URL(value);
    if (url.origin !== SITE_ORIGIN || url.protocol !== "https:") {
      throw new Error(`Only published ${SITE_ORIGIN} URLs can be submitted: ${value}`);
    }
  }
  return urls;
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const useSitemap = args.includes("--sitemap");
const explicitUrls = args.filter((arg) => !arg.startsWith("--"));

if (!useSitemap && explicitUrls.length === 0) {
  throw new Error(
    "Pass one or more changed URLs, or --sitemap for the initial full-catalog submission. Add --dry-run to validate without sending.",
  );
}

const urls = validateUrls(useSitemap ? await readSitemapUrls() : explicitUrls);
const payload = {
  host: new URL(SITE_ORIGIN).hostname,
  key: INDEXNOW_KEY,
  keyLocation: KEY_LOCATION,
  urlList: urls,
};

if (dryRun) {
  console.log(`Validated ${urls.length} URLs for ${KEY_LOCATION}; nothing was sent.`);
} else {
  for (const [position, singleUrl] of urls.entries()) {
    if (position > 0) await new Promise(resolve => setTimeout(resolve, 500));
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ ...payload, urlList: [singleUrl] }),
    });
    const body = await response.text();
    if (![200, 202].includes(response.status)) throw new Error(`IndexNow submission failed [${response.status}]: ${body}`);
  }
  console.log(`IndexNow accepted ${urls.length} URLs.`);
}
