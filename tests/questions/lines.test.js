import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/lines.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";
import { ICON_TR } from "../../js/icons.js";

test("g1-lines follows the generator rules", () => checkGenerator(gen));

const isPerm = (p) => p.length === 4 && [...p].sort().join() === "0,1,2,3";
const cap = (s) => s[0].toLocaleUpperCase("tr") + s.slice(1);

for (const d of [1, 2]) {
  test(`g1-lines D${d}: answer is the chest the asked character's line reaches`, () => {
    const answerSlots = new Set();
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const { perm, asked, ends, starts, ys, crossings } = q.meta;
      assert.ok(isPerm(perm), JSON.stringify(perm));
      assert.equal(q.optionKeys[q.answer], ends[perm[asked]]);
      assert.deepEqual([...q.optionKeys].sort(), [...ends].sort(), "options are the four chest marks");
      assert.equal(new Set(ends).size, 4);
      assert.equal(new Set(starts).size, 4);
      if (perm[asked] === asked) assert.ok(q.meta.askedCrossings >= 2, "straight across only after the line has wandered off and back");
      assert.equal(q.prompt, `${cap(ICON_TR[starts[asked]])} hangi şekle ulaşır?`);
      // every column keeps the lines at least 18 px apart
      for (const col of ys) {
        const v = [...col].sort((a, b) => a - b);
        for (let i = 1; i < v.length; i++) assert.ok(v[i] - v[i - 1] >= 18, JSON.stringify(col));
      }
      if (d === 1) assert.ok(crossings >= 1 && crossings <= 3, `D1 crossings ${crossings}`);
      else assert.ok(crossings >= 4, `D2 crossings ${crossings}`);
      answerSlots.add(perm[asked]);
    }
    assert.equal(answerSlots.size, 4, "the answer can be any chest");
  });
}

test("g1-lines: all trails share one colour, so colour gives nothing away", () => {
  for (let s = 1; s <= 50; s++) {
    const svg = gen.make(makeRng(s), 2).stem.svg;
    const colours = new Set([...svg.matchAll(/<path class="trail"[^>]*stroke="([^"]+)"/g)].map((m) => m[1]));
    assert.equal(colours.size, 1, [...colours].join());
    assert.equal((svg.match(/<path class="trail"/g) || []).length, 4);
  }
});

test("g1-lines: the start row alone does not give the answer away", () => {
  for (const d of [1, 2]) {
    const counts = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
    let straight = 0;
    for (let s = 1; s <= 2000; s++) {
      const q = gen.make(makeRng(s), d);
      const { perm, asked } = q.meta;
      counts[asked][perm[asked]]++;
      if (perm[asked] === asked) straight++;
    }
    for (let row = 0; row < 4; row++) {
      const total = counts[row].reduce((a, b) => a + b, 0);
      const best = Math.max(...counts[row]) / total;
      assert.ok(best <= 0.4, `D${d} row ${row}: best fixed guess wins ${best.toFixed(2)} (${counts[row]})`);
    }
    assert.ok(straight > 0, `D${d}: straight-across answers happen too`);
  }
});
