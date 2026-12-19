import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/memory.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-memory follows the generator rules", () => checkGenerator(gen));
test("g1-memory is registered", () => assert.equal(GENERATORS["g1-memory"], gen));
test("g1-memory D1 shows one icon for 5 s and has no stem", () => {
  for (let s = 1; s <= 50; s++) {
    const q = gen.make(makeRng(s), 1);
    assert.equal(q.memory.ms, 5000);
    assert.equal(q.memory.prompt, "Bu resme dikkatlice bak.");
    assert.equal(q.stem, null);
  }
});
