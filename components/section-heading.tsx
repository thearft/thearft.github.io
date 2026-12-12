const DASHES = "-".repeat(400);

type SectionHeadingProps = {
  label: string;
  index: string;
  /** h2 when the label is the section's heading; div when a larger h2 follows. */
  as?: "h2" | "div";
  className?: string;
};

/** "-- 02 / THE SHORT STORY --------------------" */
export function SectionHeading({
  label,
  index,
  as: Tag = "h2",
  className = "",
}: SectionHeadingProps) {
  return (
    <div data-reveal className={`a-rule ${className}`}>
      <span aria-hidden className="t-label text-dim">
        --
      </span>
      <span aria-hidden className="t-label text-accent-2">
        {index}
      </span>
      <span aria-hidden className="t-label text-dim">
        /
      </span>
      <Tag className="t-label font-medium text-muted">{label}</Tag>
      <span aria-hidden className="fill">
        {DASHES}
      </span>
    </div>
  );
}
