import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ArrowLeft, Check, Copy, Terminal } from "lucide-react";
import { SitePage } from "@/components/site/SitePage";
import { CodeBlock } from "@/components/site/CodeBlock";
import { InstallButtons } from "@/components/site/InstallButtons";
import { canonicalLink } from "@/lib/seo/canonical";
import {
  CONNECT_SEO,
  REVIEW_LOCAL_SKILL_PROMPT,
  SKILLS_CLI_COMMAND,
  connectCanonicalPath,
} from "@/lib/seo/connect-clients";

const ENDPOINT = "https://superagentskill.com/api/public/mcp";

// A focused, single-client landing — shareable URLs like /connect/cursor
// that a sales/onboarding flow can deep-link to. Mirrors the master
// /connect page but strips it down to one card so first-timers don't
// scroll through twelve configs to find theirs.

type Profile = {
  id: string;
  name: string;
  tagline: string;
  // Install paths, in order of recommendation.
  install: Array<
    | { kind: "deeplink" }
    | { kind: "cli"; command: string; notes?: string }
    | { kind: "config"; filename: string; lang: string; code: string; notes?: string }
    | { kind: "manual"; lines: string[] }
  >;
  test_prompt: string;
};

const ENDPOINT_HEADER_AUTH =
  "Headers:  Authorization: Bearer <token from /account/tokens>  (only needed for write tools)";

const PROFILES: Record<string, Profile> = {
  claude: {
    id: "claude",
    name: "Claude Desktop",
    tagline: "Native MCP. Drop the URL in, restart, done.",
    install: [
      {
        kind: "config",
        filename: "~/Library/Application Support/Claude/claude_desktop_config.json",
        lang: "json",
        code: `{
  "mcpServers": {
    "super-agent-skill": { "url": "${ENDPOINT}" }
  }
}`,
        notes: "Windows: %APPDATA%\\Claude\\claude_desktop_config.json",
      },
      { kind: "cli", command: "npx -y super-agent connect --client claude" },
    ],
    test_prompt:
      "Call the super-agent-skill MCP tool `overview` and show me the intent → tool map.",
  },
  "claude-code": {
    id: "claude-code",
    name: "Claude Code",
    tagline: "One command. Reuses your Claude account auth.",
    install: [
      {
        kind: "cli",
        command: `claude mcp add --transport http super-agent-skill ${ENDPOINT}`,
        notes: "Verify with `claude mcp list`.",
      },
    ],
    test_prompt: 'Call the super-agent-skill MCP tool `search_registry` with query "code review".',
  },
  cursor: {
    id: "cursor",
    name: "Cursor",
    tagline: "One-click via deep link, or project-level JSON.",
    install: [
      { kind: "deeplink" },
      {
        kind: "config",
        filename: ".cursor/mcp.json",
        lang: "json",
        code: `{
  "mcpServers": {
    "super-agent-skill": { "url": "${ENDPOINT}" }
  }
}`,
        notes: "Global path: ~/.cursor/mcp.json, same shape.",
      },
    ],
    test_prompt:
      "In the Cursor MCP panel, run `list_packages` with no args and show me the first 5 results.",
  },
  vscode: {
    id: "vscode",
    name: "VS Code",
    tagline: "Copilot Chat, Cline, Continue: same MCP shape.",
    install: [
      { kind: "deeplink" },
      {
        kind: "config",
        filename: "settings.json",
        lang: "json",
        code: `{
  "mcp": {
    "servers": {
      "super-agent-skill": { "type": "http", "url": "${ENDPOINT}" }
    }
  }
}`,
        notes: "Cline: cline.mcpServers. Continue: ~/.continue/config.json under mcpServers.",
      },
    ],
    test_prompt:
      "Use the super-agent-skill MCP server to list available tools and tell me which need auth.",
  },
  codex: {
    id: "codex",
    name: "OpenAI Codex CLI",
    tagline: "TOML-based config. One block, restart.",
    install: [
      {
        kind: "config",
        filename: "~/.codex/config.toml",
        lang: "toml",
        code: `[mcp_servers.super-agent-skill]
url = "${ENDPOINT}"
transport = "http"`,
      },
      { kind: "cli", command: "npx -y super-agent connect --client codex" },
    ],
    test_prompt:
      'Use the super-agent-skill MCP server to call `list_packages` with type="skill" and limit=5.',
  },
  lovable: {
    id: "lovable",
    name: "Lovable",
    tagline: "Add as a Connector in your workspace.",
    install: [
      {
        kind: "manual",
        lines: [
          "Open your Lovable workspace → Connectors → Add MCP Server.",
          `Paste the URL: ${ENDPOINT}`,
          "Save. Tools appear on the next agent message.",
        ],
      },
    ],
    test_prompt:
      "Use the Super Agent Skill MCP to find the best `design review` skill in the registry and show me its system_prompt.",
  },
  hermes: {
    id: "hermes",
    name: "Hermes",
    tagline: "OAuth is flaky on Hermes builds, so paste a token.",
    install: [
      {
        kind: "manual",
        lines: [
          "Open /account/tokens and generate a personal access token.",
          `Add the MCP server with URL ${ENDPOINT} and header Authorization: Bearer <token>.`,
          "Save and reload the Hermes session.",
        ],
      },
    ],
    test_prompt:
      "Call the super-agent-skill MCP `overview` tool to confirm authenticated tools are listed.",
  },
  openclaw: {
    id: "openclaw",
    name: "OpenClaw",
    tagline: "Generic MCP runtime: point and paste.",
    install: [
      {
        kind: "manual",
        lines: [
          `Add MCP server URL: ${ENDPOINT}`,
          "Transport: Streamable HTTP",
          ENDPOINT_HEADER_AUTH,
        ],
      },
    ],
    test_prompt:
      'Use the Super Agent Skill MCP server to call `search_registry` with query "security".',
  },
};

