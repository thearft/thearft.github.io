/**
 * The three skins (docs/design/thearft-three-skins.dc.html).
 *
 * The active skin lives in one place only: the `data-skin` attribute on
 * <html>. CSS does the rest (app/globals.css). Nothing re-renders on a
 * switch, so there is no hydration mismatch and no flash — the bootstrap
 * in app/layout.tsx restores the stored choice before first paint.
 */
export const SKINS = ["instrument", "cyber", "pixel"] as const;

export type Skin = (typeof SKINS)[number];

export const DEFAULT_SKIN: Skin = "instrument";

/** localStorage key. Also referenced verbatim by the layout bootstrap. */
export const SKIN_STORAGE_KEY = "thearft:skin";

export const SKIN_LABELS: Record<Skin, string> = {
  instrument: "INSTRUMENT",
  cyber: "CYBER",
  pixel: "PIXEL",
};

/** Duration of the glitch/RESYNC transition, from the design (620ms). */
export const GLITCH_MS = 620;

export function isSkin(value: unknown): value is Skin {
  return typeof value === "string" && (SKINS as readonly string[]).includes(value);
}

export function nextSkin(current: Skin): Skin {
  return SKINS[(SKINS.indexOf(current) + 1) % SKINS.length];
}

export function readSkin(): Skin {
  if (typeof document === "undefined") return DEFAULT_SKIN;
  const attr = document.documentElement.dataset.skin;
  return isSkin(attr) ? attr : DEFAULT_SKIN;
}
