import type { ReactNode } from "react";

/**
 * Skin-conditional copy.
 *
 * All three strings are in the HTML; CSS (`[data-only]` in globals.css)
 * displays exactly one and removes the others from the a11y tree. This
 * keeps the switch a pure attribute flip — no re-render, no flash, and
 * the correct label is already right in the static export.
 *
 * Body copy is identical in all three skins (docs/copy/homepage.md is the
 * source, CLAUDE.md §4). Only chrome — eyebrows, nav labels, section
 * headers, status words — speaks each skin's dialect.
 */
export function Lex({
  instrument,
  cyber,
  pixel,
  className = "",
}: {
  instrument: ReactNode;
  cyber: ReactNode;
  pixel: ReactNode;
  className?: string;
}) {
  return (
    <>
      <span data-only="instrument" className={className}>
        {instrument}
      </span>
      <span data-only="cyber" className={className}>
        {cyber}
      </span>
      <span data-only="pixel" className={className}>
        {pixel}
      </span>
    </>
  );
}
