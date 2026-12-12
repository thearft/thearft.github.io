/**
 * The live ASCII field — one transparent canvas above every page.
 *
 * Cold air drifts across the viewport as characters; the cursor drags a wake
 * through it, freezes it into code where it rests, and fires a small neural
 * network living in the air. A click sends a shockwave. Every character of
 * text on the page is redrawn here in its exact DOM position (the DOM text is
 * transparent under html.live), so the copy decodes in, flickers near the
 * cursor and takes colour from the air around it. Dot-matrix headlines are
 * re-sampled into finer, shaded characters for depth.
 *
 * Air is thinned behind text lines and cut out of [data-solid] boxes (photos,
 * the hadith). Returns a cleanup that stops every loop, observer and listener.
 */
import { shadeRows, type Shade } from "@/lib/ascii/shade";
import { hash2 as hs, simplex2 as sn } from "@/lib/ascii/noise";
import { collectArt, collectChars, type DmArt, type FlowChar, type FlowLine } from "./text-layer";

const FS = 40 / 3;
const CW = 8;
const LH = 16;
const RAMP = " .'`-:;~=+*";
const CODE = "01{}[]()<>/;=+*#$&_|%01";
const HEX = "08BDE6F9AC5080DB";
const SRAMP = " .:-=+*#%@";
const GL = Array.from(new Set((RAMP.slice(1) + CODE + "o@O-|/\\*+.").split(""))).join("");
const GI: Record<string, number> = {};
[...GL].forEach((c, i) => (GI[c] = i));
const HUES = ["#A9D8E6", "#C98A4B", "#F4F1EC"];
const NONE = 255;
const ICE = "#A9D8E6";
const WHITE = "#F4F1EC";
/** Fine cell for shaded headlines (font = cell width / 0.6). */
const DCW = 3;
const DLH = 5;
/* plate shadow: nearest band heaviest */
const SH_MAX = 3;
/* photo mosaic: the band photo redrawn as characters in its own colours */
const MW = 8, MH = 14;
const MRAMP = " .,:;-=+*%#@";
const MFONT = `600 13px "IBM Plex Mono", ui-monospace, Menlo, monospace`;
const MR = 230; // cursor window into the real photo (soft radius)
/* background characters sit back so real text reads first */
const AIR_DIM = 0.72;
const SH_RAMP = [{ c: "/", a: 0.55 }, { c: ":", a: 0.32 }, { c: ".", a: 0.2 }];
const SH_COLOR = "#7C8A94";
const SH_FONT = `400 13px "IBM Plex Mono", ui-monospace, Menlo, monospace`;
const DFONT = `600 ${DCW / 0.6}px "IBM Plex Mono", ui-monospace, Menlo, monospace`;

type Node = { x: number; y: number; vx: number; vy: number; f: number; nb: Node[] };
type Pulse = { a: Node; b: Node; t0: number; dur: number; e: number };
type Ring = { x: number; y: number; t0: number };
type TPoint = { x: number; y: number; vx: number; vy: number; t: number };
type ArtCache = DmArt & { shade: Shade; seen: number; dy0: number };

declare global {
  interface Window {
    __asciiLoops?: number;
  }
}

function rgb(c: string): [number, number, number] {
  const m = c.match(/\d+(\.\d+)?/g);
  return m ? [+m[0], +m[1], +m[2]] : [237, 234, 228];
}

/** Dev-only headless snapshot: ?snap=ms drives frames by timer (virtual time
 *  barely runs rAF) and copies the canvas into an <img> at that moment,
 *  because headless screenshots miss canvas frames. ?cx=&cy= parks a cursor. */
function devHarness(cv: HTMLCanvasElement) {
  if (process.env.NODE_ENV === "production") return;
  const q = new URLSearchParams(location.search);
  const snap = Number(q.get("snap"));
  if (!snap) return;
  window.requestAnimationFrame = (f: FrameRequestCallback) => window.setTimeout(() => f(performance.now()), 16);
  const sc = Number(q.get("scroll"));
  if (sc) window.setTimeout(() => window.scrollTo(0, sc), 800);
  const cx = Number(q.get("cx")), cy = Number(q.get("cy"));
  if (cx || cy) {
    let n = 0;
    const id = window.setInterval(() => {
      window.dispatchEvent(new PointerEvent("pointermove", { clientX: cx + (n++ % 2), clientY: cy }));
      if (n > 4) clearInterval(id);
    }, 200);
  }
  window.setTimeout(() => {
    const img = document.createElement("img");
    img.src = cv.toDataURL();
    img.style.cssText = `position:fixed;inset:0;width:${cv.clientWidth}px;height:${cv.clientHeight}px;z-index:99;pointer-events:none`;
    document.body.appendChild(img);
    cv.style.visibility = "hidden";
  }, snap);
}

