import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutDotMatrix } from "./dotmatrix.ts";

const maxLen = (rows: string[]) => Math.max(...rows.map((r) => r.length));

test("climax line stays at scale 2 when it fits", () => {
  const out = layoutDotMatrix("bring it back.", 200, { scale: 2, bold: false });
  assert.equal(out.scale, 2);
  assert.ok(maxLen(out.rows) <= 200);
  assert.equal(out.rows.length % 2, 0);
});

test("a long word drops to scale 1 on a 360px column", () => {
  const out = layoutDotMatrix("OPPORTUNITY.", 72, { scale: 2, bold: true });
  assert.equal(out.scale, 1);
  assert.ok(maxLen(out.rows) <= 72, `row ${maxLen(out.rows)} > 72`);
});

test("a word wider than the column is hard-broken, never overflows", () => {
  const out = layoutDotMatrix("A".repeat(40), 30, { scale: 1, bold: false });
  assert.ok(maxLen(out.rows) <= 30);
});

test("unknown characters do not throw and leave visible text", () => {
  const out = layoutDotMatrix("A—Z™ 2026 & /", 200, { scale: 1, bold: false });
  assert.ok(out.rows.join("").includes("#"));
});

test("rows contain only # and spaces, and cells match", () => {
  const out = layoutDotMatrix("Hire me", 120, { scale: 1, bold: true });
  const joined = out.rows.join("");
  assert.match(joined, /^[# ]+$/);
  const hashes = [...joined].filter((c) => c === "#").length;
  assert.equal(out.cells.filter((c) => c.on).length, hashes);
});

test("empty or whitespace text gives no rows", () => {
  assert.deepEqual(layoutDotMatrix("   ", 80, { scale: 1, bold: false }).rows, []);
});

test("bold drops before a word is hard-broken", () => {
  const out = layoutDotMatrix("OPPORTUNITY.", 88, { scale: 1, bold: true });
  assert.equal(out.rows.length, 7, "should stay on one line");
  assert.ok(maxLen(out.rows) <= 88);
});

test("common punctuation and unknown letters stay visible", () => {
  for (const ch of ["(", ")", "@", "%", "+", "é"]) {
    const out = layoutDotMatrix(ch, 40, { scale: 1, bold: false });
    assert.ok(out.rows.join("").includes("#"), `${ch} vanished`);
  }
});
