import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SitePage";
import { CodeBlock } from "@/components/site/CodeBlock";
import { canonicalLink } from "@/lib/seo/canonical";

const TITLE = "skills.sh Alternatives: Compare Super Agent Skill";
const DESCRIPTION =
  "Looking for skills.sh alternatives? See how the skills.sh directory and Super Agent Skill compare, and how the two work together with SKILL.md.";

export const Route = createFileRoute("/alternatives/skills-sh")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://superagentskill.com/alternatives/skills-sh" },
    ],
    links: [canonicalLink("/alternatives/skills-sh")],
  }),
  component: SkillsShAlternativesPage,
});

const ROWS: Array<[string, string, string]> = [
  [
    "What it is",
    "Open agent skills directory with a leaderboard",
    "Registry of skills, playbooks, souls and guardrails with evidence per version",
  ],
  [
    "How skills are ordered",
    "Leaderboard ranked by anonymous install data from the skills CLI",
    "Most installed by default. Packages without a trust score, or below the baseline, sort after scored ones. Visitors can switch to Highest Trust Score, ratings, newest added, name, and other options.",
  ],
  [
    "Install",
    "skills CLI, for example npx skills add vercel-labs/agent-skills",
    "MCP URL, its own CLI, or the skills.sh CLI",
  ],
  [
    "Evidence before install",
    "Says it runs routine security audits and cannot guarantee the quality or security of every skill listed",
    "Trust report per version; packages without evidence marked as not evaluated",
  ],
  ["Bundles", "Packs of public and private skills", "Packs of skills, playbooks and souls"],
];

function SkillsShAlternativesPage() {
  return (
    <SitePage>
      <main className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          skills.sh alternatives: how Super Agent Skill compares
        </h1>
        <p className="mt-4 text-base leading-relaxed text-foreground/90">
          skills.sh is an open agent skills directory with a leaderboard ranked by anonymous install
          data from the skills CLI. Super Agent Skill is a registry focused on evidence: you can
          check each version&apos;s trust report before installing, and packages without evidence
          are marked as not evaluated. The two work together, because Super Agent Skill skills use
          the standard SKILL.md format and can be installed with the skills.sh CLI.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">What is skills.sh?</h2>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">
            skills.sh describes itself as &quot;The Agent Skills Directory&quot; and &quot;The Open
            Agent Skills Ecosystem&quot;. It lists skills in a leaderboard ranked by anonymous
            install data from the skills CLI, which is open source at github.com/vercel-labs/skills.
            Skills are installed with a single command, for example{" "}
            <code className="font-mono text-xs">npx skills add vercel-labs/agent-skills</code>. It
            also offers packs that bundle public and private skills into one shareable install
            command.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">What does Super Agent Skill add?</h2>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">
            Super Agent Skill lets you inspect the available evidence and check each version&apos;s
            trust report before installing. Packages without evidence are clearly marked as not
            evaluated. Its catalog ships in the standard SKILL.md format.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">skills.sh vs Super Agent Skill</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 pr-3 text-left font-medium"></th>
                  <th className="py-2 pr-3 text-left font-medium">skills.sh</th>
                  <th className="py-2 pr-3 text-left font-medium">Super Agent Skill</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row[0]} className="border-b align-top">
                    <th className="py-2 pr-3 text-left font-medium">{row[0]}</th>
                    <td className="py-2 pr-3 text-foreground/90">{row[1]}</td>
                    <td className="py-2 pr-3 text-foreground/90">{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">
            Can I use skills.sh and Super Agent Skill together?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">
            Yes. Every published Super Agent Skill skill is mirrored as a standard SKILL.md package,
            so the open skills CLI can install them:
          </p>
          <div className="mt-3">
            <CodeBlock
              filename="terminal"
              lang="bash"
              code="npx skills add criptogus/agent-evolve-network"
            />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">
            The CLI copies a snapshot of files, while MCP gives access to current graded versions
            and Trust Score checks.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">When should I use each?</h2>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">
            Use skills.sh to discover popular skills across the open ecosystem. Use Super Agent
            Skill when you want to check the evidence for a specific version before installing. You
            can also install Super Agent Skill skills through the skills.sh CLI.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">FAQ</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="font-semibold">Is Super Agent Skill a replacement for skills.sh?</dt>
              <dd className="mt-1 text-muted-foreground">
                Not necessarily. The catalog uses the standard SKILL.md format and works with the
                skills.sh CLI, so the two can be used together.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">
                Does Super Agent Skill guarantee that a skill is safe?
              </dt>
              <dd className="mt-1 text-muted-foreground">
                No. It shows the evidence available for each version, and packages without evidence
                are marked as not evaluated.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Is Super Agent Skill free to start?</dt>
              <dd className="mt-1 text-muted-foreground">
                There is a free tier for public skills, with no card.
              </dd>
            </div>
          </dl>
        </section>

        <div className="mt-10">
          <a
            href="/marketplace"
            className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Browse verified skills
          </a>
        </div>

        <nav aria-label="Related pages" className="mt-8 flex flex-wrap gap-3 text-sm">
          <a href="/marketplace" className="text-primary hover:underline">
            Marketplace
          </a>
          <a href="/how-it-works" className="text-primary hover:underline">
            How it works
          </a>
          <a
            href="/compare/super-agent-skill-vs-github-prompt-repos"
            className="text-primary hover:underline"
          >
            GitHub prompt repos
          </a>
          <a
            href="/compare/super-agent-skill-vs-untested-marketplace-prompts"
            className="text-primary hover:underline"
          >
            Untested marketplace prompts
          </a>
          <a href="/connect" className="text-primary hover:underline">
            Connect
          </a>
        </nav>
      </main>
    </SitePage>
  );
}
