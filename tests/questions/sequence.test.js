import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/sequence.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-sequence follows the generator rules", () => checkGenerator(gen));
test("g1-sequence is registered", () => assert.equal(GENERATORS["g1-sequence"], gen));
test("g1-sequence D1 shows 4-5 items and one ?", () => {
  for (let s = 1; s <= 100; s++) {
    const q = gen.make(makeRng(s), 1);
    assert.ok(q.meta.shown.length === 4 || q.meta.shown.length === 5);
    assert.equal((q.stem.svg.match(/>\?</g) || []).length, 1);
  }
});
