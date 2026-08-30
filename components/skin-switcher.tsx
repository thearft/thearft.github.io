"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  GLITCH_MS,
  nextSkin,
  readSkin,
  SKINS,
  SKIN_LABELS,
  SKIN_STORAGE_KEY,
  type Skin,
} from "@/lib/skins";

/* The peel's own colours are per-skin and hard-coded: it is the one element
   that must show what it is switching *from*, so it cannot use the tokens
   the rest of the site inherits. Values are the design's. */
const PEEL: Record<Skin, { face: string; sheen: string; ink: string }> = {
  instrument: {
    face: "linear-gradient(135deg,#0D1114 0%,#131C21 46%,#B87333 47%,#A9D8E6 100%)",
    sheen:
      "linear-gradient(135deg,rgba(255,255,255,0) 62%,rgba(255,255,255,.22) 100%)",
    ink: "#06070C",
  },
  cyber: {
    face: "linear-gradient(135deg,#06070C 0%,#12071B 44%,#FF2E88 45%,#00E5FF 100%)",
    sheen:
      "repeating-linear-gradient(45deg,rgba(14,18,22,.14) 0 4px,rgba(0,0,0,0) 4px 8px)",
    ink: "#0E1216",
  },
  pixel: {
    face: "linear-gradient(135deg,#0E1216 0%,#1B242C 44%,#D98A3F 45%,#F2E7D5 100%)",
    sheen: "none",
    ink: "#0D1114",
  },
};

const CLIP = "polygon(100% 0,100% 100%,0 100%)";

/**
 * The corner peel: cycles INSTRUMENT → CYBER → PIXEL, with the design's
 * glitch/RESYNC transition. Keys 1/2/3 jump straight to a skin.
 *
 * The choice is written to localStorage and replayed by the bootstrap in
 * app/layout.tsx before first paint, so it survives navigation across the
 * static export without a flash of the wrong skin.
 */
export function SkinSwitcher() {
  const [glitching, setGlitching] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const go = useCallback((target: Skin) => {
    const current = readSkin();
    if (target === current) return;

    const apply = () => {
      document.documentElement.dataset.skin = target;
      try {
        localStorage.setItem(SKIN_STORAGE_KEY, target);
      } catch {
        /* private mode — the skin still applies for this page view */
      }
      // Layouts differ per skin, so a preserved scroll offset is meaningless.
      window.scrollTo(0, 0);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      apply();
      return;
    }

    setGlitching(true);
    timers.current.push(setTimeout(apply, Math.round(GLITCH_MS * 0.45)));
    timers.current.push(setTimeout(() => setGlitching(false), GLITCH_MS));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el instanceof HTMLElement && el.isContentEditable) return;
      const index = Number(e.key);
      if (index >= 1 && index <= SKINS.length) go(SKINS[index - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  return (
    <>
      {glitching && <Glitch />}

      <button
        type="button"
        onClick={() => go(nextSkin(readSkin()))}
        aria-label="Switch the site's visual skin. Also available on keys 1, 2 and 3."
        className="group fixed bottom-0 right-0 z-74 size-[132px] overflow-hidden cursor-pointer transition-[width,height] duration-300 ease-[cubic-bezier(.2,.75,.2,1)] hover:size-[210px] focus-visible:size-[210px] motion-reduce:transition-none sm:size-[154px] sm:hover:size-[238px] sm:focus-visible:size-[238px]"
      >
        {SKINS.map((skin) => (
          <span key={skin} data-only={skin} className="absolute inset-0">
            <span
              aria-hidden
              className="absolute inset-0 shadow-[-14px_-14px_30px_rgba(0,0,0,.55)]"
              style={{ clipPath: CLIP, background: PEEL[skin].face }}
            />
            <span
              aria-hidden
              className="absolute inset-0"
              style={{ clipPath: CLIP, background: PEEL[skin].sheen }}
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span
                className="origin-center translate-x-[19px] translate-y-[19px] rotate-[-45deg] whitespace-nowrap text-center font-label sm:translate-x-[23px] sm:translate-y-[23px]"
                style={{ color: PEEL[skin].ink }}
              >
                <span
                  className={`block opacity-80 ${
                    skin === "pixel"
                      ? "text-[6px] tracking-[0.1em] sm:text-[7.5px]"
                      : "text-[8px] tracking-[0.28em] sm:text-[9.5px]"
                  }`}
                >
                  SWITCH SKIN
                </span>
                <span
                  className={`mt-[3px] block font-semibold ${
                    skin === "pixel"
                      ? "text-[9px] tracking-normal sm:text-[11px]"
                      : "text-[11px] tracking-[0.14em] sm:text-[13px]"
                  }`}
                >
                  {SKIN_LABELS[skin]}
                </span>
              </span>
            </span>
          </span>
        ))}
      </button>
    </>
  );
}

/** Tear + sweep + RESYNC. Decorative and inert; never shown under reduced motion. */
function Glitch() {
  return (
    <div aria-hidden className="pointer-events-none">
      <div
        className="fixed inset-0 z-120 mix-blend-screen"
        style={{
          background:
            "repeating-linear-gradient(180deg, rgba(255,46,136,.20) 0 2px, rgba(0,0,0,0) 2px 4px)",
          animation: `tear ${GLITCH_MS}ms steps(14) 1 both`,
        }}
      />
      <div
        className="fixed inset-x-0 top-0 z-121 h-[34%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,229,255,0) 0%, rgba(0,229,255,.35) 48%, rgba(255,255,255,.7) 50%, rgba(0,229,255,.35) 52%, rgba(0,229,255,0) 100%)",
          animation: `sweep ${GLITCH_MS}ms cubic-bezier(.8,0,.2,1) 1 both`,
        }}
      />
      <div
        className="fixed inset-x-0 top-1/2 z-122 text-center font-mono text-xs tracking-[0.5em] text-[#00E5FF]"
        style={{ animation: `rgbshift ${GLITCH_MS}ms steps(6) 1 both` }}
      >
        RESYNC
      </div>
    </div>
  );
}
