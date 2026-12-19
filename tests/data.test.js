import { test } from "node:test";
import assert from "node:assert/strict";
import { levels, MAP_SLOTS, mapSlots, slotNames } from "../data/grade1/index.js";
import { GENERATORS } from "../js/questions/index.js";
import { validateQuestion } from "../js/engine/validate.js";
import { buildTest } from "../js/engine/test-builder.js";
import { makeRng } from "../js/engine/rng.js";

test("map has 8 slots with names and coordinates inside 1600x900", () => {
  assert.equal(MAP_SLOTS, 8);
  assert.equal(mapSlots.length, 8);
  assert.equal(slotNames.length, 8);
  for (const p of mapSlots) assert.ok(p.x > 0 && p.x < 1600 && p.y > 0 && p.y < 900);
});

test("batch A1 ships islands 1-3 with ids and names", () => {
  assert.equal(levels.length, 3);
  levels.forEach((l, i) => {
    assert.equal(l.id, `g1-l${i + 1}`);
    assert.equal(l.name, slotNames[i]);
  });
});

test("every pool entry uses a registered generator at a supported difficulty", () => {
  for (const l of levels) {
    assert.ok(Array.isArray(l.pool) && l.pool.length > 0, l.id);
    for (const e of l.pool) {
      assert.equal(GENERATORS[e.generator.id], e.generator, `${l.id}: ${e.generator.id}`);
      assert.ok(e.generator.difficulties.includes(e.difficulty), `${l.id}: ${e.generator.id}@${e.difficulty}`);
    }
  }
});

test("every island builds 10 valid questions", () => {
  for (const l of levels) {
    for (let s = 1; s <= 30; s++) {
      const qs = buildTest(l, {}, { rng: makeRng(s) });
      assert.equal(qs.length, 10);
      for (const q of qs) assert.deepEqual(validateQuestion(q), [], `${l.id} seed ${s}: ${q.id}`);
    }
  }
});

test("islands 2-3 mix in 20-30% review of earlier types", () => {
  for (const l of levels.slice(1)) {
    const earlier = new Set(levels.slice(0, levels.indexOf(l)).flatMap((x) => x.pool.filter((e) => !e.review).map((e) => e.generator.id)));
    const total = l.pool.reduce((s, e) => s + (e.weight ?? 1), 0);
    const review = l.pool.filter((e) => earlier.has(e.generator.id)).reduce((s, e) => s + (e.weight ?? 1), 0);
    const share = review / total;
    assert.ok(share >= 0.2 && share <= 0.3, `${l.id}: ${share}`);
  }
});

test("every registered generator appears in some island", () => {
  const used = new Set(levels.flatMap((l) => l.pool.map((e) => e.generator.id)));
  for (const id of Object.keys(GENERATORS)) assert.ok(used.has(id), id);
});

test("islands 2-3 actually deliver 20-30% review questions on average", () => {
  for (const l of levels.slice(1)) {
    const reviewIds = new Set(l.pool.filter((e) => e.review).map((e) => `${e.generator.id}@${e.difficulty}`));
    let n = 0;
    for (let s = 1; s <= 300; s++) n += buildTest(l, {}, { rng: makeRng(s) }).filter((q) => reviewIds.has(q.statKey)).length;
    const share = n / 3000;
    assert.ok(share >= 0.2 && share <= 0.3, `${l.id}: ${share}`);
  }
});
