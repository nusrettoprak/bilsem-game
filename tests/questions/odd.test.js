import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/odd.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-odd follows the generator rules", () => checkGenerator(gen));
test("g1-odd is registered", () => assert.equal(GENERATORS["g1-odd"], gen));
test("g1-odd has no stem and three identical twins", () => {
  for (let s = 1; s <= 100; s++) {
    const q = gen.make(makeRng(s), 1);
    assert.equal(q.stem, null);
    const twins = q.optionKeys.filter((_, i) => i !== q.answer);
    assert.equal(new Set(twins.map((k) => k.replace(/#\d+$/, ""))).size, 1);
    assert.equal(new Set(twins.map((_, i) => q.options[q.optionKeys.indexOf(twins[i])].svg)).size, 1);
  }
});
