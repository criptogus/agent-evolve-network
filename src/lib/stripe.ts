import { loadStripe, type Stripe } from "@stripe/stripe-js";

type StripeEnv = "sandbox" | "live";

const clientToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;

/**
 * Derive the environment from the token PREFIX, never from its mere presence.
 * A missing/unknown token yields null: callers must show "checkout unavailable"
 * and must never assume "live".
 */
export function paymentsEnvironmentFromToken(token: string | undefined | null): StripeEnv | null {
  if (token?.startsWith("pk_test_")) return "sandbox";
  if (token?.startsWith("pk_live_")) return "live";
  return null;
}

function paymentsEnvironment(): StripeEnv {
  const env = paymentsEnvironmentFromToken(clientToken);
  if (env) return env;
  throw new Error(
    "Payments are not configured for this build (missing or invalid VITE_PAYMENTS_CLIENT_TOKEN).",
  );
}

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    paymentsEnvironment();
    stripePromise = loadStripe(clientToken as string);
  }
  return stripePromise;
}

export function getStripeEnvironment(): StripeEnv {
  return paymentsEnvironment();
}

/** Non-throwing variant: null when this build has no usable payments token. */
export function getStripeEnvironmentSafe(): StripeEnv | null {
  return paymentsEnvironmentFromToken(clientToken);
}
