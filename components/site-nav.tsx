import Link from "next/link";
import { AlAmin } from "@/components/al-amin";

const LINKS = [
  { href: "/#story", label: "STORY" },
  { href: "/#systems", label: "SYSTEMS" },
  { href: "/#values", label: "VALUES" },
];

const link =
  "t-label px-1 text-muted transition-colors duration-200 hover:bg-accent hover:text-on-accent focus-visible:bg-accent focus-visible:text-on-accent";

export function SiteNav() {
  return (
    <header className="rule-b sticky top-0 z-50 bg-bg/92 backdrop-blur-[10px]">
      <div className="page flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3.5">
        <div className="flex items-center gap-3">
          <Link href="/" className="t-label font-semibold text-fg hover:text-accent">
            @THEARFT
          </Link>
          <span aria-hidden className="t-label text-accent-2">
            ::
          </span>
          <span className="t-label-sm hidden text-muted sm:inline">
            <AlAmin>AL-AMIN TRADING ORGANIZATION</AlAmin>
          </span>
        </div>

        <nav aria-label="Site" className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={link}>
              <span aria-hidden className="text-dim">[ </span>
              {l.label}
              <span aria-hidden className="text-dim"> ]</span>
            </Link>
          ))}
          <Link href="/#doors" className={`${link} text-accent`}>
            <span aria-hidden>[ </span>
            CONTACT
            <span aria-hidden> ]</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
