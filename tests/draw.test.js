import { test } from "node:test";
import assert from "node:assert/strict";
import {
  shape, row, grid, dots, wrap, COLORS, OUTLINE, SAFE_COLORS, FORBIDDEN_COLOR_PAIRS,
  COLOR_TR, SHAPE_TR, polyomino, patternGrid, isoCubes,
} from "../js/draw.js";

test("draw helpers return svg strings", () => {
  for (const k of ["square", "circle", "triangle", "star", "heart", "diamond"]) {
    assert.match(shape(k, { color: "#e33" }), /^<svg[\s\S]*<\/svg>$/);
  }
  assert.match(row([shape("circle", {}), shape("square", {})]), /^<svg/);
  assert.match(grid([shape("circle", {}), null, null, shape("star", {})], 2), /\?/);
  assert.equal((dots(5, {}).match(/<circle/g) || []).length, 5);
  assert.match(wrap("<rect/>", 10, 20), /viewBox="0 0 10 20"/);
});

test("Style D palette and outline", () => {
  assert.equal(COLORS.red, "#ff5a5f");
  assert.equal(COLORS.blue, "#3a86ff");
  assert.equal(OUTLINE, "#3a2a1c");
  const s = shape("circle", { color: "red" });
  assert.ok(s.includes("#ff5a5f"));
  assert.ok(s.includes('stroke="#3a2a1c"'));
  assert.ok(s.includes('stroke-width="3.5"'));
});

test("silhouette has no palette colours", () => {
  const s = shape("star", { color: "red", silhouette: true });
  for (const c of Object.values(COLORS)) assert.ok(!s.includes(c), c);
  assert.ok(s.includes("#111"));
});

test("SAFE_COLORS has no forbidden pair and names exist", () => {
  for (const [a, b] of FORBIDDEN_COLOR_PAIRS) assert.ok(!(SAFE_COLORS.includes(a) && SAFE_COLORS.includes(b)));
  for (const c of SAFE_COLORS) assert.ok(COLOR_TR[c]);
  for (const k of ["square", "circle", "triangle", "star", "heart", "diamond"]) assert.ok(SHAPE_TR[k]);
});

test("polyomino draws one rect per cell", () => {
  assert.equal((polyomino([[0, 0], [1, 0], [1, 1]]).match(/<rect/g) || []).length, 3);
});

test("patternGrid draws a hole with ?", () => {
  assert.match(patternGrid([["red", null], ["blue", null]]), /\?/);
});

test("isoCubes draws 3 faces per cube", () => {
  assert.equal((isoCubes([{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }]).match(/<polygon/g) || []).length, 6);
});

test("analogyRow: A → B , C → ? in one wide row", async () => {
  const { analogyRow } = await import("../js/draw.js");
  const s = analogyRow(shape("circle"), shape("square"), shape("star"));
  assert.match(s, /^<svg[^>]*viewBox="0 0 (\d+) 100"/);
  assert.ok(+s.match(/viewBox="0 0 (\d+) 100"/)[1] >= 500);
  assert.equal((s.match(/class="arrow"/g) || []).length, 2);
  assert.match(s, /\?/);
});

test("cipherStem: a 3-pair key keeps the whole code row inside the picture", async () => {
  const { cipherStem: cs, shape: sh } = await import("../js/draw.js");
  const svg = cs([0, 1, 2].map(() => [sh("circle"), sh("star")]), [sh("circle"), sh("star"), sh("heart")]);
  const xs = [...svg.matchAll(/<svg x="(-?[\d.]+)"/g)].map((m) => Number(m[1]));
  const W = Number(/viewBox="0 0 ([\d.]+) /.exec(svg)[1]);
  assert.ok(Math.min(...xs) >= 0, `left cut: ${Math.min(...xs)}`);
  assert.ok(Math.max(...xs) + 80 <= W, "right cut");
});
