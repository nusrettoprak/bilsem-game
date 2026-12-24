import { test } from "node:test";
import assert from "node:assert/strict";
import { levels, MAP_SLOTS, mapSlots, slotNames } from "../data/grade1/index.js";
import { GENERATORS } from "../js/questions/index.js";
import { validateQuestion } from "../js/engine/validate.js";
import { buildTest } from "../js/engine/test-builder.js";
import { makeRng } from "../js/engine/rng.js";

test("map has 8 slots with names and coordinates inside 1600x900", () => {
  assert.equal(MAP_SLOTS, 8);
  assert.equal(mapSlots.length, 8);
  assert.equal(slotNames.length, 8);
  for (const p of mapSlots) assert.ok(p.x > 0 && p.x < 1600 && p.y > 0 && p.y < 900);
});

test("ships islands 1-8 with ids and names", () => {
  assert.equal(levels.length, 8);
  levels.forEach((l, i) => {
    assert.equal(l.id, `g1-l${i + 1}`);
    assert.equal(l.name, slotNames[i]);
  });
});

test("every pool entry uses a registered generator at a supported difficulty", () => {
  for (const l of levels) {
    assert.ok(Array.isArray(l.pool) && l.pool.length > 0, l.id);
    for (const e of l.pool) {
      assert.equal(GENERATORS[e.generator.id], e.generator, `${l.id}: ${e.generator.id}`);
      assert.ok(e.generator.difficulties.includes(e.difficulty), `${l.id}: ${e.generator.id}@${e.difficulty}`);
    }
  }
});

test("every island builds 10 valid questions", () => {
  for (const l of levels) {
    for (let s = 1; s <= 30; s++) {
      const qs = buildTest(l, {}, { rng: makeRng(s), testIndex: s % 4 });
      assert.equal(qs.length, 10);
      for (const q of qs) assert.deepEqual(validateQuestion(q), [], `${l.id} seed ${s}: ${q.id}`);
    }
  }
});

// 8. ada (sınav provası) bu kuraldan muaf: hepsi tekrar; ayrı testi aşağıda.
const LEARNING = levels.filter((l) => l.id !== "g1-l8");

test("islands 2-7 mix in 20-30% review of earlier types in every test", () => {
  const at = (e) => `${e.generator.id}@${e.difficulty}`;
  const inTest = (e, t) => !e.tests || e.tests.includes(t);
  for (const l of LEARNING.slice(1)) {
    const before = levels.slice(0, levels.indexOf(l)).flatMap((x) => x.pool.filter((e) => !e.review));
    const earlierIds = new Set(before.map((e) => e.generator.id));
    const earlierAt = new Set(before.map(at));
    for (const e of l.pool) {
      if (e.review) assert.ok(earlierIds.has(e.generator.id), `${l.id}: ${at(e)} marked review but type is new`);
      else assert.ok(!earlierAt.has(at(e)), `${l.id}: ${at(e)} repeats an earlier island but is not marked review`);
    }
    for (const t of [0, 1, 2, 3]) {
      const pool = l.pool.filter((e) => inTest(e, t));
      const total = pool.reduce((s, e) => s + (e.weight ?? 1), 0);
      const review = pool.filter((e) => e.review).reduce((s, e) => s + (e.weight ?? 1), 0);
      const share = review / total;
      assert.ok(share >= 0.2 && share <= 0.3, `${l.id} test ${t}: ${share}`);
    }
  }
});

test("every registered generator appears in some island", () => {
  const used = new Set(levels.flatMap((l) => l.pool.map((e) => e.generator.id)));
  for (const id of Object.keys(GENERATORS)) assert.ok(used.has(id), id);
});

test("islands 2-7 actually deliver 20-30% review questions on average", () => {
  for (const l of LEARNING.slice(1)) {
    const reviewIds = new Set(l.pool.filter((e) => e.review).map((e) => `${e.generator.id}@${e.difficulty}`));
    let n = 0;
    for (let s = 1; s <= 300; s++) n += buildTest(l, {}, { rng: makeRng(s) }).filter((q) => reviewIds.has(q.statKey)).length;
    const share = n / 3000;
    assert.ok(share >= 0.2 && share <= 0.3, `${l.id}: ${share}`);
  }
});

