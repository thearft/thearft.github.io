import { CycleBand } from "@/components/cycle-band";

/** Interim generated image under Arafat's one-time exception (2026-07-03);
 *  replace with his own parts-macro photograph when shot (§7 brief). */
const MACRO_PHOTO: string | null = "/images/parts-macro.jpg";

/**
 * Full-bleed band between story and systems. Decorative. With motion on,
 * the live layer redraws the photo as characters in its own colours and
 * opens a window to the real photo under the cursor; without motion (or
 * before the layer starts) the plain photo shows.
 */
export function MacroBand() {
  return (
    <div aria-hidden data-solid className="rule-y">
      {MACRO_PHOTO ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          data-mosaic
          src={MACRO_PHOTO}
          alt=""
          className="mosaic-src block h-[clamp(220px,32vw,380px)] w-full object-cover [filter:saturate(0.82)_contrast(1.04)]"
        />
      ) : (
        <CycleBand />
      )}
    </div>
  );
}
