import { createFileRoute } from "@tanstack/react-router";
import { aiCatalog, discoveryJson, discoveryOptions } from "@/lib/agent-discovery";

// Agent discovery document; body built in src/lib/agent-discovery.ts.
export const Route = createFileRoute("/.well-known/ai-catalog.json")({
  server: {
    handlers: {
      OPTIONS: async () => discoveryOptions(),
      GET: async () => discoveryJson(aiCatalog()),
    },
  },
});
