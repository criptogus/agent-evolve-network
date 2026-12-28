import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { SitePage } from "@/components/site/SitePage";
import { CodeBlock } from "@/components/site/CodeBlock";
import { canonicalLink } from "@/lib/seo/canonical";
import { CONTENT_MAX_CHARS, CONTENT_MIN_CHARS } from "@/lib/certify/core";

const TITLE = "SKILL.md Checker: Free Agent Skill Audit and Badge";
const DESCRIPTION =
  "Paste a SKILL.md file to get a score, a grade and an audit badge tied to its SHA-256. Includes a prompt-injection screen. No account needed.";
const CHECKS_PER_HOUR = 10;

const CURL_EXAMPLE = `curl -X POST https://superagentskill.com/api/public/certify \\
  -H 'Content-Type: application/json' \\
  -d '{
    "name": "my-incident-response.md",
    "type": "skill",
    "content": "<paste the raw skill file here>"
  }'`;

type CertifyOk = {
  id: string;
  name: string;
  overall_score: number;
  grade: string;
  content_sha256: string;
  badge_url: string;
  verify_url: string;
  embed_markdown: string;
  report?: {
    top_actions?: unknown[];
    injection_findings?: { severity?: string; count?: number };
  };
};

function plain(text: string): string {
  return text.replace(/[\u2014\u2013]/g, "-");
}

function actionText(action: unknown): string {
  if (typeof action === "string") return plain(action);
  if (action && typeof action === "object") {
    const row = action as Record<string, unknown>;
    for (const key of ["action", "title", "text", "summary"]) {
      if (typeof row[key] === "string") return plain(row[key]);
    }
  }
  return plain(JSON.stringify(action));
}

export const Route = createFileRoute("/tools/skill-md-checker")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://superagentskill.com/tools/skill-md-checker" },
    ],
    links: [canonicalLink("/tools/skill-md-checker")],
  }),
  component: SkillMdCheckerPage,
});

