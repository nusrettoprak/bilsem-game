import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { RELATIONS } from "../../js/questions/analogy-obj.js";
import { ICON_NAMES } from "../../js/icons.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

const PAIRS = Object.values(RELATIONS).flat();
const related = (x, y) => PAIRS.some(([p, q]) => (p === x && q === y) || (p === y && q === x));
const B_SIDE = new Set(PAIRS.map((p) => p[1]));

test("g1-analogy-obj follows the generator rules", () => checkGenerator(gen));

test("g1-analogy-obj: relation table uses existing icons, each relation has 2+ pairs", () => {
  for (const [rel, pairs] of Object.entries(RELATIONS)) {
    assert.ok(pairs.length >= 2, rel);
    for (const [a, b] of pairs) assert.ok(ICON_NAMES.includes(a) && ICON_NAMES.includes(b), `${a}-${b}`);
  }
});

test("g1-analogy-obj: no distractor is related to C, or is A, B or C", () => {
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 1);
    const { a, b, c } = q.meta;
    q.optionKeys.forEach((k, i) => {
      if (i === q.answer) { assert.ok(related(c, k)); return; }
      assert.ok(![a, b, c].includes(k), `${k} repeats the stem`);
      assert.ok(!related(c, k), `${c} ~ ${k} is a second defensible answer`);
    });
  }
});

test("g1-analogy-obj: answer is not the only 'partner' object among options", () => {
  let giveaway = 0;
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 1);
    if (q.optionKeys.filter((k) => B_SIDE.has(k)).length === 1) giveaway++;
  }
  assert.equal(giveaway, 0);
});
test("analogy-obj is registered", async () => { const { GENERATORS } = await import("../../js/questions/index.js"); assert.equal(GENERATORS[gen.id], gen); });

test("g1-analogy-obj: no 'everyday' second answer (cat-bird, cat-aquarium, dog-ball...)", async () => {
  const { NEAR } = await import("../../js/questions/analogy-obj.js");
  assert.ok(NEAR.cat.includes("bird") && NEAR.cat.includes("bowl"));
  for (let s = 1; s <= 3000; s++) {
    const q = gen.make(makeRng(s), 1);
    q.optionKeys.forEach((k, i) => {
      if (i !== q.answer) assert.ok(!(NEAR[q.meta.c] || []).includes(k), `seed ${s}: ${q.meta.c} ~ ${k}`);
    });
  }
});
