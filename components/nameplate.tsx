import { AsciiFrame } from "@/components/ascii/frame";
import { revealDelay } from "@/lib/reveal";

/* The four receipts, verbatim from docs/copy/homepage.md §2. */
const CELLS = [
  { label: "QUALIFICATION", value: "MASTER OF AI — RMIT UNIVERSITY, MELBOURNE" },
  { label: "RESEARCH", value: "PUBLISHED — SPRINGER" },
  { label: "SYSTEMS", value: "03 IN PRODUCTION · 01 IN BUILD", accent: true },
  { label: "FOUNDATION", value: "B.SC. COMPUTER SCIENCE — BRAC UNIVERSITY" },
];

/** The receipts strip as a stamped rating plate — the signature element
 *  (CLAUDE.md §7), drawn in characters with "o" rivets for corners. */
export function Nameplate() {
  return (
    <section aria-label="Credentials" className="page pb-[clamp(64px,9vh,110px)]">
      <AsciiFrame
        data-reveal
        style={revealDelay(320)}
        corner="o"
        label="RATING PLATE"
        foot="SER. @THEARFT · REV. 2026"
        bodyClassName="py-4"
      >
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,520px),1fr))] gap-x-12 gap-y-3 py-2">
          {CELLS.map((cell) => (
            <div key={cell.label} className="flex min-w-0 items-baseline gap-[1ch]">
              <dt className="t-label-sm flex-none text-dim">{cell.label}</dt>
              <span aria-hidden className="t-label-sm min-w-[2ch] flex-1 overflow-hidden whitespace-nowrap text-dim/60">
                {".".repeat(200)}
              </span>
              <dd
                className={`max-w-[70%] text-right font-label text-[12.5px] leading-[1.6] tracking-[0.04em] ${
                  cell.accent ? "text-accent-2" : "text-accent"
                }`}
              >
                {cell.value}
              </dd>
            </div>
          ))}
        </dl>
      </AsciiFrame>
    </section>
  );
}
