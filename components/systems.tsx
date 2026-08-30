import Link from "next/link";
import { arrowLink } from "@/components/cta";
import { SectionHeading } from "@/components/section-heading";
import { Lex } from "@/components/skin";
import { StatusBadge } from "@/components/status";
import { revealDelay } from "@/lib/reveal";

/* Three cards, verbatim from docs/copy/homepage.md §4. */
const SYSTEMS = [
  {
    id: "SYS-01",
    name: "The Quote Engine",
    state: "running" as const,
    body: (
      <>
        A Telegram bot that turns a Bangla voice note into a print-ready PDF
        quotation in seconds.{" "}
        <span className="text-fg">Built for rush hour. Used at rush hour.</span>
      </>
    ),
  },
  {
    id: "SYS-02",
    name: "The Receivables Assistant",
    state: "running" as const,
    body: (
      <>
        Automated, polite, relentless payment follow-ups across WhatsApp and
        SMS.{" "}
        <span className="text-fg">
          Cash flow no longer depends on anyone’s memory.
        </span>
      </>
    ),
  },
  {
    id: "SYS-03",
    name: "The Platform",
    state: "in-build" as const,
    /* Ledger-years count deliberately unstated (Arafat, 2026-07-03) */
    body: (
      <>
        A full point-of-sale and business-management system, in active
        development — with years of purchase ledgers already rescued from Excel
        into a clean database.
      </>
    ),
  },
];

export function Systems() {
  return (
    <section id="systems" className="rule-y scroll-mt-14 bg-band">
      <div className="page py-[clamp(64px,9vh,110px)]">
        <SectionHeading
          label={{
            instrument: "WHAT I'M BUILDING",
            cyber: "DEPLOYED SYSTEMS [03]",
            pixel: "INVENTORY",
          }}
          index="02"
          as="div"
          className="mb-[clamp(26px,4vh,38px)]"
        />

        <div className="mb-[clamp(32px,5vh,48px)] flex flex-wrap items-baseline justify-between gap-4">
          <h2 data-reveal className="t-h2 max-w-[22ch] text-balance text-fg">
            Systems currently running the business
          </h2>
          <span data-reveal className="t-label-sm text-dim">
            EVERYTHING I SELL, I ALREADY RUN
          </span>
        </div>

        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,290px),1fr))] gap-[clamp(14px,2vw,20px)]">
          {SYSTEMS.map((system, i) => (
            <li
              key={system.id}
              data-reveal
              style={i > 0 ? revealDelay(i * 90) : undefined}
              className="skin-card flex flex-col gap-3.5 rounded-skin p-[clamp(22px,3vw,34px)]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="t-label-sm text-accent-2">{system.id}</span>
                <StatusBadge state={system.state} />
              </div>
              <h3 className="t-h3 text-fg">{system.name}</h3>
              <p className="t-body text-body">{system.body}</p>
            </li>
          ))}
        </ul>

        <Link data-reveal href="/build" className={`mt-9 inline-block ${arrowLink}`}>
          <Lex
            instrument="SEE HOW THEY’RE BUILT"
            cyber="INSPECT BUILDS"
            pixel="EXAMINE ITEMS"
          />
          &nbsp;&nbsp;→
        </Link>
      </div>
    </section>
  );
}
