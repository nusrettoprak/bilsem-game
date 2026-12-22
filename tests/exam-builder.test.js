import { test } from "node:test";
import assert from "node:assert/strict";
import { EXAM_LENGTH, examEntries, buildExam } from "../js/engine/exam-builder.js";
import { makeRng } from "../js/engine/rng.js";
import { levels } from "../data/grade1/index.js";

const ids = (es) => es.map((e) => e.generator.id).sort();
const typeOf = (q) => q.statKey.split("@")[0];

test("exam: entries come only from unlocked islands, one per type", () => {
  assert.deepEqual(ids(examEntries(levels, 0)), ["g1-count", "g1-odd", "g1-sequence"]);
  const all = examEntries(levels, 5);
  assert.equal(new Set(ids(all)).size, all.length);
});

test("exam: each type at the highest difficulty reached on unlocked islands", () => {
  const d = (u, id) => examEntries(levels, u).find((e) => e.generator.id === id)?.difficulty;
  assert.equal(d(0, "g1-sequence"), 1);
  assert.equal(d(3, "g1-sequence"), 2);
  assert.equal(d(3, "g1-cubes"), 3);
});

test("exam: unlocked level beyond the data does not crash", () => {
  assert.equal(examEntries(levels, 99).length, examEntries(levels, levels.length - 1).length);
  assert.equal(buildExam(levels, 99, { rng: makeRng(1) }).length, EXAM_LENGTH);
});

test("exam: 30 questions, types balanced, no type twice in a row, valid answers", () => {
  for (const u of [0, 2, 5]) {
    for (let s = 1; s <= 30; s++) {
      const qs = buildExam(levels, u, { rng: makeRng(s) });
      assert.equal(qs.length, EXAM_LENGTH);
      const n = {};
      for (const q of qs) n[typeOf(q)] = (n[typeOf(q)] || 0) + 1;
      const c = Object.values(n);
      assert.ok(Math.max(...c) - Math.min(...c) <= 1, `u${u} s${s} unbalanced ${JSON.stringify(n)}`);
      for (let i = 1; i < qs.length; i++) assert.notEqual(typeOf(qs[i]), typeOf(qs[i - 1]), `u${u} s${s} repeat at ${i}`);
      for (const q of qs) assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
    }
  }
});

test("exam: same seed gives the same exam", () => {
  const a = buildExam(levels, 5, { rng: makeRng(7) }).map((q) => q.id);
  const b = buildExam(levels, 5, { rng: makeRng(7) }).map((q) => q.id);
  assert.deepEqual(a, b);
});

test("exam: no identical question twice in one exam", () => {
  for (let s = 1; s <= 20; s++) {
    const qs = buildExam(levels, 0, { rng: makeRng(s) });
    const keys = qs.map((q) => q.statKey + JSON.stringify(q.meta ?? q.stem) + [...(q.optionKeys || [])].sort().join("/"));
    assert.equal(new Set(keys).size, keys.length, `seed ${s}`);
  }
});
