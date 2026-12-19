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

import { MADE_ICONS } from "../../js/icons.js";

test("g1-cipher D2: one key pair is hidden and must be worked out from a solved example", () => {
  let usesMade = 0;
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 2);
    const { key, hidden, example, code } = q.meta;
    const iconOf = (sh) => key.find((p) => p.shape === sh).icon;
    assert.equal(q.prompt, "Örneğe bak. Bu şifre hangi resimlere karşılık gelir?");
    assert.equal(q.optionShape, "wide");
    assert.equal(key.length, 4);
    assert.equal(new Set(key.map((p) => p.icon)).size, 4);
    assert.ok(key.some((p) => p.shape === hidden));
    assert.equal(example.length, 3);
    assert.equal(code.length, 3);
    assert.ok(example.includes(hidden) && code.includes(hidden), "hidden shape must be in the example and the code");
    assert.notEqual(example.join("|"), code.join("|"));
    // Görünen her resim (anahtar + örnek) dışında bir resim seçeneklerde yok.
    const visible = new Set([...key.filter((p) => p.shape !== hidden).map((p) => p.icon), ...example.map(iconOf)]);
    const rows = q.optionKeys.map((k) => k.split("|"));
    for (const r of rows) for (const x of r) assert.ok(visible.has(x), `${x} is shown nowhere`);
    const decoded = code.map(iconOf).join("|");
    assert.equal(q.optionKeys[q.answer], decoded);
    assert.equal(new Set(q.optionKeys).size, 4);
    assert.ok(answerBlendsIn(rows, q.answer), `seed ${s}: answer stands out`);
    // Çıkarım gerekli: bir yanlış seçenek doğru cevaptan yalnız gizli şeklin yerinde ayrılır.
    const at = code.indexOf(hidden);
    assert.ok(rows.some((r, i) => i !== q.answer && r[at] !== iconOf(hidden) && r.every((x, j) => j === at || x === rows[q.answer][j])));
    if (key.some((p) => MADE_ICONS.includes(p.icon))) usesMade++;
  }
  assert.ok(usesMade > 40, `new icons used in only ${usesMade}/400`);
});
