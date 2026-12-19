import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/matrix.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-matrix follows the generator rules", () => checkGenerator(gen));
test("g1-matrix is registered", () => assert.equal(GENERATORS["g1-matrix"], gen));
test("g1-matrix D1 is a 2x2 grid with one gap", () => {
  for (let s = 1; s <= 50; s++) {
    const q = gen.make(makeRng(s), 1);
    assert.equal(q.meta.cells.length, 4);
    assert.equal(q.meta.cells.filter((c) => c === null).length, 1);
  }
});
