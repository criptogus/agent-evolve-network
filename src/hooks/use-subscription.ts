import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironmentSafe } from "@/lib/stripe";
import { useAuth } from "./use-auth";
import { getSubscriptionEntitlements, pickPortalCustomer } from "@/lib/subscription-entitlements";

type Sub = {
  status: string;
  product_id: string | null;
  price_id: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  stripe_customer_id: string | null;
  price_cents: number | null;
  currency: string | null;
};

export function useSubscription() {
  const { user } = useAuth();
  const [subs, setSubs] = useState<Sub[]>([]);
  const [loading, setLoading] = useState(true);
  // Id of the user whose subscription row was last read; lets callers wait for a
  // fresh answer after sign-in instead of trusting the signed-out default.
  const [checkedUserId, setCheckedUserId] = useState<string | null>(null);

  const env = getStripeEnvironmentSafe();

  const refetch = async () => {
    if (!user || !env) {
      setSubs([]);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("subscriptions")
      .select(
        "status, product_id, price_id, current_period_end, cancel_at_period_end, stripe_customer_id, price_cents, currency",
      )
      .eq("user_id", user.id)
      .eq("environment", env)
      .order("created_at", { ascending: false });
    setSubs(data ?? []);
    setCheckedUserId(user.id);
    setLoading(false);
  };

  useEffect(() => {
    refetch();
    if (!user) return;
    const channel = supabase
      .channel(`subs:${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "subscriptions", filter: `user_id=eq.${user.id}` },
        () => refetch(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, env]);

  const entitlements = getSubscriptionEntitlements(subs);
  // Granted plans have no Stripe customer, so the billing portal cannot open for them.
  const hasBillingAccount = pickPortalCustomer(subs) !== null;
  // Existing feature consumers use isActive as their Pro gate.
  return {
    ...entitlements,
    loading,
    isActive: entitlements.isPro,
    hasBillingAccount,
    checkedUserId,
    environment: env,
    refetch,
  };
}
