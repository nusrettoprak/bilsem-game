import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { norm, rotations, parseCells } from "../../js/questions/partwhole.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

const fits = (cells, hole, d) => (d === 1 ? [norm(cells)] : rotations(cells)).includes(norm(hole));
const connected = (cells) => {
  const set = new Set(cells.map((c) => c.join(",")));
  const seen = new Set([cells[0].join(",")]);
  const stack = [cells[0]];
  while (stack.length) {
    const [x, y] = stack.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (set.has(k) && !seen.has(k)) { seen.add(k); stack.push([x + dx, y + dy]); }
    }
  }
  return seen.size === cells.length;
};

test("g1-partwhole follows the generator rules", () => checkGenerator(gen));

test("g1-partwhole: hole in a 4x4 square, D1 3 cells, D2 4-5 cells; exactly one option fits", () => {
  for (const d of [1, 2]) {
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const { hole } = q.meta;
      assert.equal(q.prompt, "Hangi parça boşluğu tamamlar?");
      assert.ok(hole.every(([x, y]) => x >= 0 && x <= 3 && y >= 0 && y <= 3));
      assert.ok(connected(hole));
      if (d === 1) assert.equal(hole.length, 3);
      else assert.ok(hole.length === 4 || hole.length === 5);
      const pieces = q.optionKeys.map(parseCells);
      pieces.forEach((p) => assert.ok(connected(p)));
      assert.equal(new Set(q.optionKeys).size, 4);
      const fitting = pieces.map((p, i) => (fits(p, hole, d) ? i : -1)).filter((i) => i >= 0);
      assert.deepEqual(fitting, [q.answer]);
      // Kestirme: doğru cevapla aynı sayıda kareden oluşan en az 2 seçenek.
      assert.ok(pieces.filter((p) => p.length === hole.length).length >= 2);
      if (d === 1) {
        assert.equal(norm(pieces[q.answer]), norm(hole), "D1 answer is shown the way the hole lies");
      } else {
        assert.notEqual(norm(pieces[q.answer]), norm(hole), "D2 answer must be shown rotated");
      }
    }
  }
});

test("g1-partwhole D1: no distractor fits the hole even after turning it (D2 on the same island allows turning)", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 1);
    q.optionKeys.forEach((k, i) => {
      if (i !== q.answer) assert.ok(!rotations(parseCells(k)).includes(norm(q.meta.hole)), `seed ${s}: ${k} fits after a turn`);
    });
  }
});
