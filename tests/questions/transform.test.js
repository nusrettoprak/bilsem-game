import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { FIGURES, orientations } from "../../js/questions/transform.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";

test("g1-transform follows the generator rules", () => checkGenerator(gen));
test("g1-transform is registered", () => assert.equal(GENERATORS["g1-transform"], gen));
test("every figure is chiral with no symmetry (8 distinct orientations)", () => {
  for (const [name, cells] of Object.entries(FIGURES)) assert.equal(new Set(orientations(cells)).size, 8, name);
});
import { makeRng } from "../../js/engine/rng.js";
import { rot, cellsKey } from "../../js/questions/transform.js";

test("g1-transform: the answer is not the lone odd-one-out among the options", () => {
  const keyCells = (k) => k.split(";").map((p) => p.split(",").map(Number));
  const rotClass = (k) => [0, 1, 2, 3].map((t) => cellsKey(rot(keyCells(k), t))).sort()[0];
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 1);
    const cls = q.optionKeys.map(rotClass);
    const unique = cls.map((c, i) => cls.filter((x) => x === c).length === 1 ? i : -1).filter((i) => i >= 0);
    assert.ok(!(unique.length === 1 && unique[0] === q.answer), `seed ${s}: answer is the only different shape`);
  }
});
