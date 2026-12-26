/**
 * Where this visit came from, decided once per browser tab from the first
 * page's referrer: "search", "referral" (another site) or "none" (typed URL,
 * bookmark, app or automated traffic). Visits with no source behave very
 * differently from referred ones, so reports split on it.
 */
export type VisitSource = "search" | "referral" | "none";

const SEARCH_HOSTS = /(^|\.)(google|bing|duckduckgo|yahoo|yandex|baidu|ecosia|brave|kagi|startpage)\./i;

export function classifyReferrer(referrer: string, ownHost: string): VisitSource {
  if (!referrer) return "none";
  let host: string;
  try {
    host = new URL(referrer).hostname;
  } catch {
    return "none";
  }
  if (!host || host === ownHost || host.replace(/^www\./, "") === ownHost.replace(/^www\./, "")) {
    return "none";
  }
  return SEARCH_HOSTS.test(host) ? "search" : "referral";
}

/** Browser-only. Remembers the first answer for the tab so later pages keep it. */
export function getVisitSource(): VisitSource {
  const KEY = "sas_visit_source";
  try {
    const stored = window.sessionStorage.getItem(KEY);
    if (stored === "search" || stored === "referral" || stored === "none") return stored;
    const source = classifyReferrer(document.referrer, window.location.hostname);
    window.sessionStorage.setItem(KEY, source);
    return source;
  } catch {
    return "none";
  }
}
