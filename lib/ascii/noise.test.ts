import { test } from "node:test";
import assert from "node:assert/strict";
import { hash2, simplex2 } from "./noise.ts";

test("simplex2 is deterministic", () => {
  assert.equal(simplex2(1.234, -5.6), simplex2(1.234, -5.6));
});

test("simplex2 stays within [-1, 1]", () => {
  let s = 7;
  for (let n = 0; n < 10000; n++) {
    s = (s * 16807) % 2147483647;
    const x = (s % 100000) / 37 - 1300;
    const y = ((s >> 3) % 100000) / 53 - 900;
    const v = simplex2(x, y);
    assert.ok(v >= -1 && v <= 1, `${v} at ${x},${y}`);
  }
});

test("simplex2 is smooth", () => {
  for (const [x, y] of [[0.3, 0.7], [12.5, -3.1], [100.01, 44.4]]) {
    assert.ok(Math.abs(simplex2(x, y) - simplex2(x + 0.001, y)) < 0.01);
  }
});

test("hash2 is in [0, 1)", () => {
  for (let i = -50; i < 50; i++) {
    const h = hash2(i, i * 3);
    assert.ok(h >= 0 && h < 1);
  }
});
