import Link from "next/link";

/** Humor lives here and in /notes only — never in trust sections (CLAUDE.md §3). */
export function Personality() {
  return (
    <div className="rule-y">
      <div className="page py-[26px]">
        <p
          data-reveal
          className="flex max-w-[76ch] flex-wrap items-baseline gap-x-[18px] gap-y-2.5"
        >
          <span className="t-label flex-none text-accent-2">
            <span aria-hidden>&gt; </span>OFF THE CLOCK
          </span>
          <span className="t-body flex-1 text-muted">
            F1 for the strategy, football for the heartbreak, Dota 2 for reasons
            I’ve stopped defending, and photography —{" "}
            <Link
              href="/photos"
              className="text-accent underline decoration-dashed underline-offset-4 transition-colors duration-200 hover:bg-accent hover:text-on-accent"
            >
              every photo on this site is mine.
            </Link>
          </span>
        </p>
      </div>
    </div>
  );
}
