/**
 * Reads every flowing character's position from the real DOM text, so the
 * field can draw it on the canvas in exactly the same place. The DOM text
 * stays (transparent under html.live) for selection, search and readers.
 */

export type FlowChar = {
  ch: string;
  /** Document coordinates (scroll-independent). */
  x: number;
  y: number;
  w: number;
  h: number;
  font: string;
  color: string;
  /** Frame edges and rule fills drift with the air. */
  edge: boolean;
  /** Inside the sticky header: coordinates are viewport, not document. */
  fixed: boolean;
  /** First time on screen; decode runs from here. */
  seen: number;
  lock: number;
};

export type FlowLine = { x: number; y: number; w: number; h: number; fixed: boolean };

export type DmArt = {
  el: HTMLElement;
  rows: string[];
  color: string;
  cw: number;
  lh: number;
};

const SKIP = "[data-noflow],script,style,noscript,.sr-only,.dm-art,canvas,svg";

type Clip = { l: number; t: number; r: number; b: number } | null;

function clipFor(el: Element, cache: Map<Element, Clip>): Clip {
  if (cache.has(el)) return cache.get(el) ?? null;
  let clip: Clip = null;
  let n: Element | null = el;
  for (let i = 0; n && i < 4; i++, n = n.parentElement) {
    const o = getComputedStyle(n).overflowX;
    if (o === "hidden" || o === "clip") {
      const r = n.getBoundingClientRect();
      clip = { l: r.left, t: r.top, r: r.right, b: r.bottom };
      break;
    }
  }
  cache.set(el, clip);
  return clip;
}

export function collectChars(root: HTMLElement): { chars: FlowChar[]; lines: FlowLine[] } {
  const sx = window.scrollX;
  const sy = window.scrollY;
  const chars: FlowChar[] = [];
  const lines: FlowLine[] = [];
  const styleCache = new Map<Element, { font: string; color: string; upper: boolean; edge: boolean; fixed: boolean }>();
  const clipCache = new Map<Element, Clip>();
  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const parent = node.parentElement;
    if (!parent || !node.data.trim() || parent.closest(SKIP)) continue;
    let st = styleCache.get(parent);
    if (!st) {
      const cs = getComputedStyle(parent);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      st = {
        font: `${cs.fontStyle === "italic" ? "italic " : ""}${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
        color: cs.color,
        upper: cs.textTransform === "uppercase",
        edge: !!parent.closest(".a-edge,.fill,.edge"),
        fixed: !!parent.closest("header"),
      };
      styleCache.set(parent, st);
    }
    const clip = clipFor(parent, clipCache);
    const text = node.data;
    let line: FlowLine | null = null;
    for (let i = 0; i < text.length; i++) {
      const raw = text[i];
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (clip && (r.right <= clip.l + 0.5 || r.left >= clip.r - 0.5 || r.bottom <= clip.t || r.top >= clip.b)) continue;
      const x = r.left + (st.fixed ? 0 : sx);
      const y = r.top + (st.fixed ? 0 : sy);
      if (!line || Math.abs(line.y - y) > 2) {
        line = { x, y, w: r.width, h: r.height, fixed: st.fixed };
        lines.push(line);
      } else line.w = x + r.width - line.x;
      if (raw === " " || raw === " " || raw === "\n") continue;
      chars.push({
        ch: st.upper ? raw.toUpperCase() : raw,
        x,
        y,
        w: r.width,
        h: r.height,
        font: st.font,
        color: st.color,
        edge: st.edge,
        fixed: st.fixed,
        seen: -1,
        lock: 0,
      });
    }
  }
  range.detach?.();
  return { chars, lines };
}

/** Visible dot-matrix headline art (one variant per headline is displayed). */
export function collectArt(root: HTMLElement): DmArt[] {
  const out: DmArt[] = [];
  for (const pre of root.querySelectorAll<HTMLElement>(".dm-art pre")) {
    if (pre.getClientRects().length === 0) continue;
    const cs = getComputedStyle(pre);
    const lh = parseFloat(cs.lineHeight) || 9;
    const cw = (parseFloat(cs.fontSize) || 8.333) * 0.6;
    out.push({ el: pre, rows: (pre.textContent ?? "").split("\n"), color: cs.color, cw, lh });
  }
  return out;
}
