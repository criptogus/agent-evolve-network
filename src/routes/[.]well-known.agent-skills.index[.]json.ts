import { createFileRoute } from "@tanstack/react-router";
import { agentSkillsIndex, discoveryJson, discoveryOptions } from "@/lib/agent-discovery";

// Agent discovery document; body built in src/lib/agent-discovery.ts.
export const Route = createFileRoute("/.well-known/agent-skills/index.json")({
  server: {
    handlers: {
      OPTIONS: async () => discoveryOptions(),
      GET: async () => discoveryJson(await agentSkillsIndex()),
    },
  },
});
