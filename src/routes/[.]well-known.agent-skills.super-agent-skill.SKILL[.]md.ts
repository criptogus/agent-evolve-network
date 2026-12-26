import { createFileRoute } from "@tanstack/react-router";
import { DISCOVERY_CORS, SITE_SKILL_MD, discoveryOptions } from "@/lib/agent-discovery";

// The skill listed in /.well-known/agent-skills/index.json; the index digest covers these bytes.
export const Route = createFileRoute("/.well-known/agent-skills/super-agent-skill/SKILL.md")({
  server: {
    handlers: {
      OPTIONS: async () => discoveryOptions(),
      GET: async () =>
        new Response(SITE_SKILL_MD, {
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
            ...DISCOVERY_CORS,
          },
        }),
    },
  },
});
