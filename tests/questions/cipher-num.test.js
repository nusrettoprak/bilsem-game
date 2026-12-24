import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/cipher-num.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-cipher-num follows the generator rules", () => checkGenerator(gen));

const sorted = (k) => k.split("-").sort().join("-");

test("g1-cipher-num D1: 3-pair key with different digits 1-5; options are orders of the same digits", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 1);
    const { key, code } = q.meta;
    assert.equal(key.length, 3);
    const digits = key.map((p) => p.digit);
    assert.equal(new Set(digits).size, 3);
    digits.forEach((n) => assert.ok(n >= 1 && n <= 5));
    assert.equal(new Set(code).size, 3);
    assert.equal(q.prompt, "Bu şifre hangi sayıyı gösterir?");
    q.optionKeys.forEach((k) => assert.match(k, /^\d-\d-\d$/));
    assert.equal(new Set(q.optionKeys.map(sorted)).size, 1, "same digits in every option");
    assert.equal(q.optionKeys[q.answer], code.map((c) => key.find((p) => p.shape === c).digit).join("-"));
  }
});

test("g1-cipher-num D2: repeated-symbol codes and reverse questions both appear", () => {
  const kinds = new Set();
  for (let s = 1; s <= 200; s++) {
    const q = gen.make(makeRng(s), 2);
    const { key, code, kind } = q.meta;
    kinds.add(kind);
    assert.equal(key.length, 4);
    if (kind === "repeat") {
      assert.equal(code.length, 4);
      const n = {};
      code.forEach((c) => (n[c] = (n[c] || 0) + 1));
      assert.deepEqual(Object.values(n).sort(), [1, 1, 2]);
      assert.equal(new Set(q.optionKeys.map(sorted)).size, 1);
    } else {
      assert.equal(kind, "reverse");
      assert.equal(q.prompt, "Bu sayı şifreyle nasıl yazılır?");
      assert.equal(code.length, 3);
      q.optionKeys.forEach((k) => assert.equal(k.split("-").length, 3));
      assert.equal(q.optionKeys[q.answer], code.join("-"));
    }
  }
  assert.deepEqual([...kinds].sort(), ["repeat", "reverse"]);
});

test("g1-cipher-num D2: 4-digit answers are drawn as pictures so they fit the box", () => {
  for (let s = 1; s <= 100; s++) {
    const q = gen.make(makeRng(s), 2);
    if (q.meta.kind !== "repeat") continue;
    assert.equal(q.optionShape, "wide");
    q.options.forEach((o) => assert.ok(o.svg && o.text === undefined, `seed ${s}`));
  }
});
