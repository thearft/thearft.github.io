import Link from "next/link";
import type { ReactNode } from "react";

const EDGE = "+" + "-".repeat(160);
const EDGE2 = "+" + "=".repeat(160);

/** "[ READ THE FULL STORY ] -->" */
export const arrowLink = "a-link";

type CtaProps = {
  href: string;
  children: ReactNode;
  /** Small kicker inside the button, e.g. "DOOR 01". */
  eyebrow?: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
};

/**
 * The doors, and every other call to action — drawn in characters.
 * Double-edged ice for the priority door, outlined for the second, so
 * "suppliers first" holds (CLAUDE.md §1).
 */
export function Cta({
  href,
  children,
  eyebrow,
  variant = "primary",
  className = "",
}: CtaProps) {
  const inner = (
    <>
      <span aria-hidden className="edge top">{variant === "primary" ? EDGE2 : EDGE}</span>
      <span aria-hidden className="edge bot">{variant === "primary" ? EDGE2 : EDGE}</span>
      <span aria-hidden className="pipe">
        |
      </span>
      {eyebrow ? <span className="kick">{eyebrow}</span> : null}
      <span className="font-medium">{children}</span>
      <span aria-hidden className="ml-auto">
        --&gt;
      </span>
      <span aria-hidden className="pipe">
        |
      </span>
    </>
  );
  const cls = `a-btn ${variant === "primary" ? "a-btn--solid" : ""} ${className}`;
  if (href.startsWith("mailto:") || href.startsWith("http")) {
    return (
      <a
        href={href}
        className={cls}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/** "[ LABEL ] -->" text link. */
export function ArrowLink({
  href,
  children,
  className = "",
  ...rest
}: {
  href: string;
  children: ReactNode;
  className?: string;
} & Record<string, unknown>) {
  return (
    <Link href={href} className={`a-link ${className}`} {...rest}>
      <span aria-hidden>[ </span>
      {children}
      <span aria-hidden> ] --&gt;</span>
    </Link>
  );
}
