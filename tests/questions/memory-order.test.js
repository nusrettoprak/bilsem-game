import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/memory-order.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-memory-order follows the generator rules", () => checkGenerator(gen));

const qmarks = (svg) => (svg.match(/>\?<\/text>/g) || []).length;

test("g1-memory-order D1: 4 shapes for 8 s, asks one numbered place; options are the 4 shown", () => {
  const asked = new Set();
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 1);
    const { shown, asked: a } = q.meta;
    assert.equal(shown.length, 4);
    assert.equal(new Set(shown.map((k) => k.split("|")[0])).size, 4, "different kinds");
    assert.equal(a.length, 1);
    assert.equal(q.memory.ms, 8000);
    assert.equal(q.memory.prompt, "Bu sıraya dikkatlice bak.");
    assert.equal(q.prompt, `${a[0] + 1}. şekil hangisiydi?`);
    assert.equal(qmarks(q.stem.svg), 1);
    assert.deepEqual([...q.optionKeys].sort(), [...shown].sort());
    assert.equal(q.optionKeys[q.answer], shown[a[0]]);
    asked.add(a[0]);
  }
  assert.equal(asked.size, 4);
});

test("g1-memory-order D2: 5 shapes for 10 s, asks two places; pair options built from shown, no counting shortcut", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 2);
    const { shown, asked: a } = q.meta;
    assert.equal(shown.length, 5);
    assert.equal(a.length, 2);
    assert.ok(a[0] < a[1]);
    assert.equal(q.memory.ms, 10000);
    assert.equal(q.prompt, `${a[0] + 1}. ve ${a[1] + 1}. şekiller hangileriydi?`);
    assert.equal(qmarks(q.stem.svg), 2);
    const pairs = q.optionKeys.map((k) => k.split("+"));
    pairs.forEach((p) => { assert.equal(p.length, 2); p.forEach((x) => assert.ok(shown.includes(x))); });
    assert.deepEqual(pairs[q.answer], [shown[a[0]], shown[a[1]]]);
    // Her konumdaki her öğe seçeneklerde eşit sayıda geçer (2x2): sayarak bulunamaz.
    for (const slot of [0, 1]) {
      const n = {};
      pairs.forEach((p) => (n[p[slot]] = (n[p[slot]] || 0) + 1));
      assert.deepEqual(Object.values(n), [2, 2], `seed ${s} slot ${slot}`);
    }
  }
});
