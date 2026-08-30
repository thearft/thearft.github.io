import Link from "next/link";
import { arrowLink } from "@/components/cta";
import { StatusBadge } from "@/components/status";
import { revealDelay } from "@/lib/reveal";

type StubPageProps = {
  eyebrow: string;
  title: string;
  line: string;
  cta?: { href: string; label: string };
};

/** Interim page while the real content is drafted with Arafat (CLAUDE.md §5). */
export function StubPage({
  eyebrow,
  title,
  line,
  cta = { href: "/", label: "BACK TO THE HOMEPAGE" },
}: StubPageProps) {
  return (
    <section className="page flex min-h-[62vh] flex-col items-start justify-center gap-[clamp(20px,3vh,28px)] py-[clamp(64px,12vh,140px)]">
      <p data-reveal className="flex items-baseline gap-3">
        <span
          aria-hidden
          data-only="instrument pixel"
          className="h-px w-11 flex-none -translate-y-[3px] bg-accent-2"
        />
        <span className="t-label text-muted">
          <span data-only="cyber" className="text-accent">
            ▓{" "}
          </span>
          {eyebrow}
        </span>
      </p>
      <h1
        data-reveal
        style={revealDelay(70)}
        className="t-h1 max-w-[24ch] text-balance text-fg"
      >
        {title}
      </h1>
      <div data-reveal style={revealDelay(140)} className="skin-dialog max-w-[58ch]">
        <span aria-hidden data-only="pixel" className="skin-tab t-label-sm">
          NOTE
        </span>
        <p className="t-body text-body">
          <span aria-hidden data-only="cyber" className="text-accent-2">
            &gt;{" "}
          </span>
          {line}
        </p>
      </div>
      <p data-reveal style={revealDelay(200)}>
        <StatusBadge state="in-build" />
      </p>
      <Link
        data-reveal
        style={revealDelay(260)}
        href={cta.href}
        className={arrowLink}
      >
        {cta.label}&nbsp;&nbsp;→
      </Link>
    </section>
  );
}
