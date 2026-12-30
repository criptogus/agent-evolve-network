// Editorial copy and canonical rules for the /connect/<client> pages.
// Kept free of React so the canonical mapping can be unit-tested directly.

export const CONNECT_CLIENT_SLUGS = [
  "claude",
  "claude-desktop",
  "claude-code",
  "cursor",
  "codex",
  "vscode",
  "lovable",
  "hermes",
  "openclaw",
] as const;

export type ConnectClientSlug = (typeof CONNECT_CLIENT_SLUGS)[number];

// Client pages that belong in the sitemap. /connect/claude-desktop is left out
// on purpose: its canonical points at /connect/claude, and it is not redirected.
export const CONNECT_SITEMAP_SLUGS = CONNECT_CLIENT_SLUGS.filter(
  (slug) => slug !== "claude-desktop",
);

const ALIAS_CANONICAL: Record<string, string> = {
  "claude-desktop": "/connect/claude",
  claudecode: "/connect/claude-code",
  "vs-code": "/connect/vscode",
  "codex-cli": "/connect/codex",
};

/** Path each /connect/<client> URL declares as its canonical. */
export function connectCanonicalPath(requested: string): string {
  const slug = requested.toLowerCase();
  return ALIAS_CANONICAL[slug] ?? `/connect/${slug}`;
}

export type ConnectSeo = {
  title: string;
  description: string;
  h1: string;
};

export const CONNECT_SEO: Partial<Record<string, ConnectSeo>> = {
  lovable: {
    title: "Lovable MCP: Connect Super Agent Skill to Lovable",
    description:
      "Add Super Agent Skill to Lovable as an MCP server. Open Connectors, add the MCP server, paste the URL, and test it from the Lovable chat.",
    h1: "Connect Super Agent Skill to Lovable over MCP",
  },
  "claude-code": {
    title: "Claude Code MCP: Connect Super Agent Skill in One Command",
    description:
      "Connect Super Agent Skill to Claude Code with one command: claude mcp add --transport http super-agent-skill. Then verify with claude mcp list.",
    h1: "Connect Super Agent Skill to Claude Code",
  },
  claude: {
    title: "Connect Claude Desktop | Super Agent Skill",
    description:
      "Connect Super Agent Skill to Claude Desktop over MCP. Add the server URL to claude_desktop_config.json, restart Claude Desktop, and test the connection.",
    h1: "Connect Claude Desktop",
  },
};

export const CONNECT_GUIDE_LINKS: Array<{ slug: ConnectClientSlug; label: string }> = [
  { slug: "lovable", label: "Lovable" },
  { slug: "claude", label: "Claude Desktop" },
  { slug: "claude-code", label: "Claude Code" },
  { slug: "cursor", label: "Cursor" },
  { slug: "codex", label: "Codex" },
  { slug: "vscode", label: "VS Code" },
  { slug: "hermes", label: "Hermes" },
  { slug: "openclaw", label: "OpenClaw" },
];

export const REVIEW_LOCAL_SKILL_PROMPT = `Use @superagentskill to significantly upgrade my local skill at .claude/skills/code-reviewer.md.
1. Call get_methodology to load the rubric.
2. Call review_skill on the file's raw content: show me the per-pillar score.
3. Edit the file in place applying every top_action.
4. Re-run review_skill and show the before/after grade and per-pillar delta.
Stop only when the overall score is >= 90.`;

export const SKILLS_CLI_COMMAND = "npx skills add criptogus/agent-evolve-network";
