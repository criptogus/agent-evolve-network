export const TOKEN_ACTIVITY_INTERVAL_MS = 5 * 60 * 1000;

/** Activity is approximate telemetry, never an authentication requirement. */
export async function touchTokenIfStale(
  lastUsedAt: string | null,
  write: (timestamp: string, cutoff: string) => Promise<unknown>,
  now = Date.now(),
): Promise<void> {
  const cutoff = now - TOKEN_ACTIVITY_INTERVAL_MS;
  if (lastUsedAt !== null && Date.parse(lastUsedAt) > cutoff) return;
  try {
    await write(new Date(now).toISOString(), new Date(cutoff).toISOString());
  } catch {
    // A telemetry failure must not reject an otherwise verified bearer.
  }
}