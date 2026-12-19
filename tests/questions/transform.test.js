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

import { createHash } from "node:crypto";
import { mirror } from "../../js/questions/transform.js";

test("g1-transform D1 output is unchanged for 200 seeds", () => {
  const h = createHash("sha1");
  for (let s = 1; s <= 200; s++) h.update(JSON.stringify(gen.make(makeRng(s), 1)));
  assert.equal(h.digest("hex"), "28079ee6123776385714c9a3e786dba695d86935");
});

test("g1-transform D2: mirror image; options are {figure, mirror} x {as is, turned 180°}", () => {
  const keyCells = (k) => k.split(";").map((p) => p.split(",").map(Number));
  const names = new Set();
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 2);
    assert.equal(q.prompt, "Aynada nasıl görünür?");
    assert.match(q.stem.svg, /stroke-dasharray/, "mirror line missing");
    const stem = q.meta.stemCells;
    assert.ok(Object.values(FIGURES).some((f) => orientations(f).includes(cellsKey(stem))));
    names.add(orientations(stem).sort()[0]);
    const m = cellsKey(mirror(stem));
    const want = [cellsKey(stem), m, cellsKey(rot(stem, 2)), cellsKey(rot(mirror(stem), 2))].sort();
    assert.deepEqual([...q.optionKeys].sort(), want, `seed ${s}`);
    assert.equal(q.optionKeys.filter((k) => k === m).length, 1);
    assert.equal(q.optionKeys[q.answer], m);
    // Uzaklık izi: doğru cevabın izi başka bir seçenekte de var.
    const diff = (a, b) => { const A = new Set(a.split(";")), B = new Set(b.split(";")); return [...A].filter((x) => !B.has(x)).length + [...B].filter((x) => !A.has(x)).length; };
    const prints = q.optionKeys.map((a, i) => q.optionKeys.filter((_, j) => j !== i).map((b) => diff(a, b)).sort((x, y) => x - y).join(","));
    assert.ok(prints.filter((p) => p === prints[q.answer]).length >= 2, `seed ${s}: answer stands out`);
    keyCells(m);
  }
  assert.equal(names.size, 5, "all figures should appear");
});
