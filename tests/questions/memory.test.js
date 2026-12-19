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

test("g1-memory D2 shows 4 different objects for 6 s and asks which one was missing", () => {
  for (let s = 1; s <= 200; s++) {
    const q = gen.make(makeRng(s), 2);
    assert.equal(q.memory.ms, 6000);
    assert.equal(q.prompt, "Hangisi resimde yoktu?");
    const shown = q.meta.shown;
    assert.equal(shown.length, 4);
    assert.equal(new Set(shown).size, 4);
    const ans = q.optionKeys[q.answer];
    assert.ok(!shown.includes(ans), `answer ${ans} was shown`);
    for (const k of q.optionKeys) if (k !== ans) assert.ok(shown.includes(k), `${k} should have been shown`);
  }
});

test("g1-memory D3 shows a row of 3 and asks which row was seen; exactly one option matches", () => {
  const kinds = new Set();
  for (let s = 1; s <= 200; s++) {
    const q = gen.make(makeRng(s), 3);
    assert.equal(q.memory.ms, 6000);
    assert.equal(q.prompt, "Hangi sırayı gördün?");
    const row = q.meta.shown.join("|");
    assert.equal(q.meta.shown.length, 3);
    assert.equal(new Set(q.optionKeys).size, 4);
    assert.equal(q.optionKeys.filter((k) => k === row).length, 1);
    assert.equal(q.optionKeys[q.answer], row);
    for (const k of q.optionKeys) {
      const items = k.split("|");
      assert.equal(items.length, 3);
      const same = items.filter((x) => q.meta.shown.includes(x)).length;
      kinds.add(same === 3 ? "reordered" : "replaced");
    }
  }
  assert.deepEqual([...kinds].sort(), ["reordered", "replaced"]);
});

test("g1-memory D3 asks for wide option tiles (rows of 3); D1/D2 keep square tiles", () => {
  assert.equal(gen.make(makeRng(3), 3).optionShape, "wide");
  assert.equal(gen.make(makeRng(3), 2).optionShape, undefined);
  assert.equal(gen.make(makeRng(3), 1).optionShape, undefined);
});
