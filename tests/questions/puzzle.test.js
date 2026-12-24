import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { canTile } from "../../js/questions/puzzle.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-puzzle follows the generator rules", () => checkGenerator(gen));

test("canTile: known examples", () => {
  const rect = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]];
  const L = [[0, 0], [0, 1], [0, 2], [1, 2]];
  const domV = [[0, 0], [0, 1]], domH = [[0, 0], [1, 0]];
  assert.equal(canTile(rect, L, domV, { rotate: false }), true);
  assert.equal(canTile(rect, L, domH, { rotate: false }), false);
  assert.equal(canTile(rect, L, domH, { rotate: true }), true);
  const T4 = [[0, 0], [1, 0], [2, 0], [1, 1]];
  assert.equal(canTile(T4, domH, domV, { rotate: true }), false);
});

const connected = (cells) => {
  const set = new Set(cells.map(([x, y]) => `${x},${y}`));
  const seen = new Set([`${cells[0][0]},${cells[0][1]}`]);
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

test("g1-puzzle: same-size connected wholes; only the answer can be built from the two pieces", () => {
  for (const d of [1, 2]) {
    for (let s = 1; s <= 200; s++) {
      const q = gen.make(makeRng(s), d);
      const { a, b, wholes } = q.meta;
      assert.ok(a.length >= 2 && b.length >= 2);
      wholes.forEach((w) => {
        assert.equal(w.length, a.length + b.length, `D${d} s${s} size`);
        assert.ok(connected(w), `D${d} s${s} connected`);
      });
      wholes.forEach((w, i) => assert.equal(canTile(w, a, b, { rotate: true }), i === q.answer, `D${d} s${s} option ${i}`));
      const right = wholes[q.answer];
      if (d === 1) assert.equal(canTile(right, a, b, { rotate: false }), true, `D1 s${s} needs no turning`);
      else assert.equal(canTile(right, a, b, { rotate: false }), false, `D2 s${s} must need turning`);
    }
  }
});
