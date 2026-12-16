import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useTrack } from "@/lib/telemetry/use-track";
import {
  clearPendingOauth,
  isNewOauthSignup,
  readPendingOauth,
} from "@/lib/telemetry/oauth-signup";

/**
 * Mounted at the root: counts a Google or GitHub sign-up when the visitor
 * comes back signed in to an account created after they clicked the button.
 */
export function OauthSignupTracker() {
  const { user } = useAuth();
  const track = useTrack();

  useEffect(() => {
    if (!user) return;
    const pending = readPendingOauth();
    if (!pending) return;
    const isNew = isNewOauthSignup({
      startedAt: pending.startedAt,
      userCreatedAt: user.created_at,
      now: Date.now(),
    });
    if (!isNew) {
      clearPendingOauth();
      return;
    }
    window.__lovableEvents?.track?.("project.signup_completed", { method: pending.method });
    // Cleared only once the event is sent, so a redirect right after sign-in
    // lets the next page send it instead of losing it.
    void track("signup_completed", { method: pending.method }).finally(clearPendingOauth);
  }, [user, track]);

  return null;
}
