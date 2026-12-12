export type DotBlock = {
  text: string;
  tone?: "fg" | "muted" | "ice";
  scale?: 1 | 2;
  /** Kept for callers; live type has one weight. */
  bold?: boolean;
};

const TONE = { fg: "text-fg", muted: "text-muted", ice: "text-accent" } as const;

/**
 * Page headline in large live type: real text, which the flowing layer
 * redraws character by character (decode-in, cursor flicker, air tint) —
 * the same treatment as the home hero. Long lines step down in size.
 */
export function DotMatrix({
  blocks,
  as: Tag = "h1",
  className = "",
}: {
  blocks: DotBlock[];
  as?: "h1" | "h2" | "p";
  className?: string;
  live?: boolean;
  size?: "md" | "sm";
}) {
  return (
    <Tag
      className={`font-semibold uppercase leading-[1.08] tracking-[-0.01em] text-[clamp(26px,3.6vw,52px)] ${className}`}
    >
      {blocks.map((b, i) => {
        const em = b.scale === 2 ? "text-[1.5em]" : b.text.length > 48 ? "text-[0.62em] leading-[1.3]" : "";
        return (
          <span key={i} className={`block ${TONE[b.tone ?? "fg"]} ${em}`}>
            {b.text}
          </span>
        );
      })}
    </Tag>
  );
}
