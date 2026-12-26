import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useTrack } from "@/lib/telemetry/use-track";

/**
 * The same primary action as the hero, repeated after a proof block so a
 * reader who is convinced halfway down never has to scroll back up.
 */
export function MidCta({ id, line }: { id: string; line: string }) {
  const track = useTrack();
  return (
    <section className="border-y border-border bg-surface/60 py-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="min-w-0 text-balance text-lg font-semibold tracking-tight">{line}</p>
        <Link
          to="/connect"
          onClick={() => track("cta_clicked", { cta: id, to: "/connect" })}
          className="group inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-[15px] font-semibold text-primary-foreground shadow-cta transition-all hover:opacity-95 sm:w-auto"
        >
          Try with my agent
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