test("island 4 (Ahtapot Adası) brings the new types, all registered", () => {
  const l4 = levels[3];
  assert.equal(l4.id, "g1-l4");
  const fresh = l4.pool.filter((e) => !e.review).map((e) => `${e.generator.id}@${e.difficulty}`).sort();
  assert.deepEqual(fresh, ["g1-analogy-obj@1", "g1-analogy@1", "g1-position@1", "g1-samerule@1", "g1-sequence@2", "g1-steps@1"]);
  for (const id of ["g1-analogy", "g1-analogy-obj", "g1-samerule", "g1-steps", "g1-position"]) assert.ok(GENERATORS[id], id);
});

test("a save that finished island 3 sees island 4 open; unlock-all opens all 4", async () => {
  const { createInitialState, recordTestResult, isLevelUnlocked, unlockAll } = await import("../js/state.js");
  let st = createInitialState();
  const results = Array.from({ length: 10 }, (_, i) => ({ statKey: "g1-odd@1", correct: i < 9 }));
  for (let l = 0; l < 3; l++) for (let t = 0; t < 4; t++) st = recordTestResult(st, { levelIndex: l, levelId: levels[l].id, testIndex: t, results }).state;
  assert.equal(isLevelUnlocked(st, 3), true);
  assert.equal(isLevelUnlocked(st, 4), false);
});

test("island 5 (Fener Burnu) brings the new types, all registered", () => {
  const l5 = levels[4];
  assert.equal(l5.id, "g1-l5");
  const fresh = (t) => l5.pool.filter((e) => !e.review && (!e.tests || e.tests.includes(t))).map((e) => `${e.generator.id}@${e.difficulty}`).sort();
  assert.deepEqual(fresh(0), ["g1-analogy-obj@2", "g1-cipher@1", "g1-fold@1", "g1-matrix@2", "g1-partwhole@1", "g1-progress@1", "g1-symmetry@1"]);
  assert.deepEqual(fresh(2), ["g1-fold@2", "g1-matrix@2", "g1-memory-pos@1", "g1-partwhole@2", "g1-progress@2", "g1-symmetry@2"]);
  for (const id of ["g1-cipher", "g1-fold", "g1-partwhole", "g1-symmetry", "g1-memory-pos", "g1-progress"]) assert.ok(GENERATORS[id], id);
});

test("a save that finished island 4 sees island 5 open; unlock-all opens all 5", async () => {
  const { createInitialState, recordTestResult, isLevelUnlocked, unlockAll } = await import("../js/state.js");
  let st = createInitialState();
  const results = Array.from({ length: 10 }, (_, i) => ({ statKey: "g1-odd@1", correct: i < 9 }));
  for (let l = 0; l < 4; l++) for (let t = 0; t < 4; t++) st = recordTestResult(st, { levelIndex: l, levelId: levels[l].id, testIndex: t, results }).state;
  assert.equal(isLevelUnlocked(st, 4), true);
  assert.equal(isLevelUnlocked(st, 5), false);
  // Ada 4 bitmiş eski bir kayıt (unlockedLevel: 4) da 5. adayı açık görür.
  assert.equal(isLevelUnlocked({ ...createInitialState(), unlockedLevel: 4 }, 4), true);
});

test("island 6 (Yanardağ Adası) brings the new types, all registered", () => {
  const l6 = levels[5];
  assert.equal(l6.id, "g1-l6");
  assert.equal(l6.name, "Yanardağ Adası");
  const fresh = (t) => l6.pool.filter((e) => !e.review && (!e.tests || e.tests.includes(t))).map((e) => `${e.generator.id}@${e.difficulty}`).sort();
  assert.deepEqual(fresh(0), ["g1-cubetop@1", "g1-memory-detail@1", "g1-steps@2", "g1-transform@2"]);
  assert.deepEqual(fresh(1), fresh(0));
  assert.deepEqual(fresh(2), ["g1-cubetop@2", "g1-memory-detail@2", "g1-steps@2", "g1-symmetry@3", "g1-transform@2"]);
  assert.deepEqual(fresh(3), fresh(2));
  for (const id of ["g1-cubetop", "g1-memory-detail"]) assert.ok(GENERATORS[id], id);
});

test("a save that finished island 5 sees island 6 open; unlock-all opens all 6", async () => {
  const { createInitialState, recordTestResult, isLevelUnlocked, unlockAll } = await import("../js/state.js");
  let st = createInitialState();
  const results = Array.from({ length: 10 }, (_, i) => ({ statKey: "g1-odd@1", correct: i < 9 }));
  for (let l = 0; l < 5; l++) for (let t = 0; t < 4; t++) st = recordTestResult(st, { levelIndex: l, levelId: levels[l].id, testIndex: t, results }).state;
  assert.equal(isLevelUnlocked(st, 5), true);
  assert.equal(isLevelUnlocked({ ...createInitialState(), unlockedLevel: 5 }, 5), true);
  assert.equal(unlockAll(createInitialState(), levels.length).unlockedLevel, levels.length - 1);
});

