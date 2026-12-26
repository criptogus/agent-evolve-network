import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";

const TYPES = ["skill", "playbook", "soul", "guardrail"] as const;

type SearchArgs = { query?: unknown; type?: unknown; limit?: unknown };
type SearchResult = { slug: string; type: string; name: string; snippet: string };

/** Same public search the site uses; validates the arguments before any request. */
async function searchCatalog({ query, type, limit }: SearchArgs, signal?: AbortSignal) {
  if (typeof query !== "string" || query.trim().length < 2) {
    throw new Error("query must be text with at least 2 characters.");
  }
  if (type !== undefined && !TYPES.some((t) => t === type)) {
    throw new Error(`Unknown type; expected ${TYPES.join(", ")}.`);
  }
  if (limit !== undefined && (!Number.isInteger(limit) || Number(limit) < 1 || Number(limit) > 20)) {
    throw new Error("limit must be a whole number from 1 to 20.");
  }
  const params = new URLSearchParams({ q: query.trim(), limit: String(limit ?? 8) });
  if (typeof type === "string") params.set("type", type);
  const response = await fetch(`/api/public/search?${params}`, signal ? { signal } : {});
  if (!response.ok) throw new Error("The catalog search is unavailable right now; try again.");
  const body = (await response.json()) as { results?: SearchResult[] };
  const results = body.results ?? [];
  if (results.length === 0) return `No packages match "${query.trim()}".`;
  return results
    .map((r) => `${r.slug} (${r.type}) — ${r.name}: ${r.snippet.slice(0, 140)}\n  /marketplace/${encodeURIComponent(r.slug)}`)
    .join("\n");
}

/**
 * Site tools for agent browsers (WebMCP). Mounted in the root layout because
 * catalog search is useful from every page. A no-op where the browser has no
 * WebMCP support.
 */
export function SiteAgentTools() {
  useWebMCP({
    name: "search_skill_catalog",
    description:
      "Search the public Super Agent Skill catalog of tested skills, playbooks, souls and guardrails. Returns matching packages with their page paths. Does not change the page.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keywords describing the capability, e.g. 'code review'." },
        type: { type: "string", enum: [...TYPES], description: "Only return this kind of package." },
        limit: { type: "integer", minimum: 1, maximum: 20, description: "How many results (default 8)." },
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: (args: SearchArgs, { signal }) =>
      runWebMCPTool("search_skill_catalog", () => searchCatalog(args, signal)),
  });
  return null;
}
