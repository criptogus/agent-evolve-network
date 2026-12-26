import { errorField } from "@/lib/errors";
import { useCallback, useState } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe, getStripeEnvironment, getStripeEnvironmentSafe } from "@/lib/stripe";
import { createCheckoutSession } from "@/lib/payments.functions";

interface Props {
  priceId: string;
  quantity?: number;
  adjustableQuantity?: boolean;
  returnUrl?: string;
}

export function StripeEmbeddedCheckout({
  priceId,
  quantity,
  adjustableQuantity,
  returnUrl,
}: Props) {
  const [error, setError] = useState<string | null>(null);

  const fetchClientSecret = useCallback(async (): Promise<string> => {
    try {
      const result = await createCheckoutSession({
        data: {
          priceId,
          quantity,
          adjustableQuantity,
          returnUrl: returnUrl || window.location.href,
          environment: getStripeEnvironment(),
        },
      });
      if ("error" in result) throw new Error(result.error);
      setError(null);
      return result.clientSecret;
    } catch (e) {
      const message = errorField(e, "message") ?? "Could not create checkout session";
      setError(message);
      throw new Error(message);
    }
  }, [priceId, quantity, adjustableQuantity, returnUrl]);

  // A build without a usable payments token must not throw during render
  // (that takes the whole page down) and must never fall back to live.
  if (!getStripeEnvironmentSafe()) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-border bg-muted p-4 text-sm text-foreground"
      >
        <p className="font-medium">Checkout is unavailable right now</p>
        <p className="mt-1 text-muted-foreground">
          Payments are not set up for this version of the site. No charge was made. Please try
          again later.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
      >
        <p className="font-medium">Checkout could not be opened</p>
        <p className="mt-1 break-words text-destructive/90">{error}</p>
        <p className="mt-2 text-xs text-destructive/80">
          If this keeps happening, contact support with the message above.
        </p>
      </div>
    );
  }

  return (
    <div id="checkout">
      <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
