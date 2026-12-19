import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { ATTRS } from "../../js/questions/analogy.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

const key = (it) => ATTRS.map((a) => it[a]).join("|");
const diff = (x, y) => ATTRS.filter((a) => x[a] !== y[a]);

test("g1-analogy follows the generator rules", () => checkGenerator(gen));

test("g1-analogy: A and B differ in exactly one attribute; C differs from A in kind", () => {
  const seen = new Set();
  for (let s = 1; s <= 300; s++) {
    const { a, b, c } = gen.make(makeRng(s), 1).meta;
    const d = diff(a, b);
    assert.equal(d.length, 1, `${key(a)} -> ${key(b)}`);
    seen.add(d[0]);
    assert.notEqual(a.kind, c.kind);
  }
  assert.deepEqual([...seen].sort(), ["color", "count", "rot", "size"]);
});

test("g1-analogy: answer is not the only option that differs from C", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 1);
    const c = key(q.meta.c);
    const differing = q.optionKeys.filter((k) => k !== c).length;
    assert.ok(differing >= 2, q.optionKeys.join(" "));
    assert.ok(q.optionKeys.includes(c), "C unchanged is a distractor");
  }
});
test("analogy is registered", async () => { const { GENERATORS } = await import("../../js/questions/index.js"); assert.equal(GENERATORS[gen.id], gen); });
