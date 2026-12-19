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
