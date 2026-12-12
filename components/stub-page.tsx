import { AsciiFrame } from "@/components/ascii/frame";
import { DotMatrix } from "@/components/ascii/dot-matrix";
import { ArrowLink } from "@/components/cta";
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
    <section className="page a-texture flex min-h-[62vh] flex-col items-start justify-center gap-[clamp(20px,3vh,28px)] py-[clamp(64px,12vh,140px)]">
      <p data-reveal className="flex items-baseline gap-3">
        <span className="t-label text-muted">
          <span aria-hidden className="text-accent-2">+-- </span>
          {eyebrow}
        </span>
      </p>
      <div data-reveal style={revealDelay(70)} className="w-full max-w-[1100px]">
        <DotMatrix blocks={[{ text: title, tone: "fg" }]} />
      </div>
      <AsciiFrame
        data-reveal
        style={revealDelay(140)}
        label="NOTE"
        className="max-w-[64ch]"
        bodyClassName="py-3"
      >
        <p className="t-body text-body">
          <span aria-hidden className="text-accent-2">&gt; </span>
          {line}
        </p>
      </AsciiFrame>
      <p data-reveal style={revealDelay(200)}>
        <StatusBadge state="in-build" />
      </p>
      <ArrowLink data-reveal style={revealDelay(260)} href={cta.href}>
        {cta.label}
      </ArrowLink>
    </section>
  );
}
