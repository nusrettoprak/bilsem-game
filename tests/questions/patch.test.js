import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { inferHole } from "../../js/questions/patch.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-patch follows the generator rules", () => checkGenerator(gen));
test("g1-patch is registered", () => assert.equal(GENERATORS["g1-patch"], gen));
test("g1-patch: hole is 2x2 inside a 5x4 grid and solvable", () => {
  for (let s = 1; s <= 100; s++) {
    const q = gen.make(makeRng(s), 1);
    const v = q.meta.visible;
    assert.equal(v.length, 4);
    assert.ok(v.every((r) => r.length === 5));
    assert.equal(v.flat().filter((c) => c === null).length, 4);
    assert.ok(inferHole(v), `seed ${s} has no unique fill`);
  }
});
