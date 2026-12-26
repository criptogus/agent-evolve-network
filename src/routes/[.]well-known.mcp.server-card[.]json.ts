import { createFileRoute } from "@tanstack/react-router";
import { mcpServerCard, discoveryJson, discoveryOptions } from "@/lib/agent-discovery";

// Agent discovery document; body built in src/lib/agent-discovery.ts.
export const Route = createFileRoute("/.well-known/mcp/server-card.json")({
  server: {
    handlers: {
      OPTIONS: async () => discoveryOptions(),
      GET: async () => discoveryJson(mcpServerCard()),
    },
  },
});
