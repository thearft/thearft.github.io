import { Cta } from "@/components/cta";
import { ImageSlot } from "@/components/image-slot";
import { Lex } from "@/components/skin";
import { revealDelay } from "@/lib/reveal";

/* CYBER's right rail. Facts only, all from CLAUDE.md §5. */
const TELEMETRY = [
  { name: "QUOTE_ENGINE", state: "LIVE", tone: "text-accent" },
  { name: "RECEIVABLES", state: "LIVE", tone: "text-accent" },
  { name: "LEDGER_RESCUE", state: "DONE", tone: "text-muted" },
  { name: "PLATFORM", state: "BUILD", tone: "text-accent-3" },
];

export function Hero() {
  return (
    <section
      id="top"
      className="page pb-[clamp(40px,6vh,64px)] pt-[clamp(48px,8vh,96px)]"
    >
      <div className="hero-grid">
        {/* ——— CYBER only: the IDENT rail ——— */}
        <div
          data-only="cyber"
          data-reveal
          className="rule-l border-l-2 border-accent-2 pl-3.5"
        >
          <p className="t-label-sm text-accent-2">◤ IDENT</p>
          <p className="t-label-sm text-dim">
            MD. ARAFAT HOSSAIN
            <br />
            HEAD OF IMPORTS
            <br />
            &amp; TECHNOLOGY
          </p>
          <p className="t-label-sm mt-4 text-accent">◤ ORG</p>
          <p className="t-label-sm text-dim">
            AL-AMIN TRADING
            <br />
            ORGANIZATION
          </p>
        </div>

        {/* ——— The headline column ——— */}
        <div className="flex flex-col items-start gap-[clamp(20px,3vh,28px)]">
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
              MD. ARAFAT HOSSAIN — HEAD OF IMPORTS &amp; TECHNOLOGY, AL-AMIN
              TRADING ORGANIZATION
            </span>
          </p>

          <h1 data-reveal style={revealDelay(70)} className="t-h1 text-balance">
            <span className="block text-muted">
              Most people leave home to chase opportunity.
            </span>
            <span className="block text-fg">
              I studied AI in Melbourne to{" "}
              <em className="accent-em italic text-accent">bring it back.</em>
              <span
                aria-hidden
                data-only="cyber"
                className="animate-blink text-accent-2 motion-reduce:animate-none"
              >
                _
              </span>
            </span>
          </h1>

          <div
            data-reveal
            style={revealDelay(160)}
            className="skin-dialog max-w-[58ch]"
          >
            <span
              aria-hidden
              data-only="pixel"
              className="skin-tab t-label-sm bg-accent-2"
            >
              ARAFAT
            </span>
            <p className="t-body text-body">
              <span aria-hidden data-only="cyber" className="text-accent-2">
                &gt;{" "}
              </span>
              I lead Al-Amin Trading Organization’s expansion into direct
              imports, and I build the software that runs the company — a
              quoting bot, a receivables system, a full business platform.{" "}
              <span className="font-medium text-fg">
                Trust isn’t our slogan. It’s literally our name.
              </span>
              <span
                aria-hidden
                data-only="cyber pixel"
                className="animate-blink text-accent motion-reduce:animate-none"
              >
                {" "}
                ▍
              </span>
            </p>
          </div>

          <div
            data-reveal
            style={revealDelay(250)}
            className="mt-1 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap"
          >
            <Cta
              href="/#doors"
              eyebrow={<Lex instrument="DOOR 01" cyber="CH 01" pixel="▶" />}
            >
              Source with Al-Amin
            </Cta>
            <Cta
              href="/#doors"
              variant="ghost"
              eyebrow={<Lex instrument="DOOR 02" cyber="CH 02" pixel="▶" />}
            >
              Hire me to automate
            </Cta>
          </div>
        </div>

        {/* ——— The portrait column; CYBER stacks its telemetry above it ——— */}
        <div
          data-reveal
          style={revealDelay(120)}
          className="flex w-full flex-col gap-3.5 justify-self-stretch"
        >
          <div data-only="cyber" className="rule rule-strong p-3.5">
            <p className="t-label-sm mb-2.5 text-accent-2">◤ TELEMETRY</p>
            <dl className="t-label-sm text-dim">
              {TELEMETRY.map((row) => (
                <div key={row.name} className="flex justify-between gap-3">
                  <dt>{row.name}</dt>
                  <dd className={row.tone}>{row.state}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rule rule-strong ml-auto w-full max-w-[460px] p-2.5">
            <div className="relative aspect-[4/5]">
              <ImageSlot
                brief="portrait — direct eye contact, natural light, warehouse shelving softly out of focus"
                src="/images/portrait.jpg"
                alt="Md. Arafat Hossain"
                className="h-full w-full"
                priority
                sizes="(min-width: 1024px) 460px, 100vw"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
