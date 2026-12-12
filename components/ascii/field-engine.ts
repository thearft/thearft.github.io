/**
 * The live ASCII air for the home hero — ported from the approved mockup.
 *
 * Cold air drifts across the hero as characters; the cursor drags a wake
 * through it, freezes it into code where it rests, and fires a small neural
 * network living in the air. A click sends a shockwave. The dot-matrix
 * headline (marked [data-dm-live]) is redrawn here so it can decode in and
 * light up under the cursor while keeping its shape.
 *
 * Coordinates are relative to `host`. Returns a cleanup that stops every
 * loop, observer and listener.
 */
import { hash2 as hs, simplex2 as sn } from "@/lib/ascii/noise";

const FS = 40 / 3;
const CW = 8;
const LH = 16;
const BG = "#0D1114";
const RAMP = " .'`-:;~=+*";
const CODE = "01{}[]()<>/;=+*#$&_|%01";
const CODE2 = "08BDE6F9AC5080DB";
const GL = Array.from(new Set((RAMP.slice(1) + CODE + "o@O-|/\\*+.").split(""))).join("");
const GI: Record<string, number> = {};
[...GL].forEach((c, i) => (GI[c] = i));
const HUES = ["#A9D8E6", "#C98A4B", "#F4F1EC"];
const NONE = 255;
const TCW = 5;
const TLH = 9;
const TFONT = '600 8.333px "IBM Plex Mono", ui-monospace, Menlo, monospace';
const ICE = "#A9D8E6";
const WHITE = "#F4F1EC";

type Node = { x: number; y: number; vx: number; vy: number; f: number; nb: Node[] };
type Pulse = { a: Node; b: Node; t0: number; dur: number; e: number };
type Ring = { x: number; y: number; t0: number };
type TPoint = { x: number; y: number; vx: number; vy: number; t: number };
type TCell = { b: number; r: number; c: number; on: boolean; lock: number; oy: number; sw: number };
type TBlock = { el: HTMLElement; color: string };

declare global {
  interface Window {
    __asciiLoops?: number;
  }
}

