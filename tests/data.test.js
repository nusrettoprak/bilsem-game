import { test } from "node:test";
import assert from "node:assert/strict";
import { levels, MAP_SLOTS, mapSlots, slotNames } from "../data/grade1/index.js";
import { validateQuestion } from "../js/engine/validate.js";
import { buildTest } from "../js/engine/test-builder.js";
import { makeRng } from "../js/engine/rng.js";
import { shape, row, grid, dots, wrap } from "../js/draw.js";

test("map has 8 slots with names and coordinates inside 1600x900", () => {
  assert.equal(MAP_SLOTS, 8);
  assert.equal(mapSlots.length, 8);
  assert.equal(slotNames.length, 8);
  for (const p of mapSlots) assert.ok(p.x > 0 && p.x < 1600 && p.y > 0 && p.y < 900);
  assert.ok(levels.length >= 1 && levels.length <= 8);
});

test("level ids are g1-l1, g1-l2 ...", () => {
  levels.forEach((l, i) => assert.equal(l.id, `g1-l${i + 1}`));
});

test("every grade1 question validates", () => {
  for (const level of levels) {
    for (const q of level.questions || []) assert.deepEqual(validateQuestion(q), [], q.id);
    for (const g of level.generators || []) {
      for (let s = 1; s <= 20; s++) assert.deepEqual(validateQuestion(g.make(makeRng(s))), [], `${g.id}#${s}`);
    }
  }
});

test("ids are unique across grade1", () => {
  const ids = levels.flatMap((l) => [...(l.questions || []).map((q) => q.id), ...(l.generators || []).map((g) => g.id)]);
  assert.equal(new Set(ids).size, ids.length);
});

test("sample content covers 6 types", () => {
  const types = new Set(levels.flatMap((l) => (l.questions || []).map((q) => q.type)));
  for (const t of ["pattern", "odd-one-out", "match", "count", "part-whole", "rotation"]) assert.ok(types.has(t), t);
});

test("buildTest works for every level", () => {
  for (const level of levels) assert.equal(buildTest(level, {}, { rng: makeRng(1) }).length, 10);
});

test("draw helpers return svg strings", () => {
  for (const k of ["square", "circle", "triangle", "star", "heart", "diamond"]) {
    assert.match(shape(k, { color: "#e33" }), /^<svg[\s\S]*<\/svg>$/);
  }
  assert.match(row([shape("circle", {}), shape("square", {})]), /^<svg/);
  assert.match(grid([shape("circle", {}), null, null, shape("star", {})], 2), /\?/);
  assert.equal((dots(5, {}).match(/<circle/g) || []).length, 5);
  assert.match(wrap("<rect/>", 10, 20), /viewBox="0 0 10 20"/);
});