export function runField(cv: HTMLCanvasElement): () => void {
  devHarness(cv);
  const ctx = cv.getContext("2d");
  if (!ctx) return () => {};
  const root = document.documentElement;
  const RM = matchMedia("(prefers-reduced-motion: reduce)");

  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0;
  let gl = new Uint8Array(0), al = new Float32Array(0), hu = new Uint8Array(0);
  let heat = new Float32Array(0), mask = new Float32Array(0), dens = new Float32Array(0);
  let atlas: HTMLCanvasElement | null = null, aw = 0, ah = 0;

  function buildAtlas() {
    atlas = document.createElement("canvas");
    aw = Math.ceil(CW * dpr);
    ah = Math.ceil(LH * dpr);
    atlas.width = aw * GL.length;
    atlas.height = ah * HUES.length;
    const a = atlas.getContext("2d");
    if (!a) return;
    a.font = `500 ${FS * dpr}px "IBM Plex Mono", ui-monospace, Menlo, monospace`;
    a.textBaseline = "middle";
    a.textAlign = "center";
    HUES.forEach((h, r) => {
      a.fillStyle = h;
      [...GL].forEach((c, i) => a.fillText(c, i * aw + aw / 2, r * ah + ah / 2 + 0.5 * dpr));
    });
  }

  /* ---- page text ---- */
  let chars: FlowChar[] = [], lines: FlowLine[] = [], arts: ArtCache[] = [];
  let solids: { x: number; y: number; w: number; h: number }[] = [];
  /** ASCII frames, lifted off the page by a character shadow. */
  /** Cut-out photos: the air flows around their silhouette (alpha), not over it. */
  let cutouts: { x: number; y: number; w: number; h: number; aw: number; ah: number; a: Uint8ClampedArray }[] = [];
  let winCv: HTMLCanvasElement | null = null;
  let mosaics: { img: HTMLImageElement; x: number; y: number; w: number; h: number; c: number; r: number; lum: Float32Array; col: string[] }[] = [];
  let plates: { x: number; y: number; w: number; h: number }[] = [];
  let fullAir: HTMLElement[] = [];
  const tintCache = new Map<string, string[]>();
  function tints(base: string): string[] {
    let t = tintCache.get(base);
    if (!t) {
      const [r, g, b] = rgb(base), [ir, ig, ib] = rgb("rgb(169,216,230)");
      t = [0, 1, 2, 3].map((k) => {
        const m = k * 0.06;
        return `rgb(${Math.round(r + (ir - r) * m)},${Math.round(g + (ig - g) * m)},${Math.round(b + (ib - b) * m)})`;
      });
      tintCache.set(base, t);
    }
    return t;
  }
  function collect() {
    const sx = window.scrollX, sy = window.scrollY;
    const prev = new Map(chars.map((c) => [`${c.x|0},${c.y|0},${c.ch}`, c]));
    const got = collectChars(document.body);
    chars = got.chars.map((c) => {
      const old = prev.get(`${c.x|0},${c.y|0},${c.ch}`);
      if (old) { c.seen = old.seen; c.lock = old.lock; }
      return c;
    });
    lines = got.lines;
    const prevArt = new Map(arts.map((a) => [a.el, a]));
    arts = collectArt(document.body).map((a) => {
      const old = prevArt.get(a.el);
      const r = a.el.getBoundingClientRect();
      return {
        ...a,
        shade: old && old.rows.join("\n") === a.rows.join("\n") ? old.shade : shadeRows(a.rows, { cw: a.cw, lh: a.lh }, { cw: DCW, lh: DLH }),
        seen: old?.seen ?? -1,
        dy0: r.top + sy,
      };
    });
    solids = [...document.querySelectorAll<HTMLElement>("[data-solid]")].map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + sx, y: r.top + sy, w: r.width, h: r.height };
    });
    cutouts = [];
    for (const img of document.querySelectorAll<HTMLImageElement>("img[data-cutout]")) {
      if (!img.complete || !img.naturalWidth) { img.addEventListener("load", () => collect(), { once: true }); continue; }
      const r = img.getBoundingClientRect();
      const aw = Math.max(1, Math.ceil(r.width / 4)), ah = Math.max(1, Math.ceil(r.height / 4));
      const oc = document.createElement("canvas");
      oc.width = aw; oc.height = ah;
      const octx = oc.getContext("2d", { willReadFrequently: true });
      if (!octx) continue;
      octx.drawImage(img, 0, 0, aw, ah);
      const px = octx.getImageData(0, 0, aw, ah).data, a = new Uint8ClampedArray(aw * ah);
      for (let k = 0; k < a.length; k++) a[k] = px[k * 4 + 3];
      cutouts.push({ x: r.left + sx, y: r.top + sy, w: r.width, h: r.height, aw, ah, a });
    }
    mosaics = [];
    for (const img of document.querySelectorAll<HTMLImageElement>("img[data-mosaic]")) {
      if (!img.complete || !img.naturalWidth) { img.addEventListener("load", () => collect(), { once: true }); continue; }
      const r = img.getBoundingClientRect();
      const c = Math.ceil(r.width / MW), rr = Math.ceil(r.height / MH);
      const oc = document.createElement("canvas");
      oc.width = c; oc.height = rr;
      const o = oc.getContext("2d", { willReadFrequently: true });
      if (!o || !c || !rr) continue;
      // object-cover crop, same as the <img>
      const s = Math.max(c / img.naturalWidth, rr / img.naturalHeight);
      const sw = c / s, sh = rr / s;
      o.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, c, rr);
      const px = o.getImageData(0, 0, c, rr).data;
      const lum = new Float32Array(c * rr), col: string[] = new Array(c * rr);
      for (let k = 0; k < c * rr; k++) {
        const R = px[k * 4], G = px[k * 4 + 1], B = px[k * 4 + 2];
        lum[k] = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
        // lift so dark metal still reads as coloured glyphs
        const m = Math.max(R, G, B, 1), lift = Math.min(2.2, 235 / m);
        col[k] = `rgb(${Math.round(R * lift)},${Math.round(G * lift)},${Math.round(B * lift)})`;
      }
      mosaics.push({ img, x: r.left + sx, y: r.top + sy, w: r.width, h: r.height, c, r: rr, lum, col });
    }
    plates = [...document.querySelectorAll<HTMLElement>(".a-frame")].map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + sx, y: r.top + sy, w: r.width, h: r.height };
    });
    fullAir = [...document.querySelectorAll<HTMLElement>("[data-air='full']")];
    probes = [...document.querySelectorAll<HTMLElement>(".a-frame,.a-btn,.dm,[data-reveal],p,h2,h3")]
      .slice(0, 80)
      .map((el) => {
        const b = el.getBoundingClientRect();
        return { el, x: b.left + sx, y: b.top + sy, h: b.height };
      });
    maskDirty = true;
  }
  /** Layout moved since we read it (images, fonts, late styles)? Re-read. */
  let probes: { el: HTMLElement; x: number; y: number; h: number }[] = [];
  let probedAt = 0;
  function checkDrift(t: number) {
    if (t - probedAt < 0.4) return;
    probedAt = t;
    const sx = window.scrollX, sy = window.scrollY;
    for (const p of probes) {
      const b = p.el.getBoundingClientRect();
      if (Math.abs(b.top + sy - p.y) > 1 || Math.abs(b.left + sx - p.x) > 1 || Math.abs(b.height - p.h) > 1) {
        collect();
        return;
      }
    }
  }

  /* ---- network ---- */
  const nodes: Node[] = [], pulses: Pulse[] = [], rings: Ring[] = [];
  function initNodes() {
    nodes.length = 0;
    pulses.length = 0;
    const n = Math.round(Math.min(40, Math.max(10, (W * H) / 42000)));
    for (let k = 0; k < n; k++)
      nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: 5 + Math.random() * 8, vy: Math.random() * 3 - 0.5, f: -9, nb: [] });
  }
  function link() {
    for (const a of nodes) a.nb = [];
    for (const a of nodes) {
      let b1: Node | null = null, b2: Node | null = null, d1 = 67600, d2 = 67600;
      for (const b of nodes) {
        if (b === a) continue;
        const d = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
        if (d < d1) { b2 = b1; d2 = d1; b1 = b; d1 = d; } else if (d < d2) { b2 = b; d2 = d; }
      }
      for (const b of [b1, b2]) {
        if (!b) continue;
        if (!a.nb.includes(b)) a.nb.push(b);
        if (!b.nb.includes(a)) b.nb.push(a);
      }
    }
  }
  function fire(n: Node | undefined, e: number, t: number) {
    if (!n || t - n.f < 0.9) return;
    n.f = t;
    for (const m of n.nb)
      if (pulses.length < 260) pulses.push({ a: n, b: m, t0: t, dur: Math.hypot(m.x - n.x, m.y - n.y) / 300, e });
  }

  /* ---- pointer (viewport coordinates) ---- */
  const M = { x: -1e4, y: -1e4, vx: 0, vy: 0, last: 0, in: false, moved: 0 };
  const trail: TPoint[] = [];
  const onMove = (e: PointerEvent) => {
    const x = e.clientX, y = e.clientY;
    const now = performance.now() / 1000, dt = Math.max(0.008, now - M.last);
    if (M.in) {
      M.vx = M.vx * 0.6 + ((x - M.x) / dt) * 0.4;
      M.vy = M.vy * 0.6 + ((y - M.y) / dt) * 0.4;
    }
    if (!M.in || (x - M.x) ** 2 + (y - M.y) ** 2 > 36) M.moved = now;
    M.x = x; M.y = y; M.last = now; M.in = true;
    const l = trail[trail.length - 1];
    if (!l || (l.x - M.x) ** 2 + (l.y - M.y) ** 2 > 64) {
      trail.push({ x: M.x, y: M.y, vx: M.vx, vy: M.vy, t: now });
      if (trail.length > 24) trail.shift();
    }
  };
  const onLeave = () => { M.in = false; M.x = M.y = -1e4; };
  const onDown = (e: PointerEvent) => {
    rings.push({ x: e.clientX, y: e.clientY, t0: performance.now() / 1000 });
    if (rings.length > 5) rings.shift();
  };

  /* ---- layout ---- */
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cols = Math.ceil(W / CW);
    rows = Math.ceil(H / LH);
    const N = cols * rows;
    gl = new Uint8Array(N); al = new Float32Array(N); hu = new Uint8Array(N);
    heat = new Float32Array(N); mask = new Float32Array(N); dens = new Float32Array(N);
    buildAtlas();
    initNodes();
    linkedAt = -1;
    collect();
  }

  let maskDirty = true, maskAt = -1, maskY = -1, airK = 1;
  function cut(x: number, y: number, w: number, h: number, inner: number, feather: number) {
    const c0 = Math.floor(x / CW), c1 = Math.ceil((x + w) / CW);
    const r0 = Math.floor(y / LH), r1 = Math.ceil((y + h) / LH);
    if (r1 < -1 || r0 > rows + 1 || c1 < -1 || c0 > cols + 1) return;
    for (let j = Math.max(0, r0 - 1); j <= Math.min(rows - 1, r1); j++)
      for (let i = Math.max(0, c0 - 1); i <= Math.min(cols - 1, c1); i++) {
        const k = j * cols + i;
        const inside = j >= r0 && j < r1 && i >= c0 && i < c1;
        mask[k] = Math.min(mask[k], inside ? inner : feather);
      }
  }
  function buildMask(now: number) {
    const sy = window.scrollY;
    if (!maskDirty && sy === maskY && now - maskAt < 0.25) return;
    maskDirty = false; maskAt = now; maskY = sy;
    const sx = window.scrollX;
    mask.fill(1);
    for (const s of solids) cut(s.x - sx - CW, s.y - sy - LH * 0.5, s.w + CW * 2, s.h + LH, 0, 0.35);
    for (const c of cutouts) {
      const L = c.x - sx, T = c.y - sy;
      const i0 = Math.max(0, Math.floor(L / CW) - 1), i1 = Math.min(cols, Math.ceil((L + c.w) / CW) + 1);
      const j0 = Math.max(0, Math.floor(T / LH) - 1), j1 = Math.min(rows, Math.ceil((T + c.h) / LH) + 1);
      for (let j = j0; j < j1; j++)
        for (let i = i0; i < i1; i++) {
          // densest alpha across the cell plus a half-cell halo
          let al = 0;
          for (const fx of [-0.5, 0, 0.5, 1, 1.5]) for (const fy of [-0.25, 0, 0.5, 1, 1.25]) {
            const ax = Math.floor((i * CW + fx * CW - L) / 4), ay = Math.floor((j * LH + fy * LH - T) / 4);
            if (ax >= 0 && ay >= 0 && ax < c.aw && ay < c.ah) al = Math.max(al, c.a[ay * c.aw + ax]);
          }
          if (al > 24) { const k = j * cols + i; mask[k] = 0; }
        }
    }
    for (const p of plates) {
      // plate face holds less air; the shadow band below-right holds none
      cut(p.x - sx + CW, p.y - sy + LH, p.w - CW * 2, p.h - LH * 2, 0.3, 0.3);
      cut(p.x - sx + p.w, p.y - sy + LH, CW * SH_MAX, p.h + LH * 2, 0, 0);
      cut(p.x - sx + CW, p.y - sy + p.h, p.w + CW * SH_MAX, LH * 2, 0, 0);
    }
    for (const L of lines) {
      const ox = L.fixed ? 0 : sx, oy = L.fixed ? 0 : sy;
      cut(L.x - ox - 6, L.y - oy, L.w + 12, L.h, 0.04, 0.45);
    }
    for (const a of arts) {
      const r = a.el.getBoundingClientRect();
      cut(r.left, r.top, r.width, r.height, 0.1, 0.5);
    }
    // full air only where the hero is on screen
    let vis = 0;
    for (const el of fullAir) {
      const r = el.getBoundingClientRect();
      vis = Math.max(vis, Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0)) / H);
    }
    airK = 0.5 + 0.5 * Math.min(1, vis * 1.4);
  }
  function put(i: number, j: number, g: number, a: number, c: number) {
    if (i < 0 || j < 0 || i >= cols || j >= rows) return;
    const k = j * cols + i, m = mask[k];
    if (m <= 0) return;
    a *= m;
    if (gl[k] !== NONE && al[k] >= a) return;
    gl[k] = g; al[k] = a; hu[k] = c;
  }
  function line(x0: number, y0: number, x1: number, y1: number, a: number) {
    const deg = ((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 360) % 180;
    const g = GI[deg < 22.5 || deg >= 157.5 ? "-" : deg < 67.5 ? "\\" : deg < 112.5 ? "|" : "/"];
    let i = Math.floor(x0 / CW), j = Math.floor(y0 / LH);
    const i1 = Math.floor(x1 / CW), j1 = Math.floor(y1 / LH);
    const di = Math.abs(i1 - i), dj = -Math.abs(j1 - j), si = i < i1 ? 1 : -1, sj = j < j1 ? 1 : -1;
    let err = di + dj;
    for (let n = 0; n < 500; n++) {
      put(i, j, g, a, 0);
      if (i === i1 && j === j1) break;
      const e2 = 2 * err;
      if (e2 >= dj) { err += dj; i += si; }
      if (e2 <= di) { err += di; j += sj; }
    }
  }

  /* ---- the air ---- */
  let nextSpark = 1.5, linkedAt = -1;
  const T0 = performance.now() / 1000;
  function step(t: number, dt: number, live: boolean) {
    const now = t + T0;
    buildMask(now);
    const front = live ? t * 900 : 1e9;
    const scroll = window.scrollY;
    if (live && now - M.last > 0.05) { const k = Math.pow(0.85, dt * 60); M.vx *= k; M.vy *= k; }
    const dwell = M.in ? Math.max(0, now - M.moved - 0.15) : 0;
    const Rh = 26 + 150 * Math.min(dwell / 2.5, 1);
    while (trail.length && now - trail[0].t > 1.6) trail.shift();

    for (let j = 0; j < rows; j++) {
      const y = j * LH + LH / 2;
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i, m = mask[k];
        let h = heat[k] - dt * 0.35;
        const x = i * CW + CW / 2;
        if (M.in) {
          const dxm = x - M.x, dym = y - M.y;
          if (dxm * dxm + dym * dym < Rh * Rh * (0.55 + 0.6 * hs(i, j))) h += dt * 2.2;
        }
        heat[k] = h = h < 0 ? 0 : h > 1 ? 1 : h;

        let ox = 0, oy = 0, en = 0;
        for (const P of trail) {
          const age = now - P.t;
          if (age > 1.6) continue;
          const dx = x - P.x, dy = y - P.y, r2 = dx * dx + dy * dy;
          if (r2 > 48400) continue;
          const q = 1 + r2 / 2500, f = (1 - age / 1.6) / (q * q);
          ox -= P.vx * f * 0.05; oy -= P.vy * f * 0.05;
          const cr = P.vx * dy - P.vy * dx > 0 ? 0.9 : -0.9;
          ox -= dy * f * cr; oy += dx * f * cr;
          en += f * Math.min(1, (Math.abs(P.vx) + Math.abs(P.vy)) / 900);
        }
        let rb = 0;
        for (const R of rings) {
          const age = t - (R.t0 - T0);
          if (age > 1.8) continue;
          const b = 1 - Math.abs(Math.hypot(x - R.x, y - R.y) - age * 520) / 34;
          if (b > 0) rb = Math.max(rb, Math.min(1, b * 1.4) * (1 - age / 1.8));
        }
        // the air is anchored to the page, so it scrolls with the content
        const sx = x + ox, sy = y + oy + scroll;
        const wx = sn(sx * 0.0016 + 3.1, sy * 0.0022 - t * 0.05) * 140;
        const wy = sn(sx * 0.0016 - 7.7, sy * 0.0022 + t * 0.04) * 70;
        const px = sx + wx - t * 38, py = sy + wy - t * 9;
        const v = (sn(px * 0.0042, py * 0.0075) * 0.65 + sn(px * 0.011, py * 0.019) * 0.35) * 0.5 + 0.5;
        let d = (v - 0.41) / 0.36;
        d = d < 0 ? 0 : d > 1 ? 1 : d;
        d *= airK;
        const edge = x - front + sn(y * 0.01, 1.7) * 90;
        if (edge > 0) d *= Math.max(0, 1 - edge / 120);
        dens[k] = d;
        if (m <= 0) { gl[k] = NONE; continue; }
        const lit = Math.min(1, en * 0.9 + rb);

        let g = NONE, a = 0, c = 0;
        if ((h > 0.22 + 0.25 * hs(i, j) && (d > 0.02 || h > 0.6)) || rb > 0.3) {
          g = GI[CODE[(Math.floor(hs(i, j) * CODE.length) + Math.floor(t * 0.8 + hs(j, i) * 10)) % CODE.length]];
          const hh = Math.max(h, rb);
          a = 0.4 + 0.55 * hh;
          c = hh > 0.85 ? 2 : 0;
        } else if (d > 0.02 || lit > 0.08) {
          const dd = Math.min(1, d + lit * 0.6);
          g = GI[RAMP[1 + Math.min(RAMP.length - 2, Math.floor(dd * (RAMP.length - 1)))]];
          a = 0.08 + 0.44 * dd + lit * 0.3;
        } else if (i % 4 === 0 && (j + Math.floor(scroll / LH)) % 2 === 0) {
          g = GI["."];
          a = 0.07;
        }
        gl[k] = g; al[k] = a * m; hu[k] = c;
      }
    }

    for (const n of nodes) {
      if (live) { n.x += n.vx * dt; n.y += n.vy * dt; }
      if (n.x > W + 30) { n.x = -30; n.y = Math.random() * H; }
      if (n.y > H + 30) n.y = -30;
      if (n.y < -30) n.y = H + 30;
    }
    if (!live || t - linkedAt > 0.5) { link(); linkedAt = t; }
    if (live) {
      if (M.in) for (const n of nodes) if ((n.x - M.x) ** 2 + (n.y - M.y) ** 2 < 2500) fire(n, 1, t);
      for (const R of rings) {
        const age = t - (R.t0 - T0);
        if (age < 1.8) for (const n of nodes) if (Math.abs(Math.hypot(n.x - R.x, n.y - R.y) - age * 520) < 24) fire(n, 0.9, t);
      }
      if (t > nextSpark) {
        nextSpark = t + 0.9 + Math.random() * 1.2;
        fire(nodes[(Math.random() * nodes.length) | 0], 0.6, t);
      }
    }
    const seen = new Set<Node>();
    for (const a of nodes) {
      if (a.x > front) continue;
      for (const b of a.nb) if (b.x <= front && !seen.has(b)) line(a.x, a.y, b.x, b.y, 0.22 * airK);
      seen.add(a);
    }
    for (let p = pulses.length - 1; p >= 0; p--) {
      const P = pulses[p], u = (t - P.t0) / P.dur;
      if (u >= 1) {
        pulses.splice(p, 1);
        if (P.e > 0.3 && Math.random() < 0.8) fire(P.b, P.e * 0.78, t);
        continue;
      }
      const L = Math.max(1, P.dur * 300);
      for (const [back, ch, a] of [[0, "*", 1], [12, "+", 0.7], [24, ".", 0.45]] as const) {
        const uu = u - back / L;
        if (uu < 0) continue;
        put(Math.floor((P.a.x + (P.b.x - P.a.x) * uu) / CW), Math.floor((P.a.y + (P.b.y - P.a.y) * uu) / LH), GI[ch], a, 1);
      }
    }
    for (const n of nodes) {
      if (n.x > front) continue;
      const fa = t - n.f, i = Math.floor(n.x / CW), j = Math.floor(n.y / LH);
      if (fa < 0.18) put(i, j, GI["@"], 1, 2);
      else if (fa < 0.8) put(i, j, GI.O, 1 - ((fa - 0.18) / 0.62) * 0.5, 1);
      else put(i, j, GI.o, 0.7 * airK, 0);
    }
  }

  function drawAir() {
    if (!ctx || !atlas) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i, g = gl[k];
        if (g === NONE || al[k] < 0.02) continue;
        ctx.globalAlpha = (al[k] > 1 ? 1 : al[k]) * AIR_DIM;
        ctx.drawImage(atlas, g * aw, hu[k] * ah, aw, ah, i * CW, j * LH, CW, LH);
      }
    ctx.globalAlpha = 1;
  }

  /** Cursor energy at a viewport point: 0..1 (plus shockwave rings). */
  function energy(x: number, y: number, t: number, radius: number) {
    let f = 0, k = 0;
    if (M.in) {
      const r2 = (x - M.x) ** 2 + (y - M.y) ** 2;
      if (r2 < radius * radius) f = 1 - Math.sqrt(r2) / radius;
    }
    for (const G of rings) {
      const age = t - (G.t0 - T0);
      if (age > 1.8) continue;
      const b = 1 - Math.abs(Math.hypot(x - G.x, y - G.y) - age * 520) / 40;
      if (b > 0) k = Math.max(k, b * (1 - age / 1.8));
    }
    return Math.max(f * f, k);
  }
  const densAt = (x: number, y: number) => {
    const i = Math.floor(x / CW), j = Math.floor(y / LH);
    return i < 0 || j < 0 || i >= cols || j >= rows ? 0 : dens[j * cols + i];
  };

  /** DOM text sits on its font's ascent inside the Range box. */
  const ascCache = new Map<string, number>();
  function ascentOf(font: string): number {
    let a = ascCache.get(font);
    if (a === undefined && ctx) {
      const m = ctx.measureText("H");
      a = m.fontBoundingBoxAscent || m.actualBoundingBoxAscent * 1.3;
      ascCache.set(font, a);
    }
    return a ?? 0;
  }

  /* ---- every character of text ---- */
  function drawText(t: number) {
    if (!ctx) return;
    const sx = window.scrollX, sy = window.scrollY;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    let font = "", style = "", asc = 0;
    for (const C of chars) {
      const x = C.fixed ? C.x : C.x - sx, y = C.fixed ? C.y : C.y - sy;
      if (y + C.h < 0 || y > H || x > W || x + C.w < 0) continue;
      if (C.seen < 0) { C.seen = t; C.lock = t + 0.12 + Math.random() * 0.5 + Math.min(0.5, x * 0.0003); }
      const e = energy(x + C.w / 2, y + C.h / 2, t, 90);
      const oy = e > 0 ? Math.sin(x * 0.08 - t * 9) * 1.5 * e : 0;
      const d = densAt(x, y);
      let ch = C.ch, fill = tints(C.color)[Math.min(3, Math.floor(d * 4))], a = 1;
      if (t < C.lock) {
        ch = CODE[Math.floor(t * 22 + x * 0.7 + y * 0.3) % CODE.length];
        fill = ICE; a = 0.55;
      } else if (e > 0.1) {
        if (hs(x | 0, (y | 0) + Math.floor(t * 6)) < e * 0.3) ch = HEX[Math.floor(t * 10 + x + y) % HEX.length];
        if (e > 0.55) fill = WHITE;
      } else if (C.edge && C.ch === "-" && d > 0.55 && hs(x | 0, (y | 0) + Math.floor(t * 2)) < 0.25) {
        ch = d > 0.8 ? "~" : "=";   // frame edges ripple with the air
      }
      if (C.font !== font) { ctx.font = C.font; font = C.font; asc = ascentOf(font); }
      if (fill !== style) { ctx.fillStyle = fill; style = fill; }
      ctx.globalAlpha = a;
      ctx.fillText(ch, x, y + asc + oy);
    }
    ctx.globalAlpha = 1;
  }

  /* ---- headlines, carved from finer characters ---- */
  function drawArt(t: number) {
    if (!ctx || !arts.length) return;
    const sy = window.scrollY;
    ctx.font = DFONT;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    let style = "";
    for (const A of arts) {
      const top = A.dy0 - sy;
      const left = A.el.getBoundingClientRect().left;
      const S = A.shade;
      if (top > H || top + S.rows * DLH < 0) continue;
      if (A.seen < 0) A.seen = t;
      const age = t - A.seen;
      for (let r = 0; r < S.rows; r++) {
        const y = top + r * DLH + DLH / 2;
        if (y < -DLH || y > H + DLH) continue;
        for (let c = 0; c < S.cols; c++) {
          const k = r * S.cols + c, v = S.v[k];
          if (v < 0.08) continue;
          const x = left + c * DCW;
          // decode sweeps in left to right on first sight
          const lock = 0.2 + c * 0.004 + hs(c, r) * 0.35;
          const e = energy(x, y, t, 140);
          const L = S.light[k];
          let ch = SRAMP[Math.min(9, Math.max(1, Math.round(v * 9)))];
          let fill = A.color, a = 0.35 + 0.65 * v;
          if (age < lock) {
            if (age < lock - 0.5) continue;
            ch = CODE[Math.floor(t * 22 + c * 7 + r * 3) % CODE.length]; fill = ICE; a *= 0.6;
          } else {
            if (L > 0.2) { fill = WHITE; a = Math.min(1, a + 0.15); }
            else if (L < -0.2) a *= 0.55;
            if (e > 0.12) {
              if (v > 0.6 && hs(c, r + Math.floor(t * 6)) < e * 0.35) ch = HEX[Math.floor(t * 10 + c * 3 + r * 7) % HEX.length];
              fill = e > 0.5 ? WHITE : ICE;
            }
          }
          const oy = e > 0 ? Math.sin(c * 0.3 - t * 9) * 1.6 * e : 0;
          if (fill !== style) { ctx.fillStyle = fill; style = fill; }
          ctx.globalAlpha = a;
          ctx.fillText(ch, x, y + oy);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---- depth: frames cast a character shadow away from the cursor ---- */
  function drawPlates() {
    if (!ctx || !plates.length) return;
    const sx = window.scrollX, sy = window.scrollY;
    ctx.font = SH_FONT;
    ctx.textBaseline = "top";
    ctx.fillStyle = SH_COLOR;
    for (const p of plates) {
      const L = p.x - sx, T = p.y - sy, R = L + p.w, B = T + p.h;
      if (B + LH * 2 < 0 || T > H) continue;
      const cx = (L + R) / 2, cy = (T + B) / 2;
      // light sits at the cursor (or high-left when idle): shadow falls away from it
      const lx = M.in ? M.x : cx - 400, ly = M.in ? M.y : cy - 500;
      const ox = Math.max(1, Math.min(SH_MAX, Math.round(1.5 + (cx - lx) / 450)));
      const oy = Math.max(1, Math.min(2, Math.round(0.8 + (cy - ly) / 600)));
      const iL = Math.floor(L / CW), iR = Math.ceil(R / CW), jT = Math.floor(T / LH), jB = Math.ceil(B / LH);
      for (let j = jT + oy; j < jB + oy; j++)
        for (let i = iL + ox; i < iR + ox; i++) {
          const d = Math.max(i - iR + 1, j - jB + 1);
          if (d < 1) continue;
          const g = SH_RAMP[Math.min(SH_RAMP.length - 1, d - 1)];
          ctx.globalAlpha = g.a;
          ctx.fillText(g.c, i * CW, j * LH + 2);
        }
    }
    ctx.globalAlpha = 1;
  }

  function drawMosaics(t: number) {
    if (!ctx || !mosaics.length) return;
    const sx = window.scrollX, sy = window.scrollY;
    for (const m of mosaics) {
      const L = m.x - sx, T = m.y - sy;
      if (T + m.h < 0 || T > H) continue;
      const near = M.in && M.y > T - MR && M.y < T + m.h + MR;
      if (near) {
        // the real photo, solid at the centre and dissolving outward
        const D = MR * 2;
        if (!winCv) winCv = document.createElement("canvas");
        winCv.width = Math.ceil(D * dpr); winCv.height = Math.ceil(D * dpr);
        const w = winCv.getContext("2d");
        if (w) {
          w.setTransform(dpr, 0, 0, dpr, 0, 0);
          const s = Math.max(m.w / m.img.naturalWidth, m.h / m.img.naturalHeight);
          const sw = m.w / s, sh = m.h / s;
          w.drawImage(m.img, (m.img.naturalWidth - sw) / 2, (m.img.naturalHeight - sh) / 2, sw, sh, L - (M.x - MR), T - (M.y - MR), m.w, m.h);
          w.globalCompositeOperation = "destination-in";
          const gr = w.createRadialGradient(MR, MR, 0, MR, MR, MR);
          gr.addColorStop(0, "rgba(0,0,0,1)");
          gr.addColorStop(0.35, "rgba(0,0,0,0.95)");
          gr.addColorStop(0.7, "rgba(0,0,0,0.45)");
          gr.addColorStop(1, "rgba(0,0,0,0)");
          w.fillStyle = gr;
          w.fillRect(0, 0, D, D);
          w.globalCompositeOperation = "source-over";
          ctx.save();
          ctx.beginPath();
          ctx.rect(L, T, m.w, m.h);
          ctx.clip();
          ctx.drawImage(winCv, M.x - MR, M.y - MR, D, D);
          ctx.restore();
        }
      }
      ctx.font = MFONT;
      ctx.textBaseline = "top";
      const j0 = Math.max(0, Math.floor(-T / MH)), j1 = Math.min(m.r, Math.ceil((H - T) / MH));
      const tq = Math.floor(t * 3);
      for (let j = j0; j < j1; j++)
        for (let i = 0; i < m.c; i++) {
          const k = j * m.c + i, x = L + i * MW, y = T + j * MH;
          let a = 1;
          if (near) {
            const d = Math.hypot(x + MW / 2 - M.x, y + MH / 2 - M.y);
            // glyphs thin out toward the centre as the photo takes over
            const f = (d - MR * 0.3) / (MR * 0.8);
            if (f <= 0) continue;
            if (f < 1) a = f * f;
          }
          let v = m.lum[k];
          // slow shimmer: a few cells breathe a step up or down the ramp
          const n = hs(i + tq * 7, j);
          if (n < 0.04) v += 0.12; else if (n > 0.97) v -= 0.12;
          const g = MRAMP[Math.max(0, Math.min(MRAMP.length - 1, Math.floor(Math.sqrt(Math.max(0, v)) * 1.25 * MRAMP.length)))];
          if (g === " ") continue;
          ctx.globalAlpha = a * (0.45 + 0.55 * Math.min(1, v * 1.6));
          ctx.fillStyle = m.col[k];
          ctx.fillText(g, x, y);
        }
      ctx.globalAlpha = 1;
    }
  }

  /* ---- loop control ---- */
  let raf = 0, running = false, last = T0;
  function frame() {
    const now = performance.now() / 1000, dt = Math.min(0.05, now - last);
    last = now;
    const t = now - T0;
    checkDrift(t);
    step(t, dt, true);
    drawAir();
    drawPlates();
    drawMosaics(t);
    drawArt(t);
    drawText(t);
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (running) {
      cancelAnimationFrame(raf);
      running = false;
      window.__asciiLoops = Math.max(0, (window.__asciiLoops ?? 0) - 1);
    }
  }
  function still() {
    stop();
    maskDirty = true;
    step(14, 0, false);
    drawAir();
    drawPlates();
    drawMosaics(0);
  }
  function start() {
    root.classList.toggle("live", !RM.matches);
    if (RM.matches) { requestAnimationFrame(() => { collect(); still(); }); return; }
    if (running || document.hidden) return;
    running = true;
    window.__asciiLoops = (window.__asciiLoops ?? 0) + 1;
    last = performance.now() / 1000;
    // text turns transparent with .live — re-read positions once styles apply
    requestAnimationFrame(() => collect());
    raf = requestAnimationFrame(frame);
  }

  let rz = 0;
  const relayout = () => {
    clearTimeout(rz);
    rz = window.setTimeout(() => { collect(); if (RM.matches) still(); }, 150);
  };
  const onResize = () => {
    clearTimeout(rz);
    rz = window.setTimeout(() => { resize(); if (RM.matches) still(); }, 150);
  };
  const onScroll = () => { if (RM.matches) still(); };
  const onVis = () => (document.hidden ? stop() : start());
  const ro = new ResizeObserver(relayout);

  resize();
  ro.observe(document.body);
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  root.addEventListener("pointerleave", onLeave);
  window.addEventListener("blur", onLeave);
  document.addEventListener("visibilitychange", onVis);
  RM.addEventListener("change", start);
  document.fonts?.ready.then(() => { buildAtlas(); collect(); if (RM.matches) still(); });
  start();

  return () => {
    stop();
    clearTimeout(rz);
    ro.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("blur", onLeave);
    document.removeEventListener("visibilitychange", onVis);
    RM.removeEventListener("change", start);
    root.classList.remove("live");
  };
}