export function runField(cv: HTMLCanvasElement, host: HTMLElement): () => void {
  const ctx = cv.getContext("2d", { alpha: false });
  if (!ctx) return () => {};
  const RM = matchMedia("(prefers-reduced-motion: reduce)");

  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0;
  let gl = new Uint8Array(0), al = new Float32Array(0), hu = new Uint8Array(0);
  let heat = new Float32Array(0), mask = new Float32Array(0);
  let atlas: HTMLCanvasElement | null = null, aw = 0, ah = 0;
  let hostRect = host.getBoundingClientRect();
  const solids = () => [...host.querySelectorAll<HTMLElement>("[data-solid],[data-clear]")];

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
      const near = nodes
        .filter((b) => b !== a)
        .map((b) => [b, (b.x - a.x) ** 2 + (b.y - a.y) ** 2] as const)
        .filter((e) => e[1] < 260 * 260)
        .sort((p, q) => p[1] - q[1])
        .slice(0, 2);
      for (const [b] of near) {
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

  /* ---- pointer (host coordinates) ---- */
  const M = { x: -1e4, y: -1e4, vx: 0, vy: 0, last: 0, in: false, moved: 0 };
  const trail: TPoint[] = [];
  const onMove = (e: PointerEvent) => {
    const x = e.clientX - hostRect.left, y = e.clientY - hostRect.top;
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
    rings.push({ x: e.clientX - hostRect.left, y: e.clientY - hostRect.top, t0: performance.now() / 1000 });
    if (rings.length > 5) rings.shift();
  };

  /* ---- layout ---- */
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    hostRect = host.getBoundingClientRect();
    W = Math.max(1, Math.round(hostRect.width));
    H = Math.max(1, Math.round(hostRect.height));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cols = Math.ceil(W / CW);
    rows = Math.ceil(H / LH);
    const N = cols * rows;
    gl = new Uint8Array(N); al = new Float32Array(N); hu = new Uint8Array(N);
    heat = new Float32Array(N); mask = new Float32Array(N);
    buildAtlas();
    initNodes();
    solidEls = solids();
    readText();
    maskDirty = true;
    linkedAt = -1;
  }
  let solidEls: HTMLElement[] = [], maskAt = -1, maskDirty = true;
  let textRects: DOMRect[] = [];
  function buildMask(now: number) {
    if (!maskDirty && now - maskAt < 0.2) return;
    maskDirty = false;
    maskAt = now;
    hostRect = host.getBoundingClientRect();
    textRects = TB.map((b) => b.el.getBoundingClientRect());
    mask.fill(1);
    for (const el of solidEls) {
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      const L = r.left - hostRect.left, T = r.top - hostRect.top;
      const c0 = Math.floor(L / CW) - 1, c1 = Math.ceil((L + r.width) / CW) + 1;
      const r0 = Math.floor(T / LH) - 1, r1 = Math.ceil((T + r.height) / LH) + 1;
      for (let j = Math.max(0, r0 - 1); j <= Math.min(rows - 1, r1); j++)
        for (let i = Math.max(0, c0 - 1); i <= Math.min(cols - 1, c1); i++) {
          const k = j * cols + i;
          mask[k] = j >= r0 && j < r1 && i >= c0 && i < c1 ? 0 : Math.min(mask[k], 0.35);
        }
    }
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

  /* ---- simulation ---- */
  let nextSpark = 1.5;
  const T0 = performance.now() / 1000;
  let linkedAt = -1;
  function step(t: number, dt: number, live: boolean) {
    const now = t + T0;
    buildMask(now);
    const front = live ? t * 900 : 1e9;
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
        if (m <= 0) { gl[k] = NONE; continue; }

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

        const sx = x + ox, sy = y + oy;
        const wx = sn(sx * 0.0016 + 3.1, sy * 0.0022 - t * 0.05) * 140;
        const wy = sn(sx * 0.0016 - 7.7, sy * 0.0022 + t * 0.04) * 70;
        const px = sx + wx - t * 38, py = sy + wy - t * 9;
        const v = (sn(px * 0.0042, py * 0.0075) * 0.65 + sn(px * 0.011, py * 0.019) * 0.35) * 0.5 + 0.5;
        let d = (v - 0.41) / 0.36;
        d = d < 0 ? 0 : d > 1 ? 1 : d;
        const edge = x - front + sn(y * 0.01, 1.7) * 90;
        if (edge > 0) d *= Math.max(0, 1 - edge / 120);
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
        } else if (i % 4 === 0 && j % 2 === 0) {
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
      for (const b of a.nb) if (b.x <= front && !seen.has(b)) line(a.x, a.y, b.x, b.y, 0.22);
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
      else put(i, j, GI.o, 0.7, 0);
    }
  }

  function draw() {
    if (!ctx || !atlas) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i, g = gl[k];
        if (g === NONE || al[k] < 0.02) continue;
        ctx.globalAlpha = al[k] > 1 ? 1 : al[k];
        ctx.drawImage(atlas, g * aw, hu[k] * ah, aw, ah, i * CW, j * LH, CW, LH);
      }
    ctx.globalAlpha = 1;
  }

  /* ---- the headline, redrawn with effects ---- */
  let TB: TBlock[] = [], cells: TCell[] = [], textKey = "", decoded = false;
  function readText() {
    const art = host.querySelector<HTMLElement>("[data-dm-live]");
    if (!art) { TB = []; cells = []; return; }
    const pres = [...art.querySelectorAll<HTMLElement>("pre")].filter((p) => p.getClientRects().length > 0);
    const key = pres.map((p) => `${p.parentElement?.dataset.v}:${p.textContent}`).join("|");
    if (key === textKey) return;
    const replay = !textKey && !decoded;
    textKey = key;
    TB = pres.map((el) => ({ el, color: getComputedStyle(el).color }));
    maskDirty = true;
    cells = [];
    pres.forEach((el, b) => {
      const lines = (el.textContent ?? "").split("\n");
      const on = (r: number, c: number) => lines[r]?.[c] === "#";
      lines.forEach((ln, r) => {
        const w = Math.max(ln.length, (lines[r - 1] ?? "").length, (lines[r + 1] ?? "").length) + 1;
        for (let c = 0; c < w; c++) {
          if (on(r, c)) {
            cells.push({ b, r, c, on: true, lock: replay ? 0.35 + c * 0.005 + b * 0.18 + Math.random() * 0.45 : 0, oy: 0, sw: 0 });
          } else if (on(r - 1, c) || on(r + 1, c) || on(r, c - 1) || on(r, c + 1)) {
            cells.push({ b, r, c, on: false, lock: 0, oy: 0, sw: 0 });
          }
        }
      });
    });
  }
  function drawText(t: number, dt: number) {
    if (!ctx || !cells.length) return;
    ctx.font = TFONT;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    const rects = textRects;
    const ease = 1 - Math.exp(-dt * 12);
    let style = "";
    for (const C of cells) {
      const R = rects[C.b];
      if (!R) continue;
      const x = R.left - hostRect.left + C.c * TCW;
      const y = R.top - hostRect.top + C.r * TLH + TLH / 2;
      if (t < C.lock - 0.45) continue;
      let f = 0, k = 0;
      if (M.in) {
        const r2 = (x - M.x) ** 2 + (y - M.y) ** 2;
        if (r2 < 19600) f = 1 - Math.sqrt(r2) / 140;
      }
      for (const G of rings) {
        const age = t - (G.t0 - T0);
        if (age > 1.8) continue;
        const b = 1 - Math.abs(Math.hypot(x - G.x, y - G.y) - age * 520) / 40;
        if (b > 0) k = Math.max(k, b * (1 - age / 1.8));
      }
      const e = Math.max(f * f, k);
      C.oy += ((e > 0 ? Math.sin(C.c * 0.5 - t * 9) * 1.6 * e : 0) - C.oy) * ease;
      let ch = "#", fill = TB[C.b].color, a = 1;
      if (!C.on) {
        if (e < 0.15) continue;
        ch = "."; fill = ICE; a = e * 0.55;
      } else if (t < C.lock) {
        ch = CODE[Math.floor(t * 22 + C.c * 7 + C.r * 3) % CODE.length]; fill = ICE; a = 0.6;
      } else if (e > 0.12) {
        if (hs(C.c, C.r + Math.floor(t * 6)) < e * 0.4) ch = CODE2[Math.floor(t * 10 + C.c * 3 + C.r * 7) % CODE2.length];
        fill = e > 0.5 ? WHITE : ICE;
      } else if (C.sw > t) ch = CODE2[(C.c + C.r) % CODE2.length];
      else if (Math.random() < dt * 0.004) C.sw = t + 0.12;
      if (fill !== style) { ctx.fillStyle = fill; style = fill; }
      ctx.globalAlpha = a;
      ctx.fillText(ch, x, y + C.oy);
    }
    ctx.globalAlpha = 1;
    if (t > 2.5) decoded = true;
  }

  /* ---- loop control ---- */
  let raf = 0, running = false, visible = true, last = T0;
  function frame() {
    const now = performance.now() / 1000, dt = Math.min(0.05, now - last);
    last = now;
    step(now - T0, dt, true);
    draw();
    drawText(now - T0, dt);
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (running) { cancelAnimationFrame(raf); running = false; window.__asciiLoops = Math.max(0, (window.__asciiLoops ?? 0) - 1); }
  }
  function still() {
    stop();
    maskDirty = true;
    step(14, 0, false);
    draw();
  }
  function start() {
    host.classList.toggle("live", !RM.matches);
    if (RM.matches) { still(); return; }
    if (running || !visible || document.hidden) return;
    running = true;
    window.__asciiLoops = (window.__asciiLoops ?? 0) + 1;
    last = performance.now() / 1000;
    raf = requestAnimationFrame(frame);
  }

  let rz = 0;
  const onResize = () => {
    clearTimeout(rz);
    rz = window.setTimeout(() => { resize(); if (RM.matches) still(); }, 120);
  };
  const onScroll = () => { maskDirty = true; };
  const onVis = () => (document.hidden ? stop() : start());
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (RM.matches) return;
    if (visible) start(); else stop();
  });
  const ro = new ResizeObserver(onResize);

  resize();
  io.observe(host);
  ro.observe(host);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  window.addEventListener("blur", onLeave);
  document.addEventListener("visibilitychange", onVis);
  RM.addEventListener("change", start);
  document.fonts?.ready.then(() => { buildAtlas(); readText(); if (RM.matches) still(); });
  start();

  return () => {
    stop();
    clearTimeout(rz);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("blur", onLeave);
    document.removeEventListener("visibilitychange", onVis);
    RM.removeEventListener("change", start);
    host.classList.remove("live");
  };
}
