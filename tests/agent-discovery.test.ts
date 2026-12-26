import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { SITE_SKILL_MD, agentSkillsIndex, aiCatalog, apiCatalog } from "@/lib/agent-discovery";

describe("agent discovery documents", () => {
  it("lists the skill with the SHA-256 of the file it serves", async () => {
    const index = await agentSkillsIndex();
    const expected = `sha256:${createHash("sha256").update(SITE_SKILL_MD).digest("hex")}`;
    expect(index.skills[0]?.digest).toBe(expected);
  });

  it("gives every catalog entry exactly one of url or data", () => {
    for (const entry of aiCatalog().entries) {
      const e = entry as Record<string, unknown>;
      expect(Number("url" in e) + Number("data" in e)).toBe(1);
      expect(entry.identifier).toMatch(/^urn:air:superagentskill\.com:[a-z]+:[a-z-]+$/);
    }
  });

  it("describes each API with a description, docs and a status link", () => {
    for (const api of apiCatalog().linkset) {
      expect(api["service-desc"].length).toBe(1);
      expect(api["service-doc"].length).toBe(1);
      expect(api.status.length).toBe(1);
    }
  });
});
