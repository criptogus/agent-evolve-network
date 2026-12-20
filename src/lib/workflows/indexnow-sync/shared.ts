export const SITE_ORIGIN = "https://superagentskill.com";
export const INDEXNOW_KEY = "0fae882edb894f722707db2a00db8860";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const INDEXNOW_KEY_LOCATION = `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_MAX_URLS_PER_REQUEST = 10_000;

export type SitemapSignatures = Record<string, string>;

export type SitemapDiff = {
  changedUrls: string[];
  removedUrls: string[];
  isBaseline: boolean;
};

function decodeXml(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

function readTag(entry: string, tag: "loc" | "lastmod"): string | undefined {
  const match = new RegExp(`<${tag}>([^<]*)</${tag}>`).exec(entry);
  return match?.[1] ? decodeXml(match[1]).trim() : undefined;
}

export function parseSitemapSignatures(xml: string): SitemapSignatures {
  const signatures: SitemapSignatures = {};
  for (const match of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const entry = match[1] ?? "";
    const rawUrl = readTag(entry, "loc");
    if (!rawUrl) continue;
    const url = new URL(rawUrl);
    if (url.origin !== SITE_ORIGIN || url.protocol !== "https:") {
      throw new Error(`The sitemap contains a non-production URL: ${rawUrl}`);
    }
    signatures[url.href] = readTag(entry, "lastmod") ?? "";
  }
  if (Object.keys(signatures).length === 0) {
    throw new Error("The published sitemap contains no readable URLs.");
  }
  return signatures;
}

export function diffSitemapSignatures(
  previous: SitemapSignatures | null,
  current: SitemapSignatures,
): SitemapDiff {
  if (previous === null) return { changedUrls: [], removedUrls: [], isBaseline: true };

  const changed = Object.entries(current)
    .filter(([url, signature]) => previous[url] !== signature)
    .map(([url]) => url);
  const removed = Object.keys(previous).filter((url) => !(url in current));
  return {
    changedUrls: [...changed, ...removed].sort(),
    removedUrls: removed.sort(),
    isBaseline: false,
  };
}

export function chunkUrls(urls: string[], size = INDEXNOW_MAX_URLS_PER_REQUEST): string[][] {
  if (!Number.isInteger(size) || size < 1 || size > INDEXNOW_MAX_URLS_PER_REQUEST) {
    throw new Error(`Batch size must be between 1 and ${INDEXNOW_MAX_URLS_PER_REQUEST}.`);
  }
  const chunks: string[][] = [];
  for (let index = 0; index < urls.length; index += size) {
    chunks.push(urls.slice(index, index + size));
  }
  return chunks;
}
