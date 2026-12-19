import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/count.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-count follows the generator rules", () => checkGenerator(gen));
test("g1-count is registered", () => assert.equal(GENERATORS["g1-count"], gen));
test("g1-count D1: ascending numbers, at most 10 items, target 2-7", () => {
  for (let s = 1; s <= 100; s++) {
    const q = gen.make(makeRng(s), 1);
    const nums = q.options.map((o) => Number(o.text));
    assert.deepEqual(nums, [...nums].sort((a, b) => a - b));
    assert.equal(q.shuffleOptions, false);
    assert.ok(nums.every((n) => n >= 1));
    assert.ok(q.meta.items.length <= 10 && q.meta.items.length >= 6);
    const n = q.meta.items.filter((k) => k === q.meta.target).length;
    assert.ok(n >= 2 && n <= 7);
  }
});

test("g1-count never asks to count diamonds (name not known to 1st graders)", () => {
  for (let s = 1; s <= 300; s++) assert.notEqual(gen.make(makeRng(s), 1).meta.target, "diamond", `seed ${s}`);
});

test("g1-count never shows squares and diamonds together (a turned square is still a square)", () => {
  for (let s = 1; s <= 2000; s++) {
    const items = new Set(gen.make(makeRng(s), 1).meta.items);
    assert.ok(!(items.has("square") && items.has("diamond")), `seed ${s}`);
  }
});

test("g1-count answer can sit in every number tile", () => {
  const pos = new Set();
  for (let s = 1; s <= 400; s++) pos.add(gen.make(makeRng(s), 1).answer);
  assert.deepEqual([...pos].sort(), [0, 1, 2, 3]);
});
