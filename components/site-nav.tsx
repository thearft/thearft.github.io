import Link from "next/link";
import { Lex } from "@/components/skin";

const LINKS = [
  { href: "/#story", instrument: "STORY", cyber: "/STORY", pixel: "STORY" },
  { href: "/#systems", instrument: "SYSTEMS", cyber: "/SYSTEMS", pixel: "ITEMS" },
  { href: "/#values", instrument: "VALUES", cyber: "/VALUES", pixel: "CODE" },
];

export function SiteNav() {
  return (
    <header className="rule-b sticky top-0 z-50 bg-bg/90 backdrop-blur-[14px]">
      <div className="page flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3.5">
        <div className="flex items-center gap-3.5">
          {/* PIXEL leads with a chip, CYBER with a live-link readout. */}
          <span aria-hidden data-only="pixel" className="size-3 flex-none bg-accent-2" />
          <Link href="/" className="t-label font-medium text-fg">
            @THEARFT
          </Link>
          <span aria-hidden data-only="instrument" className="h-px w-[22px] bg-accent-2" />
          <span
            data-only="instrument"
            className="t-label-sm hidden text-muted sm:inline"
          >
            AL-AMIN TRADING ORGANIZATION
          </span>
          <span data-only="cyber" className="t-label-sm hidden text-dim sm:inline">
            {"// NODE_GAZIPUR.BD"}
          </span>
          <span aria-hidden data-only="cyber" className="flex items-center gap-2">
            <span className="size-[7px] flex-none animate-blink bg-accent motion-reduce:animate-none" />
            <span className="t-label-sm text-accent">LINK OK</span>
          </span>
        </div>

        <nav aria-label="Site" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="t-label text-muted transition-colors duration-300 hover:text-accent"
            >
              <Lex {...link} />
            </Link>
          ))}
          <Link
            href="/#doors"
            className="rule t-label rounded-skin border-accent-2/55 px-4 py-2 text-fg transition-colors duration-300 hover:border-accent-2 hover:bg-accent-2 hover:text-on-accent"
          >
            <Lex instrument="CONTACT" cyber="/OPEN_CHANNEL" pixel="TALK" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
