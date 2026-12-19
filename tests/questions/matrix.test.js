import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/matrix.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-matrix follows the generator rules", () => checkGenerator(gen));
test("g1-matrix is registered", () => assert.equal(GENERATORS["g1-matrix"], gen));
test("g1-matrix D1 is a 2x2 grid with one gap", () => {
  for (let s = 1; s <= 50; s++) {
    const q = gen.make(makeRng(s), 1);
    assert.equal(q.meta.cells.length, 4);
    assert.equal(q.meta.cells.filter((c) => c === null).length, 1);
  }
});

test("g1-matrix D2: 3x3 Latin square with one gap; answer is the item missing from its row and column", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 2);
    const cells = q.meta.cells;
    assert.equal(cells.length, 9);
    assert.equal(cells.filter((c) => c === null).length, 1);
    const gap = cells.indexOf(null);
    const full = cells.map((c, i) => (i === gap ? q.optionKeys[q.answer] : c));
    const set = new Set(full);
    assert.equal(set.size, 3, `seed ${s}`);
    for (let i = 0; i < 3; i++) {
      assert.equal(new Set(full.slice(i * 3, i * 3 + 3)).size, 3, `row ${i}`);
      assert.equal(new Set([full[i], full[i + 3], full[i + 6]]).size, 3, `col ${i}`);
    }
  }
});

test("g1-matrix D2 options: the answer, the two other set items, and one outsider sharing a colour or shape", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 2);
    const inSet = new Set(q.meta.cells.filter(Boolean));
    const ans = q.optionKeys[q.answer];
    const others = q.optionKeys.filter((k) => k !== ans);
    const outsiders = others.filter((k) => !inSet.has(k));
    assert.equal(outsiders.length, 1, `seed ${s}: ${q.optionKeys}`);
    const [ok, oc] = outsiders[0].split("|"), [ak, ac] = ans.split("|");
    assert.ok(ok === ak || oc === ac, `outsider ${outsiders[0]} vs ${ans}`);
  }
});
