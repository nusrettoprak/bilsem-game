import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/cipher.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { answerBlendsIn } from "../helpers/fingerprint.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-cipher follows the generator rules", () => checkGenerator(gen));

test("g1-cipher D1: key of 4 shape→icon pairs, one shape asked, options are exactly the key icons", () => {
  for (let s = 1; s <= 200; s++) {
    const q = gen.make(makeRng(s), 1);
    const { key, code } = q.meta;
    assert.equal(key.length, 4);
    assert.equal(new Set(key.map((p) => p.shape)).size, 4);
    assert.equal(new Set(key.map((p) => p.icon)).size, 4);
    assert.equal(code.length, 1);
    assert.equal(q.prompt, "Bu şeklin şifresi hangisi?");
    assert.deepEqual([...q.optionKeys].sort(), key.map((p) => p.icon).sort());
    assert.equal(q.optionKeys[q.answer], key.find((p) => p.shape === code[0]).icon);
  }
});

test("g1-cipher D2: a 3-shape code; options are rows of key icons, one decodes it, none stands out", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 2);
    const { key, code } = q.meta;
    assert.equal(code.length, 3);
    assert.equal(q.prompt, "Bu şifre hangi resimlere karşılık gelir?");
    assert.equal(q.optionShape, "wide");
    const icons = key.map((p) => p.icon);
    const rows = q.optionKeys.map((k) => k.split("|"));
    for (const r of rows) for (const x of r) assert.ok(icons.includes(x), `${x} not in key`);
    const decoded = code.map((sh) => key.find((p) => p.shape === sh).icon).join("|");
    assert.equal(q.optionKeys.filter((k) => k === decoded).length, 1);
    assert.equal(q.optionKeys[q.answer], decoded);
    assert.ok(answerBlendsIn(rows, q.answer), `seed ${s}: answer stands out`);
  }
});