const ALIASES: Record<string, string> = {
  "claude-desktop": "claude",
  claudecode: "claude-code",
  "vs-code": "vscode",
  "codex-cli": "codex",
};

export const Route = createFileRoute("/connect_/$client")({
  loader: ({ params }) => {
    const requested = params.client.toLowerCase();
    const id = (ALIASES[requested] ?? requested).toLowerCase();
    const profile = PROFILES[id];
    if (!profile) throw notFound();
    return { profile, canonicalPath: connectCanonicalPath(requested) };
  },
  head: ({ loaderData, params }) => {
    const profile = loaderData?.profile;
    const seo = CONNECT_SEO[profile?.id ?? ""];
    const canonicalPath = loaderData?.canonicalPath ?? connectCanonicalPath(params?.client ?? "");
    const canonical = canonicalLink(canonicalPath);
    return {
      meta: [
        {
          title: seo?.title ?? `Connect ${profile?.name ?? "MCP client"} | Super Agent Skill`,
        },
        {
          name: "description",
          content:
            seo?.description ??
            (profile
              ? `Plug Super Agent Skill into ${profile.name} in under 30 seconds. ${profile.tagline}`
              : "Connect any MCP client to Super Agent Skill."),
        },
        { property: "og:url", content: canonical.href },
      ],
      links: [canonical],
    };
  },
  component: ConnectClientPage,
});

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* Best-effort browser storage or navigation. */
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-accent"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-signal" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function ConnectClientPage() {
  const { profile } = Route.useLoaderData();
  const seo = CONNECT_SEO[profile.id];

  return (
    <SitePage>
      <main className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <Link
          to="/connect"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All clients
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
          {seo?.h1 ?? `Connect ${profile.name}`}
        </h1>
        {profile.id === "lovable" || profile.id === "claude-code" ? (
          <p className="mt-4 text-base leading-relaxed text-foreground/90">
            {profile.id === "lovable"
              ? "To connect Super Agent Skill to Lovable, open your Lovable workspace, go to Connectors, choose Add MCP Server, and paste https://superagentskill.com/api/public/mcp. Save, and the tools appear on the next agent message. You can also use Quick connect: sign in once to get a free token and configs with auth already injected."
              : "To connect Super Agent Skill to Claude Code, run claude mcp add --transport http super-agent-skill https://superagentskill.com/api/public/mcp in your terminal, then verify with claude mcp list. Setup is one command and reuses your Claude account auth. Quick connect is another route: sign in once to get a free token and configs with auth already injected."}
          </p>
        ) : null}
        <p className="mt-2 text-base text-muted-foreground">{profile.tagline}</p>

        <div className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-surface p-4">
          <code className="flex-1 break-all font-mono text-sm">{ENDPOINT}</code>
          <CopyButton value={ENDPOINT} />
        </div>

        <Link
          to="/connect/quick"
          className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm font-medium transition-colors hover:border-primary/60"
        >
          <span>
            <span className="text-primary">Quick connect</span>: sign in once, get a free token and
            configs with auth already injected.
          </span>
          <ArrowLeft className="h-4 w-4 rotate-180 text-muted-foreground" />
        </Link>

        <ol className="mt-10 space-y-6">
          {profile.install.map((step, i) => (
            <li key={i} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-xs font-semibold text-foreground">
                  {i + 1}
                </span>
                <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {step.kind === "deeplink"
                    ? "One-click install"
                    : step.kind === "cli"
                      ? "CLI"
                      : step.kind === "config"
                        ? "Config file"
                        : "Manual setup"}
                </span>
              </div>
              <div className="mt-4">
                {step.kind === "deeplink" && <InstallButtons />}
                {step.kind === "cli" && (
                  <>
                    <CodeBlock filename="terminal" lang="bash" code={step.command} />
                    {step.notes && (
                      <p className="mt-2 text-xs text-muted-foreground">{step.notes}</p>
                    )}
                  </>
                )}
                {step.kind === "config" && (
                  <>
                    <CodeBlock filename={step.filename} lang={step.lang} code={step.code} />
                    {step.notes && (
                      <p className="mt-2 text-xs text-muted-foreground">{step.notes}</p>
                    )}
                  </>
                )}
                {step.kind === "manual" && (
                  <ul className="space-y-2 text-sm text-foreground/90">
                    {step.lines.map((l, j) => (
                      <li key={j} className="flex gap-2">
                        <span className="text-muted-foreground">•</span>
                        <span>{l}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>

        <section className="mt-10 rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
            Verify it works
          </p>
          <p className="mt-2 text-sm">Paste this in your {profile.name} chat:</p>
          <div className="mt-3">
            <CodeBlock filename={`${profile.name} chat`} lang="txt" code={profile.test_prompt} />
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-primary" />
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Need write tools?
            </p>
          </div>
          <p className="mt-2 text-sm text-foreground/90">
            Generate a Personal Access Token at{" "}
            <Link to="/account/tokens" className="text-primary hover:underline">
              /account/tokens
            </Link>{" "}
            and add it as a Bearer header, or run{" "}
            <code className="rounded bg-background px-1.5 py-0.5 font-mono text-xs">
              npx -y super-agent login
            </code>{" "}
            to do OAuth in your browser.
          </p>
        </section>

        {profile.id === "lovable" ? <LovableGuide /> : null}
        {profile.id === "claude-code" ? <ClaudeCodeGuide /> : null}

        <div className="mt-12 flex items-center justify-between text-sm">
          <Link to="/connect" className="text-muted-foreground hover:text-foreground">
            ← Back to all clients
          </Link>
          <Link to="/docs/mcp" className="text-primary hover:underline">
            MCP reference ↗
          </Link>
        </div>
      </main>
    </SitePage>
  );
}

function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-foreground/90">{children}</div>
    </section>
  );
}

function FaqList({ items }: { items: Array<{ q: string; a: ReactNode }> }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold tracking-tight">FAQ</h2>
      <dl className="mt-4 space-y-4">
        {items.map((item) => (
          <div key={item.q}>
            <dt className="text-sm font-semibold">{item.q}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function RelatedLinks({ links }: { links: Array<{ href: string; label: string }> }) {
  return (
    <nav aria-label="Related pages" className="mt-10 flex flex-wrap gap-3 text-sm">
      {links.map((link) => (
        <a key={link.href} href={link.href} className="text-primary hover:underline">
          {link.label}
        </a>
      ))}
    </nav>
  );
}

function LovableGuide() {
  return (
    <div className="mt-4">
      <GuideSection title="How do I add Super Agent Skill to Lovable?">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Open your Lovable workspace, then Connectors, then Add MCP Server.</li>
          <li>Paste the URL: https://superagentskill.com/api/public/mcp</li>
          <li>Save. Tools appear on the next agent message.</li>
        </ol>
        <p>
          Quick connect is the other route: sign in once, get a free token and configs with auth
          already injected.
        </p>
      </GuideSection>

      <GuideSection title="How do I check that the Lovable connection works?">
        <p>Paste this in your Lovable chat:</p>
        <CodeBlock
          filename="Lovable chat"
          lang="txt"
          code="Use the Super Agent Skill MCP to find the best `design review` skill in the registry and show me its system_prompt."
        />
      </GuideSection>

      <GuideSection title="How do I find and review a skill from Lovable?">
        <p>
          Once connected, ask Lovable to search the registry. You can browse skills, playbooks and
          agents, inspect the available evidence, and check each version&apos;s trust report before
          installing. Packages without evidence are clearly marked as not evaluated.
        </p>
      </GuideSection>

      <GuideSection title="Do I need a token to use write tools from Lovable?">
        <p>
          Read tools work without a token. For write tools, generate a Personal Access Token at{" "}
          <a href="/account/tokens" className="text-primary hover:underline">
            /account/tokens
          </a>{" "}
          and add it as a Bearer header, or run{" "}
          <code className="rounded bg-background px-1.5 py-0.5 font-mono text-xs">
            npx -y super-agent login
          </code>{" "}
          to do OAuth in your browser.
        </p>
      </GuideSection>

      <FaqList
        items={[
          {
            q: "What is the MCP URL for Lovable?",
            a: "https://superagentskill.com/api/public/mcp",
          },
          {
            q: "Do I need an account to connect?",
            a: "No. Adding the MCP URL in Lovable Connectors works for read tools without a Super Agent Skill account. Quick connect is optional and asks you to sign in once to get a token. Write tools need a Personal Access Token.",
          },
          {
            q: "Where is the full MCP reference?",
            a: (
              <a href="/docs/mcp" className="text-primary hover:underline">
                /docs/mcp
              </a>
            ),
          },
        ]}
      />

      <div className="mt-8">
        <Link
          to="/connect/quick"
          className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Quick connect
        </Link>
      </div>

      <RelatedLinks
        links={[
          { href: "/connect", label: "Connect" },
          { href: "/docs/mcp", label: "MCP reference" },
          { href: "/marketplace", label: "Marketplace" },
          { href: "/how-it-works", label: "How it works" },
        ]}
      />
    </div>
  );
}

function ClaudeCodeGuide() {
  return (
    <div className="mt-4">
      <GuideSection title="How do I add an MCP server to Claude Code?">
        <p>In your terminal:</p>
        <CodeBlock
          filename="terminal"
          lang="bash"
          code="claude mcp add --transport http super-agent-skill https://superagentskill.com/api/public/mcp"
        />
        <p>
          Verify with{" "}
          <code className="rounded bg-background px-1.5 py-0.5 font-mono text-xs">
            claude mcp list
          </code>
          .
        </p>
      </GuideSection>

      <GuideSection title="How do I check that Super Agent Skill works in Claude Code?">
        <p>Paste this in your Claude Code chat:</p>
        <CodeBlock
          filename="Claude Code chat"
          lang="txt"
          code={'Call the super-agent-skill MCP tool `search_registry` with query "code review".'}
        />
      </GuideSection>

      <GuideSection title="How do I use skills from Super Agent Skill in Claude Code?">
        <p>
          After connecting, search the registry from the chat. Before installing, check each
          version&apos;s trust report. Packages without evidence are clearly marked as not
          evaluated.
        </p>
        <p>You can also install without MCP, using the open skills CLI:</p>
        <CodeBlock filename="terminal" lang="bash" code={SKILLS_CLI_COMMAND} />
        <p>
          The CLI copies a snapshot of files, while MCP gives access to current graded versions,
          Trust Score checks and review tools.
        </p>
      </GuideSection>

      <GuideSection title="How do I review a local Claude Code skill?">
        <p>Use this example prompt:</p>
        <CodeBlock filename="Claude Code chat" lang="txt" code={REVIEW_LOCAL_SKILL_PROMPT} />
      </GuideSection>

      <GuideSection title="Do I need a token for write tools in Claude Code?">
        <p>
          Read tools work without a token. For write tools, generate a Personal Access Token at{" "}
          <a href="/account/tokens" className="text-primary hover:underline">
            /account/tokens
          </a>{" "}
          and add it as a Bearer header, or run{" "}
          <code className="rounded bg-background px-1.5 py-0.5 font-mono text-xs">
            npx -y super-agent login
          </code>{" "}
          to do OAuth in your browser.
        </p>
      </GuideSection>

      <FaqList
        items={[
          {
            q: "What is the MCP URL for Claude Code?",
            a: "https://superagentskill.com/api/public/mcp",
          },
          {
            q: "Is this the same as Claude Desktop?",
            a: (
              <>
                No. Claude Desktop has its own setup page,{" "}
                <a href="/connect/claude" className="text-primary hover:underline">
                  /connect/claude
                </a>
                , which uses a config file.
              </>
            ),
          },
          {
            q: "Where is the full MCP reference?",
            a: (
              <a href="/docs/mcp" className="text-primary hover:underline">
                /docs/mcp
              </a>
            ),
          },
        ]}
      />

      <div className="mt-8">
        <Link
          to="/connect/quick"
          className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Quick connect
        </Link>
      </div>

      <RelatedLinks
        links={[
          { href: "/connect", label: "Connect" },
          { href: "/connect/claude", label: "Claude Desktop" },
          { href: "/docs/mcp", label: "MCP reference" },
          { href: "/marketplace", label: "Marketplace" },
        ]}
      />
    </div>
  );
}
