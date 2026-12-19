import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { attrsOf } from "../../js/questions/samerule.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-samerule follows the generator rules", () => checkGenerator(gen));

const shared = (keys) => {
  const as = keys.map(attrsOf);
  return Object.keys(as[0]).filter((k) => as.every((a) => a[k] === as[0][k]));
};

test("g1-samerule: stem shares exactly one attribute; only the answer shares it", () => {
  const rules = new Set();
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 1);
    const common = shared(q.meta.stem);
    assert.equal(common.length, 1, q.meta.stem.join(" "));
    rules.add(common[0]);
    const k = common[0], v = attrsOf(q.meta.stem[0])[k];
    q.optionKeys.forEach((o, i) => assert.equal(attrsOf(o)[k] === v, i === q.answer, `${o} vs rule ${k}=${v}`));
  }
  assert.deepEqual([...rules].sort(), ["color", "group", "kind"]);
});

test("g1-samerule: answer is never the lone odd-one-out among the options", () => {
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 1);
    const as = q.optionKeys.map(attrsOf);
    const others = as.filter((_, i) => i !== q.answer);
    for (const k of Object.keys(as[0])) {
      const allSame = others.every((a) => a[k] === others[0][k]);
      assert.ok(!(allSame && as[q.answer][k] !== others[0][k]), `${q.optionKeys} odd on ${k}`);
    }
  }
});
test("samerule is registered", async () => { const { GENERATORS } = await import("../../js/questions/index.js"); assert.equal(GENERATORS[gen.id], gen); });

test("g1-samerule: icon stems never share a colour too (red fruits would make a red distractor defensible)", () => {
  for (let s = 1; s <= 3000; s++) {
    const q = gen.make(makeRng(s), 1);
    if (!q.meta.stem[0].startsWith("icon|")) continue;
    const as = q.meta.stem.map(attrsOf);
    assert.ok(as.every((a) => a.color), "icon keys carry a colour");
    assert.ok(new Set(as.map((a) => a.color)).size > 1, `seed ${s}: ${q.meta.stem}`);
  }
});
