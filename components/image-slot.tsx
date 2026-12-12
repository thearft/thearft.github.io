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
  return (
    <div
      role="img"
      aria-label={`Photograph pending: ${brief}`}
      className={`relative flex items-end overflow-hidden bg-surface-2 p-5 ${className}`}
    >
      <span
        aria-hidden
        className="absolute inset-0 overflow-hidden break-all whitespace-normal font-label text-[11px] leading-[16px] text-dim/30"
      >
        {"/  ".repeat(600)}
      </span>
      <span className="t-label-sm relative max-w-[92%] bg-surface-2 uppercase text-dim">
        [ PHOTO PENDING ] {brief}
      </span>
    </div>
  );
}
