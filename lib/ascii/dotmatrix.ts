/**
 * Dot-matrix lettering for the ASCII skin.
 *
 * A 5×7 bitmap alphabet; every lit pixel becomes one `#` cell. Pure layout —
 * no DOM — so it can be tested with `node --test` and shared by the static
 * headline (<DotMatrix>) and the live hero field.
 */

const F: Record<string, string> = {
  A: "01110 10001 10001 10001 11111 10001 10001",
  B: "11110 10001 10001 11110 10001 10001 11110",
  C: "01110 10001 10000 10000 10000 10001 01110",
  D: "11110 10001 10001 10001 10001 10001 11110",
  E: "11111 10000 10000 11110 10000 10000 11111",
  F: "11111 10000 10000 11110 10000 10000 10000",
  G: "01110 10001 10000 10111 10001 10001 01111",
  H: "10001 10001 10001 11111 10001 10001 10001",
  I: "111 010 010 010 010 010 111",
  J: "00111 00010 00010 00010 00010 10010 01100",
  K: "10001 10010 10100 11000 10100 10010 10001",
  L: "10000 10000 10000 10000 10000 10000 11111",
  M: "10001 11011 10101 10101 10001 10001 10001",
  N: "10001 10001 11001 10101 10011 10001 10001",
  O: "01110 10001 10001 10001 10001 10001 01110",
  P: "11110 10001 10001 11110 10000 10000 10000",
  Q: "01110 10001 10001 10001 10101 10010 01101",
  R: "11110 10001 10001 11110 10100 10010 10001",
  S: "01111 10000 10000 01110 00001 00001 11110",
  T: "11111 00100 00100 00100 00100 00100 00100",
  U: "10001 10001 10001 10001 10001 10001 01110",
  V: "10001 10001 10001 10001 10001 01010 00100",
  W: "10001 10001 10001 10101 10101 10101 01010",
  X: "10001 10001 01010 00100 01010 10001 10001",
  Y: "10001 10001 01010 00100 00100 00100 00100",
  Z: "11111 00001 00010 00100 01000 10000 11111",
  "0": "01110 10011 10101 10101 10101 11001 01110",
  "1": "010 110 010 010 010 010 111",
  "2": "01110 10001 00001 00010 00100 01000 11111",
  "3": "11110 00001 00001 01110 00001 00001 11110",
  "4": "00010 00110 01010 10010 11111 00010 00010",
  "5": "11111 10000 11110 00001 00001 10001 01110",
  "6": "00110 01000 10000 11110 10001 10001 01110",
  "7": "11111 00001 00010 00100 01000 01000 01000",
  "8": "01110 10001 10001 01110 10001 10001 01110",
  "9": "01110 10001 10001 01111 00001 00010 01100",
  ".": "00 00 00 00 00 11 11",
  ",": "00 00 00 00 11 01 10",
  "'": "1 1 0 0 0 0 0",
  "-": "0000 0000 0000 1111 0000 0000 0000",
  "/": "00001 00010 00010 00100 01000 01000 10000",
  "&": "01100 10010 10100 01000 10101 10010 01101",
  "?": "01110 10001 00001 00010 00100 00000 00100",
  "!": "1 1 1 1 1 0 1",
  ":": "0 1 1 0 1 1 0",
  "(": "01 10 10 10 10 10 01",
  ")": "10 01 01 01 01 01 10",
  "+": "000 000 010 111 010 000 000",
  "%": "11001 11010 00010 00100 01000 01011 10011",
  "@": "01110 10001 10111 10101 10111 10000 01111",
  " ": "00 00 00 00 00 00 00",
};

/** Typographic characters folded onto the alphabet. */
const ALIAS: Record<string, string> = {
  "’": "'", "‘": "'", "“": "'", "”": "'", '"': "'",
  "—": "-", "–": "-",
};

/** Anything outside the font shows as a solid block, never a silent gap. */
const UNKNOWN = "111 111 111 111 111 111 111";

export const FONT: Record<string, string[]> = Object.fromEntries(
  Object.entries(F).map(([k, v]) => [k, v.split(" ")]),
);

function glyph(ch: string): string[] {
  const c = ALIAS[ch] ?? ch;
  return FONT[c] ?? UNKNOWN.split(" ");
}

