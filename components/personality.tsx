import Link from "next/link";
import { Lex } from "@/components/skin";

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
            <Lex
              instrument="OFF THE CLOCK"
              cyber="▓ BACKGROUND PROCESSES"
              pixel="▪ SIDE QUESTS"
            />
          </span>
          <span className="t-body flex-1 text-muted">
            F1 for the strategy, football for the heartbreak, Dota 2 for reasons
            I’ve stopped defending, and photography —{" "}
            <Link
              href="/photos"
              className="rule-b border-accent/40 pb-px text-fg transition-colors duration-300 hover:border-accent-2 hover:text-accent-2"
            >
              every photo on this site is mine.
            </Link>
          </span>
        </p>
      </div>
    </div>
  );
}
