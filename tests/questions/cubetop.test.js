import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/cubetop.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

const parse = (k) => k.split("|").map((p) => p.split(",").map(Number));
const norm = (cells) => {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => `${x - mx},${y - my}`).sort().join("|");
};
const D4 = [([x, y]) => [x, y], ([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x],
  ([x, y]) => [-x, y], ([x, y]) => [x, -y], ([x, y]) => [y, x], ([x, y]) => [-y, -x]];
const images = (cells) => new Set(D4.map((f) => norm(cells.map(f))));
const footprintOf = (cubes) => norm([...new Set(cubes.map((c) => `${c.x},${c.y}`))].map((s) => s.split(",").map(Number)));
const heightAt = (cubes, x, y) => cubes.filter((c) => c.x === x && c.y === y).length;

test("g1-cubetop follows the generator rules", () => checkGenerator(gen));

test("g1-cubetop: monotone structure; D1 ≤2x3 footprint, 3-6 cubes; D2 up to 3x3, 6-12 cubes", () => {
  for (const d of [1, 2]) {
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const { cubes } = q.meta;
      assert.equal(q.prompt, "Bu yapıya yukarıdan bakınca hangisini görürsün?");
      const W = Math.max(...cubes.map((c) => c.x)) + 1, D = Math.max(...cubes.map((c) => c.y)) + 1;
      for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
        assert.ok(heightAt(cubes, x, y) >= heightAt(cubes, x + 1, y), `seed ${s} not monotone in x`);
        assert.ok(heightAt(cubes, x, y) >= heightAt(cubes, x, y + 1), `seed ${s} not monotone in y`);
      }
      if (d === 1) {
        assert.ok(Math.min(W, D) <= 2 && Math.max(W, D) <= 3, `seed ${s}: ${W}x${D}`);
        assert.ok(cubes.length >= 3 && cubes.length <= 6);
      } else {
        assert.ok(W <= 3 && D <= 3);
        assert.ok(cubes.length >= 6 && cubes.length <= 12);
      }
    }
  }
});

test("g1-cubetop: answer is the footprint; no other option is a turn or mirror of it", () => {
  for (const d of [1, 2]) {
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const fp = footprintOf(q.meta.cubes);
      const imgs = images(parse(fp));
      assert.equal(q.optionKeys[q.answer], norm(parse(fp).map(D4[q.meta.turn])));
      if (d === 1) assert.ok([0, 6].includes(q.meta.turn), "D1 only as-is or across");
      q.optionKeys.forEach((k, i) => {
        if (i !== q.answer) assert.ok(!imgs.has(norm(parse(k))), `D${d} seed ${s}: ${k} is a turn/mirror of ${fp}`);
      });
    }
  }
});

test("g1-cubetop: cell count does not give the answer away; front view is a common distractor", () => {
  for (const d of [1, 2]) {
    let front = 0;
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const n = parse(q.optionKeys[q.answer]).length;
      const same = q.optionKeys.filter((k) => parse(k).length === n).length;
      assert.ok(same >= 2, `D${d} seed ${s}: only the answer has ${n} cells`);
      const { cubes } = q.meta;
      const W = Math.max(...cubes.map((c) => c.x)) + 1;
      const fv = norm(Array.from({ length: W }, (_, x) => Math.max(...cubes.filter((c) => c.x === x).map((c) => c.z + 1)))
        .flatMap((h, x) => Array.from({ length: h }, (_, r) => [x, r])).map(D4[q.meta.turn]));
      if (q.optionKeys.includes(fv)) front++;
    }
    assert.ok(front >= 120, `D${d}: front view only in ${front}/300`);
  }
});

test("g1-cubetop: square counts form two pairs and no two options are turns/mirrors of each other", () => {
  for (const d of [1, 2]) {
    for (let s = 1; s <= 400; s++) {
      const q = gen.make(makeRng(s), d);
      const counts = q.optionKeys.map((k) => parse(k).length).sort((a, b) => a - b);
      assert.ok(counts[0] === counts[1] && counts[2] === counts[3] && counts[1] !== counts[2], `D${d} seed ${s}: counts ${counts}`);
      const classes = q.optionKeys.map((k) => [...images(parse(k))].sort()[0]);
      assert.equal(new Set(classes).size, 4, `D${d} seed ${s}: two options are the same shape turned`);
    }
  }
});

test("g1-cubetop: the answer is never the single option most like all the others", () => {
  const diff = (a, b) => { const A = new Set(a.split("|")), B = new Set(b.split("|")); return [...A].filter((x) => !B.has(x)).length + [...B].filter((x) => !A.has(x)).length; };
  for (const d of [1, 2]) for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), d);
    const sums = q.optionKeys.map((a) => q.optionKeys.reduce((t, b) => t + diff(a, b), 0));
    const min = Math.min(...sums);
    const best = sums.map((v, i) => (v === min ? i : -1)).filter((i) => i >= 0);
    assert.ok(!(best.length === 1 && best[0] === q.answer), `D${d} seed ${s}`);
  }
});

test("g1-cubetop: enough different questions (structure + options) at both levels", () => {
  for (const [d, min] of [[1, 80], [2, 200]]) {
    const seen = new Set();
    for (let s = 1; s <= 400; s++) {
      const q = gen.make(makeRng(s), d);
      seen.add(q.meta.cubes.map((c) => `${c.x}${c.y}${c.z}`).sort().join(" ") + "|" + [...q.optionKeys].sort().join("/"));
    }
    assert.ok(seen.size >= min, `D${d}: only ${seen.size} different questions`);
  }
});
