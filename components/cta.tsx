import Link from "next/link";
import type { ReactNode } from "react";

/** Underlined label link ("READ THE FULL STORY  →"). */
export const arrowLink =
  "t-label rule-b border-accent/40 pb-1 text-accent transition-colors duration-300 hover:border-accent-2 hover:text-accent-2";

type CtaProps = {
  href: string;
  children: ReactNode;
  /** Small mono kicker inside the button, e.g. "DOOR 01". */
  eyebrow?: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
};

/**
 * The doors, and every other call to action.
 *
 * Solid accent for the priority door, outlined copper/pink/orange for the
 * second — in every skin, so "suppliers first" survives the switch
 * (CLAUDE.md §1).
 */
export function Cta({
  href,
  children,
  eyebrow,
  variant = "primary",
  className = "",
}: CtaProps) {
  const styles =
    variant === "primary"
      ? "rule border-accent bg-accent text-on-accent hover:bg-accent-hi"
      : "rule border-accent-2/50 text-fg hover:border-accent-2 hover:bg-accent-2/10 hover:text-fg";

  const external = href.startsWith("mailto:") || href.startsWith("http");
  const inner = (
    <>
      {eyebrow ? (
        <span
          className={`t-label-sm ${variant === "primary" ? "opacity-70" : "text-accent-2"}`}
        >
          {eyebrow}
        </span>
      ) : null}
      <span className="font-body text-[15px] font-medium">{children}</span>
      {eyebrow ? (
        <span aria-hidden className="ml-auto pl-2 text-[17px] leading-none">
          →
        </span>
      ) : null}
    </>
  );

  const shared = `rounded-skin inline-flex items-center gap-4 px-[22px] py-[15px] font-label tracking-label transition-colors duration-300 ${styles} ${className}`;

  if (external) {
    return (
      <a href={href} className={shared}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={shared}>
      {inner}
    </Link>
  );
}
