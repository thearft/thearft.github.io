import type { CSSProperties, ElementType, ReactNode } from "react";

const DASHES = "-".repeat(400);

type AsciiFrameProps = {
  children: ReactNode;
  /** Shown in the top edge as "+--[ LABEL ]-----+". */
  label?: ReactNode;
  /** Small text in the bottom edge, right-aligned. */
  foot?: ReactNode;
  tone?: "steel" | "ice" | "copper";
  /** Corner glyph — "o" makes rivets for the rating plate. */
  corner?: string;
  /** Hover lights the frame (cards). */
  card?: boolean;
  as?: ElementType;
  className?: string;
  bodyClassName?: string;
  style?: CSSProperties;
  "data-reveal"?: boolean;
  "aria-label"?: string;
};

/**
 * A box drawn in characters. Edges are real dashes clipped to the width,
 * so it stretches to any size with no hard-coded counts; decorative edges
 * are hidden from assistive tech.
 */
export function AsciiFrame({
  children,
  label,
  foot,
  tone = "steel",
  corner = "+",
  card,
  as: Tag = "div",
  className = "",
  bodyClassName = "",
  ...rest
}: AsciiFrameProps) {
  return (
    <Tag
      {...rest}
      data-tone={tone === "steel" ? undefined : tone}
      className={`a-frame ${card ? "a-card" : ""} ${className}`}
    >
      <span aria-hidden className="a-edge">
        <span>{corner}</span>
        {label ? (
          <>
            <span>--[ </span>
            <span className="lab">{label}</span>
            <span> ]</span>
          </>
        ) : null}
        <span className="fill">{DASHES}</span>
        <span>{corner}</span>
      </span>
      <div className={`a-body ${bodyClassName}`}>{children}</div>
      <span aria-hidden className="a-edge">
        <span>{corner}</span>
        <span className="fill">{DASHES}</span>
        {foot ? <span className="lab px-[1ch] text-dim">{foot}</span> : null}
        {foot ? <span>--</span> : null}
        <span>{corner}</span>
      </span>
    </Tag>
  );
}
