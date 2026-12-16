/**
 * Sign-ups through Google or GitHub finish on the way back from the provider,
 * so the click only leaves a marker here and the root layout counts the
 * sign-up once a session shows up for an account created after that click.
 * Returning users who sign in the same way are not counted.
 */
export type OauthMethod = "google" | "github";

export type PendingOauth = { method: OauthMethod; startedAt: number };

const KEY = "sas_pending_oauth_signup";
/** How long after the click a returning session can still count. */
export const OAUTH_RETURN_WINDOW_MS = 15 * 60 * 1000;
/** Allowance for the visitor's clock running ahead of the server's. */
export const CLOCK_SKEW_MS = 2 * 60 * 1000;

export function isNewOauthSignup(input: {
  startedAt: number;
  userCreatedAt: string | null | undefined;
  now: number;
}): boolean {
  const { startedAt, userCreatedAt, now } = input;
  if (!userCreatedAt) return false;
  const created = Date.parse(userCreatedAt);
  if (!Number.isFinite(created)) return false;
  if (now - startedAt > OAUTH_RETURN_WINDOW_MS) return false;
  return created >= startedAt - CLOCK_SKEW_MS;
}

/** Browser-only. Call right before handing the visitor to the provider. */
export function markOauthStarted(method: OauthMethod): void {
  try {
    const pending: PendingOauth = { method, startedAt: Date.now() };
    window.localStorage.setItem(KEY, JSON.stringify(pending));
  } catch {
    /* storage unavailable: the sign-up simply is not counted */
  }
}

export function readPendingOauth(): PendingOauth | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const rec = parsed as Record<string, unknown>;
    const method = rec["method"];
    const startedAt = rec["startedAt"];
    if ((method !== "google" && method !== "github") || typeof startedAt !== "number") return null;
    return { method, startedAt };
  } catch {
    return null;
  }
}

export function clearPendingOauth(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
