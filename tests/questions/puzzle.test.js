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

// Testin kendi yardımcıları (üreteçten bağımsız).
const nrm = (cs) => {
  const mx = Math.min(...cs.map((c) => c[0])), my = Math.min(...cs.map((c) => c[1]));
  return cs.map(([x, y]) => [x - mx, y - my]).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
};
const key = (cs) => nrm(cs).map((c) => c.join(",")).join(" ");
const turns = (cs) => { const out = [nrm(cs)]; for (let i = 0; i < 3; i++) out.push(nrm(out[i].map(([x, y]) => [-y, x]))); return out; };
const all8 = (cs) => [...turns(cs), ...turns(cs.map(([x, y]) => [-x, y]))];
const canonTurn = (cs) => turns(cs).map(key).sort()[0];
function oneMoveVariants(cs) {
  const out = new Set();
  for (let i = 0; i < cs.length; i++) {
    const rest = cs.filter((_, j) => j !== i);
    const set = new Set(rest.map((c) => c.join(",")));
    for (const [x, y] of rest) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const c = [x + dx, y + dy];
      if (!set.has(c.join(","))) out.add(canonTurn([...rest, c]));
    }
  }
  return out;
}

test("g1-puzzle: no wrong option can be built even by flipping a piece over", () => {
  for (const d of [1, 2]) for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), d);
    const { a, b, wholes } = q.meta;
    wholes.forEach((w, i) => {
      if (i === q.answer) return;
      const built = all8(a).some((oa) => all8(b).some((ob) => canTile(w, oa, ob, { rotate: false })));
      assert.equal(built, false, `D${d} s${s} option ${i} buildable with flips`);
    });
  }
});

test("g1-puzzle: every whole fits 4 wide x 3 tall (height gives nothing away)", () => {
  for (const d of [1, 2]) for (let s = 1; s <= 300; s++) {
    for (const w of gen.make(makeRng(s), d).meta.wholes) {
      assert.ok(Math.max(...w.map((c) => c[0])) <= 3 && Math.max(...w.map((c) => c[1])) <= 2, `D${d} s${s}`);
    }
  }
});

test("g1-puzzle: picking the option most (or least) like the others does not beat 33%", () => {
  for (const d of [1, 2]) {
    let score = 0, least = 0;
    const N = 400;
    for (let s = 1; s <= N; s++) {
      const q = gen.make(makeRng(s), d);
      const near = q.meta.wholes.map((w) => oneMoveVariants(w));
      const canon = q.meta.wholes.map(canonTurn);
      const count = canon.map((_, i) => canon.filter((c, j) => j !== i && near[i].has(c)).length);
      const best = Math.max(...count);
      const top = count.map((c, i) => (c === best ? i : -1)).filter((i) => i >= 0);
      if (top.includes(q.answer)) score += 1 / top.length;
      const low = Math.min(...count);
      const bottom = count.map((c, i) => (c === low ? i : -1)).filter((i) => i >= 0);
      if (bottom.includes(q.answer)) least += 1 / bottom.length;
    }
    assert.ok(score / N <= 0.3, `D${d}: central guess wins ${(100 * score / N).toFixed(1)}%`);
    assert.ok(least / N <= 0.33, `D${d}: odd-one-out guess wins ${(100 * least / N).toFixed(1)}%`);
  }
});
