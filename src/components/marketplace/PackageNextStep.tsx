import { Link } from "@tanstack/react-router";
import { ArrowRight, Zap } from "lucide-react";
import type { RelatedPackage } from "@/lib/marketplace/list.functions";

/**
 * The one obvious next step on a package page. Most search visitors land here
 * and read, so the path to a connected agent has to be on this page.
 */
export function PackageNextStep({
  slug,
  name,
  free,
  signedIn,
}: {
  slug: string;
  name: string;
  free: boolean;
  signedIn: boolean;
}) {
  return (
    <div className="rounded-2xl border-2 border-primary/40 bg-primary/5 p-5 sm:p-6">
      <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
        <Zap className="h-3.5 w-3.5" /> Next step
      </div>
      <h2 className="mt-2 text-balance text-xl font-semibold tracking-tight sm:text-2xl">
        {free ? `Install ${name} free` : `Install ${name}`} — connected in 10 seconds
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        {signedIn
          ? "Get a ready-to-paste config for your agent, then ask it to install this package."
          : "Create a free account, get a ready-to-paste config for Claude, Codex or Cursor, then ask your agent to install this package. No card."}
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          to="/connect/quick"
          search={{ pkg: slug }}
          onClick={() =>
            window.__lovableEvents?.track?.("project.install_cta_clicked", {
              surface: "package_page",
            })
          }
          className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-[15px] font-semibold text-primary-foreground shadow-cta transition-all hover:opacity-95 sm:w-auto"
        >
          {free ? "Install this package free" : "Connect my agent"}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <a
          href="#install"
          className="text-center text-sm font-medium text-muted-foreground underline decoration-dotted underline-offset-4 hover:text-foreground sm:text-left"
        >
          or copy the install command — no account
        </a>
      </div>
    </div>
  );
}

export function RelatedPackages({ items }: { items: RelatedPackage[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="related-packages" className="scroll-mt-20">
      <h2 id="related-packages" className="text-xl font-semibold tracking-tight">
        People who install this also look at
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {items.map((p) => (
          <Link
            key={p.slug}
            to="/marketplace/$packageId"
            params={{ packageId: p.slug }}
            className="flex min-w-0 flex-col rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/50"
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {p.type}
            </span>
            <span className="mt-1 truncate text-sm font-semibold text-foreground">{p.name}</span>
            <span className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {p.description}
            </span>
            <span className="mt-3 text-[11px] text-muted-foreground">
              {p.install_count.toLocaleString("en-US")} installs
              {p.trust_score != null
                ? ` · Trust Score ${Math.round(p.trust_score * 100)}`
                : " · Not evaluated"}
            </span>
          </Link>
        ))}
      </div>
      <Link
        to="/marketplace"
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        Browse all packages <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}
