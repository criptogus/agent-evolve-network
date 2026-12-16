import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin as _supabaseAdmin } from "@/integrations/supabase/client.server";
const supabaseAdmin = _supabaseAdmin;
import { createTtlCache } from "@/lib/cache/ttl-cache";

export type MarketplaceItem = {
  id: string;
  slug: string;
  name: string;
  type: "skill" | "playbook" | "soul" | "guardrail";
  description: string;
  author_handle: string;
  author_verified: boolean;
  install_count: number;
  latest_version: string;
  vertical: string | null;
  created_at: string;
  price_credits: number;
  rating_avg: number;
  rating_count: number;
  rating_human_count: number;
  rating_human_avg: number;
  rating_agent_count: number;
  rating_agent_avg: number;
  /** Trust Score 0..1 from package_trust_scores; null when never scored. */
  trust_score: number | null;
  /** Evidence-gated verification flag from package_trust_scores. */
  trust_verified: boolean;
  trust_confidence: number | null;
};

type ListPayload = { items: MarketplaceItem[]; verticals: string[] };
const cache = createTtlCache<ListPayload>(5 * 60 * 1000, { max: 4 });

async function fetchMarketplace(): Promise<ListPayload> {
  const { data: pkgs, error } = await supabaseAdmin
    .from("packages")
    .select(
      "id, slug, name, type, description, author_handle, author_verified, install_count, latest_version, created_at, price_credits, vertical",
    )
    .eq("is_published", true)
    .eq("review_status", "approved")
    .order("install_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(2000);
  if (error) throw new Response(error.message, { status: 500 });

  const ids = (pkgs ?? []).map((p) => p.id);
  const verticalByPkg = new Map<string, string | null>();
  if (ids.length) {
    // Classification is public package metadata, kept in sync from the
    // latest version by the database — version content is never read here.
    for (const p of pkgs ?? []) verticalByPkg.set(p.id, p.vertical ?? null);
  }

  // Aggregate ratings per package (single grouped query)
  const ratingByPkg = new Map<
    string,
    {
      sum: number;
      count: number;
      humanSum: number;
      humanCount: number;
      agentSum: number;
      agentCount: number;
    }
  >();
  if (ids.length) {
    const { data: rs } = await supabaseAdmin
      .from("reviews")
      .select("package_id, rating, rater_kind")
      .in("package_id", ids);
    for (const r of rs ?? []) {
      const cur = ratingByPkg.get(r.package_id) ?? {
        sum: 0,
        count: 0,
        humanSum: 0,
        humanCount: 0,
        agentSum: 0,
        agentCount: 0,
      };
      cur.sum += r.rating;
      cur.count += 1;
      if (r.rater_kind === "agent") {
        cur.agentSum += r.rating;
        cur.agentCount += 1;
      } else {
        cur.humanSum += r.rating;
        cur.humanCount += 1;
      }
      ratingByPkg.set(r.package_id, cur);
    }
  }

  // Trust scores per package (single batched query, keyed by package id).
  // Fail soft: on any error every package renders as "Unscored".
  const trustByPkg = new Map<
    string,
    { score: number | null; verified: boolean; confidence: number | null }
  >();
  if (ids.length) {
    try {
      const { data: ts } = await supabaseAdmin
        .from("package_trust_scores")
        .select("package_id, score, verified, confidence")
        .in("package_id", ids);
      for (const t of ts ?? []) {
        const score = t.score == null ? null : Number(t.score);
        trustByPkg.set(t.package_id, {
          score: score != null && Number.isFinite(score) ? score : null,
          verified: Boolean(t.verified),
          confidence: t.confidence == null ? null : Number(t.confidence),
        });
      }
    } catch {
      /* trust data unavailable → leave map empty */
    }
  }

  const round2 = (n: number) => Math.round(n * 100) / 100;
  const items: MarketplaceItem[] = (pkgs ?? []).map((p) => {
    const rt = ratingByPkg.get(p.id) ?? {
      sum: 0,
      count: 0,
      humanSum: 0,
      humanCount: 0,
      agentSum: 0,
      agentCount: 0,
    };
    const trust = trustByPkg.get(p.id);
    return {
      ...p,
      type: p.type as MarketplaceItem["type"],
      vertical: verticalByPkg.get(p.id) ?? null,
      price_credits: p.price_credits ?? 0,
      rating_avg: rt.count ? round2(rt.sum / rt.count) : 0,
      rating_count: rt.count,
      rating_human_count: rt.humanCount,
      rating_human_avg: rt.humanCount ? round2(rt.humanSum / rt.humanCount) : 0,
      rating_agent_count: rt.agentCount,
      rating_agent_avg: rt.agentCount ? round2(rt.agentSum / rt.agentCount) : 0,
      trust_score: trust?.score ?? null,
      trust_verified: trust?.verified ?? false,
      trust_confidence: trust?.confidence ?? null,
    };
  });

  const vs = new Set<string>();
  for (const it of items) if (it.vertical) vs.add(it.vertical);
  return { items, verticals: Array.from(vs).sort() };
}

export const listMarketplace = createServerFn({ method: "GET" }).handler(
  async (): Promise<ListPayload> => cache.getOrLoad("all", fetchMarketplace),
);

export type RelatedPackage = Pick<
  MarketplaceItem,
  "slug" | "name" | "type" | "description" | "install_count" | "trust_score"
>;

/**
 * Up to three other packages a visitor of `slug` is likely to want next:
 * same vertical first, then same type, most installed first. Reads the cached
 * catalog, so it adds no database round trip on a warm server.
 */
export const getRelatedPackages = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => {
    const slug = (d as { slug?: unknown } | null)?.slug;
    if (typeof slug !== "string" || slug.length === 0 || slug.length > 200) {
      throw new Error("slug is required");
    }
    return { slug };
  })
  .handler(async ({ data }): Promise<RelatedPackage[]> => {
    const { items } = await cache.getOrLoad("all", fetchMarketplace);
    const self = items.find((i) => i.slug === data.slug);
    if (!self) return [];
    const others = items.filter((i) => i.slug !== data.slug);
    const sameVertical = self.vertical ? others.filter((i) => i.vertical === self.vertical) : [];
    const sameType = others.filter((i) => i.type === self.type && !sameVertical.includes(i));
    return [...sameVertical, ...sameType].slice(0, 3).map((i) => ({
      slug: i.slug,
      name: i.name,
      type: i.type,
      description: i.description.slice(0, 160),
      install_count: i.install_count,
      trust_score: i.trust_score,
    }));
  });