function SkillMdCheckerPage() {
  const [name, setName] = useState("skill.md");
  const [content, setContent] = useState("");
  const [fileNote, setFileNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<CertifyOk | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    const text = await file.text();
    setContent(text);
    setName(file.name || "skill.md");
    setFileNote(`Loaded ${file.name} (${text.length} characters). Review the text, then submit.`);
    setResult(null);
    setError(null);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setResult(null);
    const trimmedName = name.trim() || "skill.md";
    if (content.length < CONTENT_MIN_CHARS) {
      setError(`Paste the raw SKILL.md content, at least ${CONTENT_MIN_CHARS} characters.`);
      return;
    }
    if (content.length > CONTENT_MAX_CHARS) {
      setError(
        `The file is too large. The limit is ${CONTENT_MAX_CHARS.toLocaleString("en-US")} characters.`,
      );
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/public/certify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: trimmedName, type: "skill", content }),
      });
      const body = (await response.json().catch(() => null)) as
        (CertifyOk & { error?: string; detail?: string }) | null;
      if (!response.ok || !body || body.error) {
        if (response.status === 429) {
          setError(`Limit reached: ${CHECKS_PER_HOUR} checks per hour per IP. Try again later.`);
        } else {
          setError(body?.detail || body?.error || "The check could not be completed.");
        }
        return;
      }
      setResult(body);
    } catch {
      setError("The check could not be completed. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <SitePage>
      <main className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          Free SKILL.md checker for agent skills
        </h1>
        <p className="mt-4 text-base leading-relaxed text-foreground/90">
          The SKILL.md checker reviews an agent skill file and returns a score, a grade and
          suggested fixes. It also screens the file for prompt injection and issues an audit badge
          tied to the file&apos;s SHA-256, so anyone holding the file can confirm the badge refers
          to exactly that content. No account is needed. The check reviews the content; it does not
          guarantee that a skill is safe.
        </p>

        <section
          className="mt-8 rounded-2xl border border-border bg-surface p-5"
          aria-labelledby="before-submit"
        >
          <h2 id="before-submit" className="text-lg font-semibold tracking-tight">
            Before you submit
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            Your result creates a public verification record. Do not submit confidential content.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Limits: up to {CONTENT_MAX_CHARS.toLocaleString("en-US")} characters per file, and{" "}
            {CHECKS_PER_HOUR} checks per hour per IP. The content must be at least{" "}
            {CONTENT_MIN_CHARS} characters. Paste the raw file, or choose a .md file to load its
            text into the form.
          </p>
        </section>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm font-medium">
            File name
            <input
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={200}
            />
          </label>
          <label className="block text-sm font-medium">
            Choose a .md file
            <input
              className="mt-1 block w-full text-sm"
              type="file"
              accept=".md,text/markdown,text/plain"
              onChange={(e) => void onFile(e.target.files?.[0])}
            />
          </label>
          {fileNote ? <p className="text-xs text-muted-foreground">{fileNote}</p> : null}
          <label className="block text-sm font-medium">
            Or paste the SKILL.md content
            <textarea
              className="mt-1 min-h-56 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              spellCheck={false}
            />
          </label>
          <p className="text-xs text-muted-foreground">{content.length} characters</p>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
          >
            {pending ? "Checking..." : "Check this SKILL.md"}
          </button>
        </form>

        {error ? (
          <p className="mt-4 text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        {result ? (
          <section className="mt-8 rounded-2xl border border-border bg-card p-5" aria-live="polite">
            <h2 className="text-xl font-semibold tracking-tight">Result</h2>
            <p className="mt-3 text-sm">
              Score: <strong>{result.overall_score}</strong>
            </p>
            <p className="mt-1 text-sm">Grade: {plain(result.grade)}</p>
            <p className="mt-1 break-all font-mono text-xs">SHA-256: {result.content_sha256}</p>
            {result.report?.top_actions && result.report.top_actions.length > 0 ? (
              <div className="mt-4">
                <h3 className="text-sm font-semibold">Suggested fixes</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {result.report.top_actions.map((action, i) => (
                    <li key={i}>{actionText(action)}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {result.report?.injection_findings ? (
              <p className="mt-4 text-sm">
                Prompt-injection findings: {result.report.injection_findings.severity ?? "none"}
                {typeof result.report.injection_findings.count === "number"
                  ? ` (${result.report.injection_findings.count})`
                  : ""}
              </p>
            ) : null}
            <p className="mt-4 text-sm">
              <a href={result.badge_url} className="text-primary hover:underline">
                Badge
              </a>
              {" · "}
              <a href={result.verify_url} className="text-primary hover:underline">
                Public verification record
              </a>
            </p>
            <div className="mt-3">
              <CodeBlock filename="badge.md" lang="markdown" code={result.embed_markdown} />
            </div>
            <div className="mt-6">
              <Link
                to="/connect"
                className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Try with my agent
              </Link>
            </div>
          </section>
        ) : null}

        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight">
            What does the SKILL.md checker check?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">
            It runs the file through the same review engine behind the review_skill MCP tool. The
            result includes an overall score, a grade, suggested fixes (top actions) and
            prompt-injection findings.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">What do I get back?</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            <li>An overall score and a grade.</li>
            <li>Suggested fixes.</li>
            <li>Prompt-injection findings.</li>
            <li>A permanent badge URL and a ready-to-paste markdown snippet.</li>
            <li>A public verification URL.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">
            How can someone verify the badge?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">
            The badge is tied to the file&apos;s SHA-256. A reviewer hashes the file they were given
            (<code className="font-mono text-xs">sha256sum my-skill.md</code>) and compares it with
            the content_sha256 on the public verification record. A match shows that this exact
            content earned this score on the issued date. If one byte changes, verification fails.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">
            Is a checked skill guaranteed to be safe?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">
            No. The check reviews the content of the file and screens for prompt injection. It does
            not guarantee that a skill is safe. The audit badge scores the content itself. The
            registry Trust Score goes further, with adversarial pass rate per attack class and
            Ed25519-signed releases, and requires publishing the skill to the registry.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">Prefer the API?</h2>
          <div className="mt-3">
            <CodeBlock filename="certify.sh" lang="bash" code={CURL_EXAMPLE} />
          </div>
          <p className="mt-3 text-sm">
            Full API details are on{" "}
            <a href="/certify" className="text-primary hover:underline">
              /certify
            </a>
            . The API accepts JSON with the raw file content. It does not accept a multipart file
            upload.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">FAQ</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="font-semibold">Is the SKILL.md checker free?</dt>
              <dd className="mt-1 text-muted-foreground">
                Yes. The check does not require an account and does not charge credits.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Do I need to upload my skill to the registry?</dt>
              <dd className="mt-1 text-muted-foreground">
                No. The check works for skills hosted elsewhere, with no registry upload.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">What are the limits?</dt>
              <dd className="mt-1 text-muted-foreground">
                Up to 120k characters per file and 10 checks per hour per IP.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Is my result public?</dt>
              <dd className="mt-1 text-muted-foreground">
                The verification record is public. Do not submit confidential content.
              </dd>
            </div>
          </dl>
        </section>

        <nav aria-label="Related pages" className="mt-10 flex flex-wrap gap-3 text-sm">
          <a href="/certify" className="text-primary hover:underline">
            Certify
          </a>
          <a href="/marketplace" className="text-primary hover:underline">
            Marketplace
          </a>
          <a href="/connect" className="text-primary hover:underline">
            Connect
          </a>
          <a href="/docs/mcp" className="text-primary hover:underline">
            MCP reference
          </a>
        </nav>
      </main>
    </SitePage>
  );
}
