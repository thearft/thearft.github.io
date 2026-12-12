import { layoutDotMatrix } from "@/lib/ascii/dotmatrix";

/** Column counts the headline is pre-rendered at; matches .dm-v in globals.css
 *  (container widths 0 / 440 / 600 / 800 / 1000 / 1260px, 5px per column). */
const VARIANT_COLS = [54, 88, 120, 160, 200, 252] as const;

export type DotBlock = {
  text: string;
  tone?: "fg" | "muted" | "ice";
  scale?: 1 | 2;
  bold?: boolean;
};

const TONE = { fg: "text-fg", muted: "text-muted", ice: "text-accent" } as const;

/**
 * A headline lettered in `#` characters. The real words are an sr-only
 * sibling (screen readers and search read those); the art is aria-hidden.
 * Server-rendered at six widths, one shown per container query, so it needs
 * no JavaScript and never flashes.
 */
export function DotMatrix({
  blocks,
  as: Tag = "h1",
  className = "",
  live,
  size = "md",
}: {
  blocks: DotBlock[];
  as?: "h1" | "h2" | "p";
  className?: string;
  /** Marks the art for the live hero field to redraw with effects. */
  live?: boolean;
  /** "sm" = 4×7px cells, for a headline that shares its row with a photo. */
  size?: "md" | "sm";
}) {
  return (
    <Tag className={`dm ${size === "sm" ? "dm--sm" : ""} ${className}`}>
      <span className="sr-only">{blocks.map((b) => b.text).join(" ")}</span>
      <span aria-hidden data-clear data-dm-live={live ? "" : undefined} className="dm-art">
        {VARIANT_COLS.map((cols, v) => (
          <span key={cols} className="dm-v dm-art" data-v={v}>
            {blocks.map((b, i) => {
              const out = layoutDotMatrix(b.text, cols, {
                scale: b.scale ?? 1,
                bold: b.bold ?? true,
              });
              return (
                <pre key={i} data-tone={b.tone ?? "fg"} className={TONE[b.tone ?? "fg"]}>
                  {out.rows.join("\n")}
                </pre>
              );
            })}
          </span>
        ))}
      </span>
    </Tag>
  );
}
