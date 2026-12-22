import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/progress.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

const KINDS = ["beads", "tri", "lines", "pie"];
const N = 400;

test("g1-progress follows the generator rules", () => checkGenerator(gen));

test("g1-progress: all four kinds appear at both levels; spoken prompt", () => {
  for (const d of [1, 2]) {
    const seen = {};
    for (let s = 1; s <= N; s++) {
      const q = gen.make(makeRng(s), d);
      assert.equal(q.prompt, "Soru işaretinin yerine hangisi gelmeli?");
      seen[q.meta.kind] = (seen[q.meta.kind] || 0) + 1;
    }
    for (const k of KINDS) assert.ok((seen[k] || 0) >= N * 0.15, `D${d} ${k}: ${seen[k]}`);
  }
});

const repeats = (r) => r.every((v, i) => i < 3 || v === r[i - 3]);
const mirrors = (r) => r.every((v, i) => v === r[5 - i]);

test("g1-progress beads: 6 rods, one '?'; exactly one filler fits, and only the level's rule", () => {
  for (const d of [1, 2]) for (let s = 1; s <= N; s++) {
    const q = gen.make(makeRng(s), d);
    if (q.meta.kind !== "beads") continue;
    const { rods } = q.meta;
    assert.equal(rods.length, 6);
    assert.equal(rods.filter((v) => v === null).length, 1);
    assert.deepEqual([...q.optionKeys].sort(), ["b1", "b2", "b3", "b4"]);
    const at = rods.indexOf(null);
    const fits = [1, 2, 3, 4].filter((v) => { const r = rods.map((x, i) => (i === at ? v : x)); return repeats(r) || mirrors(r); });
    assert.equal(fits.length, 1, `D${d} seed ${s}: ${rods}`);
    const full = rods.map((x, i) => (i === at ? fits[0] : x));
    assert.ok(d === 1 ? repeats(full) && !mirrors(full) : mirrors(full) && !repeats(full), `D${d} seed ${s}`);
    assert.equal(q.optionKeys[q.answer], `b${fits[0]}`);
  }
});

// İki özellikli seçenekler (ör. "4@45"): her seçeneğin diğerlerine uzaklık izi aynı olmalı.
const attrDist = (a, b) => a.split("@").filter((x, i) => x !== b.split("@")[i]).length;
const setDist = (a, b) => { const A = new Set(a.split(",")), B = new Set(b.split(",")); return [...A].filter((x) => !B.has(x)).length + [...B].filter((x) => !A.has(x)).length; };

test("g1-progress: options cannot be told apart by comparing them (equal distance prints)", () => {
  for (const d of [1, 2]) for (let s = 1; s <= N; s++) {
    const q = gen.make(makeRng(s), d);
    if (q.meta.kind === "beads") continue;
    const dist = q.meta.kind === "tri" ? setDist : attrDist;
    const k = q.optionKeys;
    const prints = k.map((a, i) => k.filter((_, j) => j !== i).map((b) => dist(a, b)).sort().join(","));
    assert.equal(new Set(prints).size, 1, `D${d} seed ${s} ${q.meta.kind}: ${k} → ${prints}`);
  }
});

test("g1-progress tri/lines/pie: the answer continues the shown change by the same step", () => {
  for (const d of [1, 2]) for (let s = 1; s <= N; s++) {
    const q = gen.make(makeRng(s), d);
    const { kind, frames } = q.meta;
    if (kind === "beads") continue;
    assert.equal(frames.length, 3);
    const ans = q.optionKeys[q.answer];
    if (kind === "lines") {
      const [a, b, c] = frames;
      assert.ok(Math.abs(b.n - a.n) === 1 && c.n - b.n === b.n - a.n);
      assert.ok(2 * c.n - b.n >= 1 && 2 * c.n - b.n <= 6);
      const turn = (b.a - a.a + 180) % 180;
      assert.equal(turn, d === 1 ? 0 : (c.a - b.a + 180) % 180);
      if (d === 2) assert.ok(turn === 45 || turn === 135);
      assert.equal(ans, `${2 * c.n - b.n}@${(c.a + turn) % 180}`);
    } else if (kind === "pie") {
      const step = frames[1].k - frames[0].k;
      assert.equal(Math.abs(step), d === 1 ? 1 : 2);
      assert.ok(frames.every((f, i) => i === 0 || f.k - frames[i - 1].k === step));
      assert.ok(frames.every((f) => f.side === frames[0].side));
      assert.equal(ans, `${frames[2].k + step}@${frames[0].side}`);
      assert.ok(frames[2].k + step >= 1 && frames[2].k + step <= 7);
    } else {
      const cells = frames.map((f) => f.split(",").filter(Boolean).map(Number));
      if (d === 1) {
        assert.ok(cells[1].length === cells[0].length + 1 && cells[2].length === cells[1].length + 1);
        assert.ok(cells[0].every((c) => cells[1].includes(c)) && cells[1].every((c) => cells[2].includes(c)));
        assert.equal(ans.split(",").length, cells[2].length + 1);
      } else {
        assert.ok(cells.every((c) => c.length === 1));
        assert.equal(ans.split(",").length, 1);
      }
    }
  }
});

test("g1-progress tri D1: only the answer is 'last frame plus one cell'", () => {
  for (let s = 1; s <= 2000; s++) {
    const q = gen.make(makeRng(s), 1);
    if (q.meta.kind !== "tri") continue;
    const last = q.meta.frames[2].split(",");
    const plusOne = q.optionKeys.filter((k) => { const c = k.split(","); return c.length === last.length + 1 && last.every((x) => c.includes(x)); });
    assert.deepEqual(plusOne, [q.optionKeys[q.answer]], `seed ${s}: ${q.optionKeys}`);
  }
});

test("g1-progress: pies both shrink and grow; lines both increase and decrease; enough different questions", () => {
  for (const d of [1, 2]) {
    const dirs = { pie: new Set(), lines: new Set() };
    const stems = new Set();
    let n = 0;
    for (let s = 1; s <= N; s++) {
      const q = gen.make(makeRng(s), d);
      n++; stems.add(q.stem.svg);
      const f = q.meta.frames;
      if (q.meta.kind === "pie") dirs.pie.add(Math.sign(f[1].k - f[0].k));
      if (q.meta.kind === "lines") dirs.lines.add(Math.sign(f[1].n - f[0].n));
    }
    assert.deepEqual([...dirs.pie].sort(), [-1, 1], `D${d} pie`);
    assert.deepEqual([...dirs.lines].sort(), [-1, 1], `D${d} lines`);
    assert.ok(stems.size >= n * 0.3, `D${d}: only ${stems.size} different pictures in ${n}`);
  }
});
