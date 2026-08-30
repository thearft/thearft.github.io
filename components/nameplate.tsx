import { Lex } from "@/components/skin";
import { revealDelay } from "@/lib/reveal";

/* The four receipts, verbatim from docs/copy/homepage.md §2. Only the cell
   labels change per skin; the values never do. */
const CELLS = [
  {
    label: { instrument: "QUALIFICATION", cyber: "DEGREE", pixel: "TRAINING" },
    value: "MASTER OF AI — RMIT UNIVERSITY, MELBOURNE",
  },
  {
    label: { instrument: "RESEARCH", cyber: "PAPER", pixel: "RARE DROP" },
    value: "PUBLISHED — SPRINGER",
  },
  {
    label: { instrument: "SYSTEMS", cyber: "DEPLOYED", pixel: "SYSTEMS LIVE" },
    value: "03 IN PRODUCTION · 01 IN BUILD",
    accent: true,
  },
  {
    label: { instrument: "FOUNDATION", cyber: "BASE", pixel: "SCHOOL" },
    value: "B.SC. COMPUTER SCIENCE — BRAC UNIVERSITY",
  },
];

/** The receipts strip as a stamped equipment nameplate — the signature
 *  element (CLAUDE.md §7). In PIXEL the slab breaks into separate stat
 *  boxes; the credentials-as-machine-spec idea survives all three. */
export function Nameplate() {
  return (
    <section
      aria-label="Credentials"
      className="page pb-[clamp(64px,9vh,110px)]"
    >
      <div data-reveal style={revealDelay(320)} className="skin-plate rounded-skin">
        <div className="rule-b flex flex-wrap items-center justify-between gap-4 px-6 py-3.5 max-[420px]:px-4">
          <span className="t-label text-accent">
            <Lex
              instrument="RATING PLATE"
              cyber="▓ OPERATOR SPEC SHEET"
              pixel="▪ STATUS"
            />
          </span>
          <span className="t-label-sm text-dim">SER. @THEARFT · REV. 2026</span>
        </div>

        <dl className="skin-plate-grid">
          {CELLS.map((cell) => (
            <div key={cell.value} className="skin-plate-cell">
              <dt className="t-label-sm mb-2.5 text-dim">
                <Lex {...cell.label} />
              </dt>
              <dd
                className={`font-label text-[12.5px] leading-[1.6] tracking-[0.04em] ${
                  cell.accent ? "text-accent-2" : "text-fg"
                }`}
              >
                {cell.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
