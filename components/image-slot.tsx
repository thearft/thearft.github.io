import Image from "next/image";

type ImageSlotProps = {
  /** Shot brief from the design — doubles as the visible pending-state label. */
  brief: string;
  src?: string;
  alt?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
};

/**
 * Photo slot. Per CLAUDE.md §2 only Arafat's photographs may fill it — no
 * stock, no generated images. Until a photo exists the slot renders the shot
 * brief as a quiet, on-brand pending state, hatched in the skin's own
 * accent. All photos get the cold grade from the design.
 */
export function ImageSlot({
  brief,
  src,
  alt = "",
  priority,
  sizes,
  className = "",
}: ImageSlotProps) {
  if (src) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover [filter:saturate(0.82)_contrast(1.04)]"
        />
      </div>
    );
  }
  const tick = "absolute size-2.5 border-accent/20";
  return (
    <div
      role="img"
      aria-label={`Photograph pending: ${brief}`}
      className={`relative flex items-end overflow-hidden bg-surface-2 p-5 ${className}`}
    >
      <span
        aria-hidden
        className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.028)_0_9px,rgba(0,0,0,0)_9px_18px)]"
      />
      <span aria-hidden className={`${tick} left-3 top-3 border-l border-t`} />
      <span aria-hidden className={`${tick} right-3 top-3 border-r border-t`} />
      <span aria-hidden className={`${tick} bottom-3 left-3 border-b border-l`} />
      <span aria-hidden className={`${tick} bottom-3 right-3 border-b border-r`} />
      <span className="t-label-sm relative max-w-[92%] uppercase text-dim">
        {brief}
      </span>
    </div>
  );
}
