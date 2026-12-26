import { toJsonRequired } from "@/lib/json";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase as anon } from "@/integrations/supabase/client";
import { requireAdmin } from "./middleware";

const PlanInput = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(80),
  monthly_runs_limit: z.number().int().min(0).max(10_000_000),
  max_installed_packages: z.number().int().min(0).max(100_000),
  price_cents: z.number().int().min(0).max(10_000_000),
  features: z.array(z.string().max(120)).max(20),
  sort_order: z.number().int().min(0).max(1000).default(0),
});

// Public — anyone can list plans (for pricing page etc.).
export const listPlansPublic = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await anon
    .from("plans")
    .select(
      "id,slug,name,monthly_runs_limit,max_installed_packages,price_cents,features,sort_order,monthly_credits",
    )
    .order("sort_order", { ascending: true });
  if (error) throw new Response(error.message, { status: 500 });
  return {
    plans: (data ?? []).map((plan) => ({
      ...plan,
      features: z.array(z.string()).parse(plan.features),
    })),
  };
});

// Admin listing must include internal plans without publishing them anonymously.
export const listPlansAdmin = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("plans").select("*").order("sort_order");
    if (error) throw new Response(error.message, { status: 500 });
    return {
      plans: (data ?? []).map((plan) => ({
        ...plan,
        features: z.array(z.string()).parse(plan.features),
      })),
    };
  });

export const upsertPlan = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d: unknown) => PlanInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase: _sbCtx } = context;
    const supabase = _sbCtx;
    const payload = { ...data, features: toJsonRequired(data.features) };
    const { data: row, error } = await supabase
      .from("plans")
      .upsert(payload, { onConflict: "slug" })
      .select()
      .single();
    if (error) throw new Response(error.message, { status: 500 });
    return { plan: row };
  });

export const deletePlan = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase: _sbCtx } = context;
    const supabase = _sbCtx;
    const { error } = await supabase.from("plans").delete().eq("id", data.id);
    if (error) throw new Response(error.message, { status: 500 });
    return { ok: true };
  });
