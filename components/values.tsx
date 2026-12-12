import { AsciiFrame } from "@/components/ascii/frame";
import { SectionHeading } from "@/components/section-heading";
import { revealDelay } from "@/lib/reveal";

const PILLARS = [
  {
    name: "Amanah",
    tag: "TRUSTWORTHINESS",
    body: "It’s the name on our sign. Whatever is entrusted to me — a shipment, a database, a deadline — is safe.",
  },
  {
    name: "Sidq",
    tag: "TRUTHFULNESS",
    body: "Real numbers, real timelines. I’d rather lose an order than shade the truth.",
  },
  {
    name: "Itqan",
    tag: "EXCELLENCE IN THE WORK",
    body: "If a job is worth doing, it’s worth doing properly. A compressor order or a schema migration — same standard.",
  },
];

export function Values() {
  return (
    <section id="values" className="page scroll-mt-14 py-[clamp(40px,6vh,72px)]">
      <SectionHeading
        label="WHAT I RUN ON"
        index="03"
        className="mb-[clamp(22px,3.4vh,36px)]"
      />

      {/* Translation confirmed by Arafat 2026-07-03 (CLAUDE.md §2.4) — do not
          restyle or paraphrase. The hadith stays in the serif in every skin. */}
      <AsciiFrame
        data-reveal
        tone="ice"
        className="mx-auto max-w-[840px]"
        bodyClassName="px-[clamp(20px,4vw,48px)] py-[clamp(24px,4vw,40px)]"
      >
      <figure data-noflow data-solid className="text-center">
        <blockquote className="text-pretty font-quote text-[clamp(21px,2.5vw,31px)] font-light italic leading-[1.5] text-quote">
          <span aria-hidden className="text-accent-2">
            “
          </span>
          The truthful, trustworthy merchant will be with the prophets, the
          steadfast affirmers of truth, and the martyrs.
          <span aria-hidden className="text-accent-2">
            ”
          </span>
        </blockquote>
        <figcaption className="t-label-sm mt-5 text-dim">
          PROPHET MUHAMMAD ﷺ — SUNAN AL-TIRMIDHI
        </figcaption>
      </figure>
      </AsciiFrame>

      <div className="mt-[clamp(26px,4vh,44px)] grid grid-cols-[repeat(auto-fit,minmax(min(100%,270px),1fr))] gap-[clamp(18px,4vw,48px)]">
        {PILLARS.map((pillar, i) => (
          <AsciiFrame
            key={pillar.name}
            data-reveal
            style={i > 0 ? revealDelay(i * 90) : undefined}
            tone="copper"
            label={String(i + 1).padStart(2, "0")}
            bodyClassName="flex h-full flex-col gap-3.5 py-5"
          >
            <div>
              <h3 className="t-h3 text-fg">{pillar.name}</h3>
              <span className="t-label-sm mt-1.5 block text-dim">{pillar.tag}</span>
            </div>
            <p className="t-body text-body">{pillar.body}</p>
          </AsciiFrame>
        ))}
      </div>
    </section>
  );
}
