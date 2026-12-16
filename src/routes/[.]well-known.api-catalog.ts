import { createFileRoute } from "@tanstack/react-router";
import { apiCatalog, discoveryJson, discoveryOptions } from "@/lib/agent-discovery";

// Agent discovery document; body built in src/lib/agent-discovery.ts.
export const Route = createFileRoute("/.well-known/api-catalog")({
  server: {
    handlers: {
      OPTIONS: async () => discoveryOptions(),
      GET: async () => discoveryJson(apiCatalog(), "application/linkset+json"),
    },
  },
});
