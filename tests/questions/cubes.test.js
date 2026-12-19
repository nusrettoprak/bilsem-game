import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/cubes.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-cubes follows the generator rules", () => checkGenerator(gen));
test("g1-cubes is registered", () => assert.equal(GENERATORS["g1-cubes"], gen));
test("g1-cubes D1: one row, supported, 2-5 cubes, none hidden", () => {
  for (let s = 1; s <= 100; s++) {
    const { cubes } = gen.make(makeRng(s), 1).meta;
    assert.ok(cubes.length >= 2 && cubes.length <= 5);
    const has = (x, y, z) => cubes.some((c) => c.x === x && c.y === y && c.z === z);
    for (const c of cubes) {
      assert.equal(c.y, 0);
      if (c.z > 0) assert.ok(has(c.x, 0, c.z - 1), "floating cube");
    }
  }
});

test("g1-cubes answer can sit in every number tile; tiles are 4 consecutive numbers >= 1", () => {
  const pos = new Set();
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 1);
    pos.add(q.answer);
    const nums = q.options.map((o) => Number(o.text));
    assert.ok(nums[0] >= 1);
    nums.forEach((n, i) => i && assert.equal(n, nums[i - 1] + 1));
  }
  assert.deepEqual([...pos].sort(), [0, 1, 2, 3]);
});

const heightsOf = (cubes) => {
  const h = new Map();
  for (const c of cubes) h.set(`${c.x},${c.y}`, Math.max(h.get(`${c.x},${c.y}`) || 0, c.z + 1));
  return h;
};
const H = (h, x, y) => h.get(`${x},${y}`) || 0;

for (const [d, lo, hi, maxDepth] of [[2, 6, 9, 2], [3, 9, 14, 3]]) {
  test(`g1-cubes D${d}: ${lo}-${hi} cubes, supported, at most 3 high, footprint ≤ 3x${maxDepth}`, () => {
    let deep = 0, hidden = 0;
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const { cubes } = q.meta;
      assert.ok(cubes.length >= lo && cubes.length <= hi, `seed ${s}: ${cubes.length}`);
      const has = (x, y, z) => cubes.some((c) => c.x === x && c.y === y && c.z === z);
      for (const c of cubes) {
        assert.ok(c.z <= 2 && c.x <= 2 && c.y < maxDepth, JSON.stringify(c));
        if (c.z > 0) assert.ok(has(c.x, c.y, c.z - 1), "floating cube");
      }
      if (cubes.some((c) => c.y > 0)) deep++;
      if (cubes.some((c) => has(c.x + 1, c.y, c.z) && has(c.x, c.y + 1, c.z) && has(c.x, c.y, c.z + 1))) hidden++;
    }
    assert.ok(deep === 300, "every structure is more than one row deep");
    assert.ok(hidden >= 60, `structures with a fully hidden cube: ${hidden}/300`);
  });

  test(`g1-cubes D${d}: heights never grow toward the viewer, so every column top is visible`, () => {
    for (let s = 1; s <= 300; s++) {
      const h = heightsOf(gen.make(makeRng(s), d).meta.cubes);
      for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
        assert.ok(H(h, x, y) >= H(h, x + 1, y) && H(h, x, y) >= H(h, x, y + 1), `seed ${s} at ${x},${y}`);
      }
    }
  });
}
