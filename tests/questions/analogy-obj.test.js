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

import { createHash } from "node:crypto";
import { MADE, NEAR_MADE } from "../../js/questions/analogy-obj.js";

test("g1-analogy-obj D1 output is unchanged for 200 seeds", () => {
  let s = "";
  for (let i = 1; i <= 200; i++) s += JSON.stringify(gen.make(makeRng(i), 1).optionKeys) + gen.make(makeRng(i), 1).stem.svg;
  assert.equal(createHash("sha1").update(s).digest("hex"), "bf7c983defa408aa6de3549257725bbcfcd20ac5");
});

test("g1-analogy-obj D2: only 'made from' pairs; no defensible distractor; another product is always among the options", () => {
  assert.deepEqual(MADE, [["tree", "pencil"], ["wheat", "bread"], ["sheep", "sweater"], ["cow", "milk"], ["chicken", "egg"], ["bee", "honey"]]);
  assert.deepEqual([...NEAR_MADE.cow].sort(), ["egg", "honey"]);
  const products = new Set(MADE.map((p) => p[1]));
  const seenC = new Set();
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 2);
    const { rel, a, b, c } = q.meta;
    seenC.add(c);
    assert.equal(rel, "made");
    assert.equal(q.prompt, "Hangisi bu ikiliye uyar?");
    assert.ok(MADE.some(([x, y]) => x === a && y === b));
    const answer = MADE.find(([x]) => x === c)[1];
    assert.equal(q.optionKeys[q.answer], answer);
    assert.equal(new Set(q.optionKeys).size, 4);
    const others = q.optionKeys.filter((_, i) => i !== q.answer);
    for (const k of others) {
      assert.ok(![a, b, c].includes(k), `${k} repeats the stem`);
      assert.ok(!(NEAR_MADE[c] || []).includes(k), `${c} ~ ${k} is defensible`);
    }
    assert.ok(others.some((k) => products.has(k)), "answer is the only product");
  }
  assert.equal(seenC.size, 6);
});
