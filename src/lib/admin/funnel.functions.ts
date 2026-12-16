import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Aggregate counts per funnel event over the last N days. Admin only. */
export const getMcpFunnelSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        days: z.number().int().min(1).max(90).optional(),
        exclude_bots: z.boolean().optional(),
      })
      .parse(d ?? {}),
  )
  .handler(async ({ context, data }) => {
    const { supabase: _sb } = context;
    const supabase = _sb;
    const excludeBots = data.exclude_bots ?? true;
    const { data: rows, error } = await supabase.rpc("mcp_funnel_summary", {
      _days: data.days ?? 7,
      _exclude_bots: excludeBots,
    });
    if (error) throw new Response(error.message, { status: 403 });
    return {
      days: data.days ?? 7,
      exclude_bots: excludeBots,
      events: (rows ?? []) as Array<{ event: string; count: number; distinct_users: number }>,
    };
  });

/** Human vs bot split per event. Admin only. */
export const getMcpFunnelTrafficBreakdown = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ days: z.number().int().min(1).max(90).optional() }).parse(d ?? {}),
  )
  .handler(async ({ context, data }) => {
    const { supabase: _sb } = context;
    const supabase = _sb;
    const { data: rows, error } = await supabase.rpc("mcp_funnel_traffic_breakdown", {
      _days: data.days ?? 7,
    });
    if (error) throw new Response(error.message, { status: 403 });
    return {
      days: data.days ?? 7,
      rows: (rows ?? []) as Array<{
        event: string;
        human_count: number;
        bot_count: number;
        human_distinct: number;
        bot_distinct: number;
      }>,
    };
  });

/** Top User-Agent families (bots + humans). Admin only. */
export const getMcpFunnelUaFamilies = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        days: z.number().int().min(1).max(90).optional(),
        limit: z.number().int().min(1).max(100).optional(),
      })
      .parse(d ?? {}),
  )
  .handler(async ({ context, data }) => {
    const { supabase: _sb } = context;
    const supabase = _sb;
    const { data: rows, error } = await supabase.rpc("mcp_funnel_ua_families", {
      _days: data.days ?? 7,
      _limit: data.limit ?? 20,
    });
    if (error) throw new Response(error.message, { status: 403 });
    return {
      days: data.days ?? 7,
      rows: (rows ?? []) as Array<{ ua_family: string; is_bot: boolean; count: number }>,
    };
  });

const SOURCE_EVENTS = ["hero_viewed", "cta_clicked", "signup_viewed", "signup_completed"] as const;

/**
 * Landing and signup events split by where the visit came from: search,
 * another site, or no source at all. Events recorded before the source was
 * captured have none and are left out. Admin only (table RLS).
 */
export const getFunnelBySource = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ days: z.number().int().min(1).max(90).optional() }).parse(d ?? {}),
  )
  .handler(async ({ context, data }) => {
    const supabase = context.supabase;
    const days = data.days ?? 7;
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const count = async (event: string, sources: string[]) => {
      const { count: n, error } = await supabase
        .from("mcp_funnel_events")
        .select("id", { count: "exact", head: true })
        .eq("event", event)
        .gte("created_at", since)
        .in("props->>source", sources)
        .neq("props->>is_bot", "true");
      if (error) throw new Response(error.message, { status: 403 });
      return n ?? 0;
    };
    const rows = await Promise.all(
      SOURCE_EVENTS.map(async (event) => {
        const [with_source, without_source] = await Promise.all([
          count(event, ["search", "referral"]),
          count(event, ["none"]),
        ]);
        return { event, with_source, without_source };
      }),
    );
    return { days, rows };
  });
