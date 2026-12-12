import { Cta } from "@/components/cta";
import { AlAmin } from "@/components/al-amin";

/** Headline left (~60%), portrait beside it; paragraph and both doors under
 *  the headline — the whole first screen at 1440×900. */
export function Hero() {
  return (
    <section id="top" data-air="full" className="page pb-[clamp(28px,4vh,44px)] pt-[clamp(20px,3.5vh,40px)]">
      <p data-reveal className="t-label mb-[clamp(14px,2.2vh,22px)] text-muted">
        <span aria-hidden className="text-accent-2">
          +--{" "}
        </span>
        MD. ARAFAT HOSSAIN — HEAD OF IMPORTS &amp; TECHNOLOGY,{" "}
        <AlAmin>AL-AMIN TRADING ORGANIZATION</AlAmin>
      </p>

      <div className="grid items-start gap-x-[clamp(28px,4vw,64px)] gap-y-8 min-[900px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col items-start gap-[clamp(16px,2.6vh,26px)]">
          <h1 className="font-semibold uppercase leading-[1.08] tracking-[-0.01em] text-[clamp(26px,3.6vw,52px)]">
            <span className="block text-muted text-[0.62em] leading-[1.3]">
              Most people leave home to chase opportunity.
            </span>
            <span className="block text-fg">I studied AI in Melbourne to</span>
            <span className="block text-accent text-[1.5em]">bring it back.</span>
          </h1>
          <p data-reveal className="t-body max-w-[60ch] text-body">
            I lead <AlAmin />’s expansion into direct imports,
            and I build the software that runs the company — a quoting bot, a
            receivables system, a full business platform.{" "}
            <span className="font-semibold text-fg">
              Trust isn’t our slogan. It’s literally our name.
            </span>
          </p>
          <div data-reveal className="flex w-full flex-col gap-6 pt-1 sm:w-auto sm:flex-row sm:flex-wrap">
            <Cta href="/#doors" eyebrow="DOOR 01">
              Source with Al-Amin
            </Cta>
            <Cta href="/#doors" variant="ghost" eyebrow="DOOR 02">
              Hire me to automate
            </Cta>
          </div>
        </div>

        {/* Cut-out portrait: no box, the flowing air wraps his silhouette. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-cutout
          src="/images/portrait-cutout.webp"
          alt="Md. Arafat Hossain"
          width={1024}
          height={1536}
          fetchPriority="high"
          className="h-auto w-full max-w-[400px] [mask-image:linear-gradient(to_bottom,#000_82%,transparent)] justify-self-center [filter:saturate(0.82)_contrast(1.04)] min-[900px]:-mt-6 min-[900px]:justify-self-end"
        />
      </div>
    </section>
  );
}
