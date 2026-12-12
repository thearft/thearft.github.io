import { test } from "node:test";
import assert from "node:assert/strict";
import { shadeRows } from "./shade.ts";

const src = { cw: 5, lh: 9 };
const dst = { cw: 4, lh: 6 };

test("dimensions follow the source box", () => {
  const out = shadeRows(["#####", "#####"], src, dst);
  assert.equal(out.cols, Math.ceil((5 * 5) / 4));
  assert.equal(out.rows, Math.ceil((2 * 9) / 6));
});

test("empty input is all zeros", () => {
  const out = shadeRows(["     ", "     "], src, dst);
  assert.ok(out.v.every((x) => x === 0));
});

test("solid block is dense in the middle, lighter at the edge", () => {
  const rows = Array.from({ length: 6 }, () => "##########");
  const out = shadeRows(rows, src, dst);
  const at = (c: number, r: number) => out.v[r * out.cols + c];
  const mid = at(Math.floor(out.cols / 2), Math.floor(out.rows / 2));
  assert.ok(mid > 0.9, `mid ${mid}`);
  assert.ok(at(0, 0) < mid);
});

test("top-left faces the light, bottom-right is in shade", () => {
  const rows = Array.from({ length: 6 }, () => "##########");
  const out = shadeRows(rows, src, dst);
  const L = (c: number, r: number) => out.light[r * out.cols + c];
  assert.ok(L(0, 0) > 0, `tl ${L(0, 0)}`);
  assert.ok(L(out.cols - 1, out.rows - 1) < 0, `br ${L(out.cols - 1, out.rows - 1)}`);
});
