/** 2D simplex noise (seeded, deterministic) and an integer hash, for the
 *  ASCII air field. */

const perm = new Uint8Array(512);
{
  const p = Array.from({ length: 256 }, (_, i) => i);
  let s = 1337;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
}
const GR = [1, 1, -1, 1, 1, -1, -1, -1, 1, 0, -1, 0, 0, 1, 0, -1];
const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;

export function simplex2(xin: number, yin: number): number {
  const s = (xin + yin) * F2;
  const i = Math.floor(xin + s);
  const j = Math.floor(yin + s);
  const t = (i + j) * G2;
  const x0 = xin - (i - t);
  const y0 = yin - (j - t);
  const i1 = x0 > y0 ? 1 : 0;
  const j1 = 1 - i1;
  const x1 = x0 - i1 + G2;
  const y1 = y0 - j1 + G2;
  const x2 = x0 - 1 + 2 * G2;
  const y2 = y0 - 1 + 2 * G2;
  const ii = i & 255;
  const jj = j & 255;
  let n = 0;
  let q = 0.5 - x0 * x0 - y0 * y0;
  if (q > 0) {
    const g = (perm[ii + perm[jj]] & 7) * 2;
    q *= q;
    n += q * q * (GR[g] * x0 + GR[g + 1] * y0);
  }
  q = 0.5 - x1 * x1 - y1 * y1;
  if (q > 0) {
    const g = (perm[ii + i1 + perm[jj + j1]] & 7) * 2;
    q *= q;
    n += q * q * (GR[g] * x1 + GR[g + 1] * y1);
  }
  q = 0.5 - x2 * x2 - y2 * y2;
  if (q > 0) {
    const g = (perm[ii + 1 + perm[jj + 1]] & 7) * 2;
    q *= q;
    n += q * q * (GR[g] * x2 + GR[g + 1] * y2);
  }
  const v = 70 * n;
  return v > 1 ? 1 : v < -1 ? -1 : v;
}

/** Stable pseudo-random value in [0, 1) for an integer pair. */
export function hash2(i: number, j: number): number {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