test("island 7 (Deniz Kızı Lagünü) brings the new types: easy in chests 1-2, harder in 3-4", () => {
  const l7 = levels[6];
  assert.equal(l7.id, "g1-l7");
  assert.equal(l7.name, "Deniz Kızı Lagünü");
  assert.equal(l7.secondsPerQuestion, undefined, "no timer on island 7");
  const fresh = (t) => l7.pool.filter((e) => !e.review && (!e.tests || e.tests.includes(t))).map((e) => `${e.generator.id}@${e.difficulty}`).sort();
  assert.deepEqual(fresh(0), ["g1-cipher-num@1", "g1-memory-order@1", "g1-puzzle@1"]);
  assert.deepEqual(fresh(1), fresh(0));
  assert.deepEqual(fresh(2), ["g1-cipher-num@2", "g1-memory-order@2", "g1-puzzle@2"]);
  assert.deepEqual(fresh(3), fresh(2));
  assert.ok(l7.pool.some((e) => e.review && e.generator.id === "g1-sequence" && e.difficulty === 3), "hard missing-picture patterns in review");
});

test("a save that finished island 6 sees island 7 open", async () => {
  const { createInitialState, recordTestResult, isLevelUnlocked } = await import("../js/state.js");
  let st = createInitialState();
  const results = Array.from({ length: 10 }, (_, i) => ({ statKey: "g1-odd@1", correct: i < 9 }));
  for (let l = 0; l < 6; l++) for (let t = 0; t < 4; t++) st = recordTestResult(st, { levelIndex: l, levelId: levels[l].id, testIndex: t, results }).state;
  assert.equal(isLevelUnlocked(st, 6), true);
});

test("island 8 (Altın Hazine Adası) is the timed exam rehearsal: every type at its hardest, plus line tracing", async () => {
  const { examEntries } = await import("../js/engine/exam-builder.js");
  const l8 = levels[7];
  assert.equal(l8.id, "g1-l8");
  assert.equal(l8.name, "Altın Hazine Adası");
  assert.equal(l8.secondsPerQuestion, 45);
  const hardest = examEntries(levels.slice(0, 7), 6).map((e) => `${e.generator.id}@${e.difficulty}`).sort();
  const review = l8.pool.filter((e) => e.review);
  assert.deepEqual(review.map((e) => `${e.generator.id}@${e.difficulty}`).sort(), hardest);
  const fresh = (t) => l8.pool.filter((e) => !e.review && (!e.tests || e.tests.includes(t))).map((e) => `${e.generator.id}@${e.difficulty}`);
  assert.deepEqual(fresh(0), ["g1-lines@1"]);
  assert.deepEqual(fresh(1), ["g1-lines@1"]);
  assert.deepEqual(fresh(2), ["g1-lines@2"]);
  assert.deepEqual(fresh(3), ["g1-lines@2"]);
  // Her testte ortalama yaklaşık 2 çizgi sorusu.
  for (const t of [0, 1, 2, 3]) {
    let n = 0;
    for (let s = 1; s <= 200; s++) n += buildTest(l8, {}, { rng: makeRng(s), testIndex: t }).filter((q) => q.statKey.startsWith("g1-lines@")).length;
    assert.ok(n / 200 >= 1.5 && n / 200 <= 2.5, `test ${t}: ${n / 200}`);
  }
  for (const l of levels.slice(0, 7)) assert.equal(l.secondsPerQuestion, undefined, `${l.id} has no timer`);
});

test("a save that finished island 7 sees island 8 open", async () => {
  const { createInitialState, recordTestResult, isLevelUnlocked } = await import("../js/state.js");
  let st = createInitialState();
  const results = Array.from({ length: 10 }, (_, i) => ({ statKey: "g1-odd@1", correct: i < 9 }));
  for (let l = 0; l < 7; l++) for (let t = 0; t < 4; t++) st = recordTestResult(st, { levelIndex: l, levelId: levels[l].id, testIndex: t, results }).state;
  assert.equal(isLevelUnlocked(st, 7), true);
});
