import { Lex } from "@/components/skin";

export type SkinLabel = {
  instrument: string;
  cyber: string;
  pixel: string;
};

type SectionHeadingProps = {
  label: SkinLabel;
  index: string;
  /** h2 when the label is the section's heading; div when a larger h2 follows. */
  as?: "h2" | "div";
  className?: string;
};

export function SectionHeading({
  label,
  index,
  as: Tag = "h2",
  className = "",
}: SectionHeadingProps) {
  return (
    <div data-reveal className={`flex items-center gap-3.5 ${className}`}>
      {/* The section marker: a copper chip, a block glyph, a pixel square. */}
      <span aria-hidden data-only="instrument" className="size-[7px] flex-none bg-accent-2" />
      <span aria-hidden data-only="cyber" className="flex-none font-label text-accent-2">
        ▓
      </span>
      <span aria-hidden data-only="pixel" className="flex-none font-label text-accent-2">
        ▪
      </span>
      <Tag className="t-label font-normal text-muted">
        <Lex instrument={label.instrument} cyber={label.cyber} pixel={label.pixel} />
      </Tag>
      <span aria-hidden className="rule-b h-0 flex-1" />
      <span aria-hidden className="t-label text-dim">
        {index}
      </span>
    </div>
  );
}