export type Cell = { r: number; c: number; on: boolean; edge: boolean };

export type DotMatrixOpts = { scale: 1 | 2; bold: boolean };

export type DotMatrixLayout = {
  rows: string[];
  cells: Cell[];
  scale: 1 | 2;
  /** Widest row, in cells. */
  width: number;
};

/** Pixel columns of one character at scale 1, before letter spacing. */
function charW(ch: string, bold: boolean): number {
  return glyph(ch)[0].length + (bold ? 1 : 0);
}

const spacing = (bold: boolean) => (bold ? 2 : 1);

/** Width in cells of a run of characters (word or chunk). */
function runW(run: string, s: number, bold: boolean): number {
  if (!run) return 0;
  let w = 0;
  for (const ch of run) w += charW(ch, bold) + spacing(bold);
  return (w - spacing(bold)) * s;
}

/** Split a word into chunks that each fit `cols` (last resort only). */
function hardBreak(word: string, cols: number, s: number, bold: boolean): string[] {
  const out: string[] = [];
  let cur = "";
  for (const ch of word) {
    if (cur && runW(cur + ch, s, bold) > cols) {
      out.push(cur);
      cur = ch;
    } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}

export function layoutDotMatrix(
  text: string,
  cols: number,
  opts: DotMatrixOpts,
): DotMatrixLayout {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  if (!words.length || cols < 1) return { rows: [], cells: [], scale: opts.scale, width: 0 };

  let { bold } = opts;
  let s: 1 | 2 = opts.scale;
  if (s === 2 && words.some((w) => runW(w, 2, bold) > cols)) s = 1;
  // Thin strokes before broken words: a split word reads worse than a lighter one.
  if (bold && words.some((w) => runW(w, s, true) > cols)) bold = false;

  const pieces = words.flatMap((w) =>
    runW(w, s, bold) > cols ? hardBreak(w, cols, s, bold) : [w],
  );

  // Greedy wrap.
  const spaceW = (charW(" ", bold) + 2 * spacing(bold)) * s;
  const lines: string[][] = [];
  let line: string[] = [];
  let lineW = 0;
  for (const p of pieces) {
    const w = runW(p, s, bold);
    if (line.length && lineW + spaceW + w > cols) {
      lines.push(line);
      line = [];
      lineW = 0;
    }
    lineW += (line.length ? spaceW : 0) + w;
    line.push(p);
  }
  if (line.length) lines.push(line);

  // Paint.
  const lh = 7 * s;
  const gap = 2 * s;
  const H = lines.length * lh + (lines.length - 1) * gap;
  const grid: boolean[][] = Array.from({ length: H }, () => []);
  lines.forEach((ln, li) => {
    const top = li * (lh + gap);
    let x = 0;
    ln.join(" ").split("").forEach((ch, i, arr) => {
      const g = glyph(ch);
      const gw = g[0].length;
      for (let py = 0; py < 7; py++)
        for (let px = 0; px < gw; px++) {
          if (g[py][px] !== "1") continue;
          for (let b = 0; b <= (bold ? 1 : 0); b++)
            for (let dy = 0; dy < s; dy++)
              for (let dx = 0; dx < s; dx++)
                grid[top + py * s + dy][x + (px + b) * s + dx] = true;
        }
      x += charW(ch, bold) * s;
      if (i < arr.length - 1) x += spacing(bold) * s;
    });
  });

  const rows = grid.map((row) => {
    let str = "";
    for (let c = 0; c < row.length; c++) str += row[c] ? "#" : " ";
    return str.trimEnd();
  });

  const on = (r: number, c: number) => !!grid[r]?.[c];
  const cells: Cell[] = [];
  const width = Math.max(0, ...rows.map((r) => r.length));
  for (let r = 0; r < H; r++)
    for (let c = 0; c < width; c++) {
      if (on(r, c)) cells.push({ r, c, on: true, edge: false });
      else if (on(r - 1, c) || on(r + 1, c) || on(r, c - 1) || on(r, c + 1))
        cells.push({ r, c, on: false, edge: true });
    }

  return { rows, cells, scale: s, width };
}
