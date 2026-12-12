/**
 * Re-sample dot-matrix rows at finer character cells, with soft coverage and
 * a top-left light, so big headlines read as carved letters with depth
 * instead of flat stamps. Pure — no DOM.
 */

export type Box = { cw: number; lh: number };

export type Shade = {
  cols: number;
  rows: number;
  /** Blurred coverage per fine cell, 0..1. */
  v: Float32Array;
  /** Facing the light (+) or in shade (−), −1..1. */
  light: Float32Array;
};

const K = [-0.5, 0, 0.5];

export function shadeRows(src: string[], s: Box, d: Box): Shade {
  const H = src.length;
  const W = Math.max(0, ...src.map((r) => r.length));
  const on = (x: number, y: number) => (src[y]?.[x] === "#" ? 1 : 0);
  const samp = (x: number, y: number) => {
    let n = 0;
    for (const dy of K) for (const dx of K) n += on(Math.floor(x + dx), Math.floor(y + dy));
    return n / 9;
  };
  const cols = Math.ceil((W * s.cw) / d.cw);
  const rows = Math.ceil((H * s.lh) / d.lh);
  const v = new Float32Array(cols * rows);
  const light = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = ((c + 0.5) * d.cw) / s.cw;
      const y = ((r + 0.5) * d.lh) / s.lh;
      const here = samp(x, y);
      v[r * cols + c] = here;
      const l = here - samp(x - 1, y - 1);
      light[r * cols + c] = l > 1 ? 1 : l < -1 ? -1 : l;
    }
  return { cols, rows, v, light };
}
