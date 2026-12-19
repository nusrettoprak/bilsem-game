import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { mirrorKey, parseHalf } from "../../js/questions/symmetry.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

const k = (cells) => cells.map(({ x, y, c }) => `${x},${y},${c}`).sort().join("|");

test("g1-symmetry follows the generator rules", () => checkGenerator(gen));

test("g1-symmetry: D1 3x4 half, 1 colour, 3-5 cells; D2 4x4 half, 2 colours, 5-7 cells; one mirror image", () => {
  for (const d of [1, 2]) {
    let sameCountOthers = 0;
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const { left, w, h } = q.meta;
      assert.equal(q.prompt, "Aynadaki yarısı hangisi?");
      assert.equal(h, 4);
      assert.equal(w, d === 1 ? 3 : 4);
      const colours = new Set(left.map((c) => c.c));
      assert.equal(colours.size, d);
      assert.ok(left.length >= (d === 1 ? 3 : 5) && left.length <= (d === 1 ? 5 : 7));
      assert.ok(left.every(({ x, y }) => x >= 0 && x < w && y >= 0 && y < h));
      const mirror = k(left.map(({ x, y, c }) => ({ x: w - 1 - x, y, c })));
      assert.equal(mirrorKey(left, w), mirror);
      assert.equal(q.optionKeys[q.answer], mirror);
      assert.equal(new Set(q.optionKeys).size, 4);
      assert.ok(q.optionKeys.includes(k(left)), "translated copy missing");
      assert.ok(q.optionKeys.includes(k(left.map(({ x, y, c }) => ({ x: w - 1 - x, y: h - 1 - y, c })))), "upside-down missing");
      const n = left.length;
      if (q.optionKeys.some((o, i) => i !== q.answer && parseHalf(o).length === n)) sameCountOthers++;
    }
    assert.equal(sameCountOthers, 300);
  }
});

test("g1-symmetry: the answer cannot be picked by comparing how close the options are to each other", () => {
  const diff = (a, b) => { const A = new Set(a.split("|")), B = new Set(b.split("|")); return [...A].filter((x) => !B.has(x)).length + [...B].filter((x) => !A.has(x)).length; };
  for (const d of [1, 2]) {
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const prints = q.optionKeys.map((a, i) => q.optionKeys.filter((_, j) => j !== i).map((b) => diff(a, b)).sort((x, y) => x - y).join(","));
      assert.ok(prints.filter((p) => p === prints[q.answer]).length >= 2, `d${d} seed ${s}: answer stands out`);
    }
  }
});

import { createHash } from "node:crypto";

test("g1-symmetry D1/D2 output is unchanged for 200 seeds", () => {
  const h = createHash("sha1");
  for (const d of [1, 2]) for (let s = 1; s <= 200; s++) h.update(JSON.stringify(gen.make(makeRng(s), d)));
  assert.equal(h.digest("hex"), "36f30355508d17e66f1bf335552c3baf5aecf2d3");
});

test("g1-symmetry D3: horizontal mirror, 4x3 top half, 2 colours, 5-7 cells; bottom half is found", () => {
  const diff = (a, b) => { const A = new Set(a.split("|")), B = new Set(b.split("|")); return [...A].filter((x) => !B.has(x)).length + [...B].filter((x) => !A.has(x)).length; };
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 3);
    const { left: top, w, h, axis } = q.meta;
    assert.equal(q.prompt, "Aynadaki alt yarısı hangisi?");
    assert.equal(axis, "h");
    assert.equal(w, 4); assert.equal(h, 3);
    assert.equal(new Set(top.map((c) => c.c)).size, 2);
    assert.ok(top.length >= 5 && top.length <= 7);
    assert.ok(top.every(({ x, y }) => x >= 0 && x < w && y >= 0 && y < h));
    assert.match(q.stem.svg, /stroke-dasharray/);
    const bottom = k(top.map(({ x, y, c }) => ({ x, y: h - 1 - y, c })));
    assert.equal(q.optionKeys[q.answer], bottom);
    assert.equal(new Set(q.optionKeys).size, 4);
    assert.ok(q.optionKeys.includes(k(top)), "copy missing");
    assert.ok(q.optionKeys.includes(k(top.map(({ x, y, c }) => ({ x: w - 1 - x, y: h - 1 - y, c })))), "left-right flipped mirror missing");
    const prints = q.optionKeys.map((a, i) => q.optionKeys.filter((_, j) => j !== i).map((b) => diff(a, b)).sort((x, y) => x - y).join(","));
    assert.ok(prints.filter((p) => p === prints[q.answer]).length >= 2, `seed ${s}: answer stands out`);
  }
});
