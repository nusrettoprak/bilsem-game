import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { mirrorHole, onFold, inFoldedHalf } from "../../js/questions/fold.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

const parse = (k) => (k === "" ? [] : k.split("|").map((h) => h.split(",").map(Number)));
const key = (cells) => [...new Set(cells.map(([r, c]) => `${r},${c}`))].sort().join("|");
const MIRRORS = {
  v: ([r, c]) => [r, 3 - c],
  h: ([r, c]) => [3 - r, c],
  d: ([r, c]) => [c, r],
  a: ([r, c]) => [3 - c, 3 - r],
};
const symmetric = (cells) => Object.values(MIRRORS).some((m) => key(cells) === key(cells.map(m)));

test("g1-fold follows the generator rules", () => checkGenerator(gen));

test("g1-fold: 4x4 grid; D1 one straight fold and 1 hole, D2 any fold and 2 holes", () => {
  for (const d of [1, 2]) {
    const folds = new Set();
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const { fold, holes } = q.meta;
      folds.add(fold);
      assert.equal(q.prompt, "Kâğıt açılınca nasıl görünür?");
      assert.equal(holes.length, d);
      for (const h of holes) {
        assert.ok(h.every((x) => x >= 0 && x <= 3));
        assert.ok(!onFold(fold, h), "hole on the fold line");
        assert.ok(inFoldedHalf(fold, h), "hole outside the folded half");
      }
      if (d === 1) assert.ok(fold === "v" || fold === "h");
      const answer = key([...holes, ...holes.map((h) => mirrorHole(fold, h))]);
      assert.equal(q.optionKeys[q.answer], answer);
      assert.equal(new Set(q.optionKeys).size, 4);
      assert.ok(q.optionKeys.includes(key(holes)), "one-side-only distractor missing");
    }
    if (d === 2) assert.deepEqual([...folds].sort(), ["a", "d", "h", "v"]);
  }
});

test("g1-fold: the answer is not the only symmetric option in at least 30% of questions", () => {
  for (const d of [1, 2]) {
    let shared = 0;
    for (let s = 1; s <= 500; s++) {
      const q = gen.make(makeRng(s), d);
      const others = q.optionKeys.filter((_, i) => i !== q.answer).map(parse);
      if (others.some(symmetric)) shared++;
    }
    assert.ok(shared >= 150, `d${d}: only ${shared}/500 have a symmetric distractor`);
  }
});
