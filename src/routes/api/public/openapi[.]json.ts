import { createFileRoute } from "@tanstack/react-router";
import { discoveryJson, discoveryOptions, openApiDocument } from "@/lib/agent-discovery";
import { PLATFORM_VERSION } from "@/lib/version";

// Static description of the anonymous read-only catalog endpoints. No data, no caller to verify.
export const Route = createFileRoute("/api/public/openapi.json")({
  server: {
    handlers: {
      OPTIONS: async () => discoveryOptions(),
      GET: async () =>
        discoveryJson(openApiDocument(PLATFORM_VERSION), "application/vnd.oai.openapi+json"),
    },
  },
});
