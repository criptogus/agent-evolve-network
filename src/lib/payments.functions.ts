import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  isSeatPrice,
  resolveCheckoutQuantity,
  shouldEnableAdjustableQuantity,
  validateReturnUrl,
} from "@/lib/checkout-quantity";
import { pickPortalCustomer } from "@/lib/subscription-entitlements";
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";

export type CheckoutSessionResult = { clientSecret: string } | { error: string };
export type PortalSessionResult = { url: string } | { error: string };

export type CheckoutSessionInput = {
  priceId: string;
  quantity?: number;
  /** When true, Checkout lets the buyer change quantity (1–100). */
  adjustableQuantity?: boolean;
  returnUrl: string;
  environment: StripeEnv;
};

async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId?: string },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    if (found.data.length) return found.data[0].id;
  }
  // Search can lag a minute behind a new customer, so fall back to email to avoid
  // splitting one buyer's Pro and Agent Pass across two customers.
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    if (existing.data.length) {
      const customer = existing.data[0];
      if (options.userId && customer.metadata?.userId !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

export const createCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: CheckoutSessionInput) => {
    if (!/^[a-zA-Z0-9_-]+$/.test(data.priceId)) throw new Error("Invalid priceId");
    if (data.environment !== "sandbox" && data.environment !== "live") {
      throw new Error("Invalid environment");
    }
    // Only seat-based prices can be bought in quantity; everything else is 1.
    const quantity = resolveCheckoutQuantity(data.priceId, data.quantity);
    const returnUrl = validateReturnUrl(data.returnUrl);
    return {
      priceId: data.priceId,
      quantity,
      ...(typeof data.adjustableQuantity === "boolean" && {
        adjustableQuantity: data.adjustableQuantity,
      }),
      returnUrl,
      environment: data.environment,
    };
  })
  .handler(async ({ data, context }): Promise<CheckoutSessionResult> => {
    // Always derive identity from the verified session — never trust client input.
    const { userId, claims } = context as { userId: string; claims?: { email?: string } };
    const email = typeof claims?.email === "string" ? claims.email : undefined;

    try {
      const stripe = createStripeClient(data.environment);

      const prices = await stripe.prices.list({ lookup_keys: [data.priceId] });
      if (!prices.data.length)
        throw new Error(`Price "${data.priceId}" not found in ${data.environment}`);
      const stripePrice = prices.data[0];
      const isRecurring = stripePrice.type === "recurring";

      const customerId = await resolveOrCreateCustomer(stripe, { email, userId });

      let productDescription: string | undefined;
      if (!isRecurring) {
        const productId =
          typeof stripePrice.product === "string" ? stripePrice.product : stripePrice.product.id;
        const product = await stripe.products.retrieve(productId);
        productDescription = product.name;
      }

      const quantity = data.quantity || 1;
      const adjustable =
        isSeatPrice(data.priceId) &&
        shouldEnableAdjustableQuantity({
          priceId: data.priceId,
          quantity,
          adjustableQuantity: data.adjustableQuantity,
        });

      const session = await stripe.checkout.sessions.create({
        line_items: [
          {
            price: stripePrice.id,
            quantity,
            ...(adjustable &&
              isRecurring && {
                adjustable_quantity: { enabled: true, minimum: 1, maximum: 100 },
              }),
          },
        ],
        mode: isRecurring ? "subscription" : "payment",
        // `embedded` was removed by Stripe — sessions 400 with it.
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        customer: customerId,
        // Stripe Tax not enabled: GetTaxSettings returns unsupported for this account's country (BR).
        // Re-enable automatic_tax + billing_address_collection when Stripe Tax is available.
        ...(!isRecurring && { payment_intent_data: { description: productDescription } }),
        metadata: { userId },
        ...(isRecurring && { subscription_data: { metadata: { userId } } }),
      });

      if (!session.client_secret) return { error: "Stripe did not return a client secret" };
      return { clientSecret: session.client_secret };
    } catch (error) {
      console.error("createCheckoutSession failed", error);
      return { error: getStripeErrorMessage(error) };
    }
  });

export const createPortalSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { returnUrl?: string; environment: StripeEnv }) => {
    if (data.environment !== "sandbox" && data.environment !== "live") {
      throw new Error("Invalid environment");
    }
    return {
      environment: data.environment,
      ...(data.returnUrl !== undefined && { returnUrl: validateReturnUrl(data.returnUrl) }),
    };
  })
  .handler(async ({ data, context }): Promise<PortalSessionResult> => {
    const { supabase: _sbCtx, userId } = context;
    const supabase = _sbCtx;

    const { data: rows, error } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id, price_id, status, current_period_end")
      .eq("user_id", userId)
      .eq("environment", data.environment)
      .order("created_at", { ascending: false })
      .limit(20);
    // Open the portal for the billing account that holds the plan being paid for.
    const customerId = pickPortalCustomer(rows ?? []);
    if (error || !customerId) {
      return { error: "No billing account found for this environment yet." };
    }

    try {
      const stripe = createStripeClient(data.environment);
      const portal = await stripe.billingPortal.sessions.create({
        customer: customerId,
        ...(data.returnUrl && { return_url: data.returnUrl }),
      });
      return { url: portal.url };
    } catch (err) {
      console.error("createPortalSession failed", err);
      return { error: getStripeErrorMessage(err) };
    }
  });
