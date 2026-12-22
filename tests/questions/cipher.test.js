import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/cipher.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { answerBlendsIn } from "../helpers/fingerprint.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-cipher follows the generator rules", () => checkGenerator(gen));

test("g1-cipher D1: a 3-shape code; options are rows of key icons, one decodes it, none stands out", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 1);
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

import { createHash } from "node:crypto";
test("g1-cipher has only the easy level; D1 output unchanged", () => {
  assert.deepEqual(gen.difficulties, [1]);
  const h = createHash("sha1");
  for (let s = 1; s <= 200; s++) h.update(JSON.stringify(gen.make(makeRng(s), 1)));
  assert.equal(h.digest("hex"), "7ab4c15133a6419d9e14a54b102bb9c3edf4cd22");
});
