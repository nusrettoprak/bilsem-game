import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTest, TEST_LENGTH } from "../js/engine/test-builder.js";
import { makeRng } from "../js/engine/rng.js";

function q(id, extra = {}) {
  return {
    id, type: "t", prompt: "Hangisi?",
    stem: { text: id },
    options: [{ text: "A" }, { text: "B" }, { text: "C" }, { text: "D" }],
    answer: 2, ...extra,
  };
}
const pool = (n) => Array.from({ length: n }, (_, i) => q(`q${i}`));

test("TEST_LENGTH is 10", () => assert.equal(TEST_LENGTH, 10));

test("returns exactly 10 questions from a pool of 25", () => {
  const out = buildTest({ id: "l", questions: pool(25) }, {}, { rng: makeRng(1) });
  assert.equal(out.length, 10);
  assert.equal(new Set(out.map((x) => x.id)).size, 10);
});

test("pool smaller than 10 repeats questions to reach 10", () => {
  const out = buildTest({ id: "l", questions: pool(3) }, {}, { rng: makeRng(2) });
  assert.equal(out.length, 10);
  assert.equal(new Set(out.map((x) => x.id)).size, 3);
});

test("prefers least-seen", () => {
  const qs = pool(12);
  const stats = {};
  qs.forEach((x, i) => (stats[x.id] = { seen: i < 10 ? 5 : 0, correct: 0 }));
  for (let s = 1; s <= 20; s++) {
    const ids = buildTest({ id: "l", questions: qs }, stats, { rng: makeRng(s) }).map((x) => x.id);
    assert.ok(ids.includes("q10") && ids.includes("q11"), `seed ${s}: ${ids}`);
  }
});

test("option shuffle keeps answer pointing at same option", () => {
  const orig = q("x", { options: [{ text: "A" }, { text: "B" }, { text: "C" }, { text: "D" }, { text: "E" }], answer: 3 });
  let moved = false;
  for (let s = 1; s <= 50; s++) {
    const [p] = buildTest({ id: "l", questions: [orig] }, {}, { rng: makeRng(s) });
    assert.deepEqual(p.options[p.answer], { text: "D" });
    if (p.answer !== 3) moved = true;
  }
  assert.ok(moved, "options should actually be shuffled for some seeds");
});

test("shuffleOptions:false keeps order", () => {
  const orig = q("x", { shuffleOptions: false });
  for (let s = 1; s <= 20; s++) {
    const [p] = buildTest({ id: "l", questions: [orig] }, {}, { rng: makeRng(s) });
    assert.deepEqual(p.options, orig.options);
    assert.equal(p.answer, 2);
  }
});

test("prepared question has statKey equal to its id for static questions", () => {
  const [p] = buildTest({ id: "l", questions: [q("abc")] }, {}, { rng: makeRng(1) });
  assert.equal(p.statKey, "abc");
});

test("generator items: id is \"<genId>#<seed>\", statKey is genId", () => {
  const gen = { id: "gen-a", make: (rng) => q("ignored", { stem: { text: String(rng()) } }) };
  const out = buildTest({ id: "l", generators: [gen] }, {}, { rng: makeRng(3) });
  assert.equal(out.length, 10);
  for (const p of out) {
    assert.match(p.id, /^gen-a#\d+$/);
    assert.equal(p.statKey, "gen-a");
  }
  assert.ok(new Set(out.map((p) => p.stem.text)).size > 1, "each generated item should be fresh");
});

test("fixed tests list is used when level.tests[testIndex] exists", () => {
  const gen = { id: "gen-a", make: () => q("g") };
  const level = { id: "l", questions: pool(5), generators: [gen], tests: [["q4", "gen-a", "q0"], ["q1"]] };
  const out = buildTest(level, {}, { rng: makeRng(1), testIndex: 0 });
  assert.equal(out.length, 10);
  assert.deepEqual(out.slice(0, 4).map((p) => p.statKey), ["q4", "gen-a", "q0", "q4"]);
  const out2 = buildTest(level, {}, { rng: makeRng(1), testIndex: 2 });
  assert.equal(out2.length, 10); // no fixed list for index 2 -> pool
});

test("empty level (no questions, no generators) throws Error(\"Seviyede soru yok\")", () => {
  assert.throws(() => buildTest({ id: "l" }, {}), { message: "Seviyede soru yok" });
});

test("makeRng is deterministic and in [0,1)", () => {
  const a = makeRng(7), b = makeRng(7);
  for (let i = 0; i < 100; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

// --- Havuz (pool) yolu ---
function fakeGen(id) {
  return {
    id, type: id, difficulties: [1, 2],
    make: (rng, d) => ({
      id: "x", type: id, prompt: "Hangisi?", stem: { text: String(rng()) },
      options: [{ text: "a" }, { text: "b" }, { text: "c" }, { text: "d" }],
      optionKeys: ["ka", "kb", "kc", "kd"], answer: 1, difficulty: d,
    }),
    check: () => 1,
  };
}
const A = fakeGen("g1-aaa"), B = fakeGen("g1-bbb"), C = fakeGen("g1-ccc");
const countKeys = (out) => out.reduce((m, q) => ((m[q.statKey] = (m[q.statKey] || 0) + 1), m), {});

test("pool: equal weights give 3 or 4 of each", () => {
  for (let s = 1; s <= 50; s++) {
    const out = buildTest({ id: "l", pool: [{ generator: A, difficulty: 1 }, { generator: B, difficulty: 1 }, { generator: C, difficulty: 1 }] }, {}, { rng: makeRng(s) });
    assert.equal(out.length, 10);
    for (const n of Object.values(countKeys(out))) assert.ok(n === 3 || n === 4, `seed ${s}`);
  }
});

test("pool: weights are respected within ±1 of quota", () => {
  const pool = [{ generator: A, difficulty: 1, weight: 1 }, { generator: B, difficulty: 1, weight: 1 }, { generator: C, difficulty: 1, weight: 0.5 }];
  for (let s = 1; s <= 50; s++) {
    const c = countKeys(buildTest({ id: "l", pool }, {}, { rng: makeRng(s) }));
    assert.ok(Math.abs(c["g1-aaa@1"] - 4) <= 1 && Math.abs(c["g1-bbb@1"] - 4) <= 1 && Math.abs(c["g1-ccc@1"] - 2) <= 1, JSON.stringify(c));
  }
});

test("pool: never two adjacent questions with the same stat key", () => {
  const pool = [{ generator: A, difficulty: 1, weight: 3 }, { generator: B, difficulty: 1 }, { generator: C, difficulty: 2, weight: 0.3 }];
  for (let s = 1; s <= 100; s++) {
    const keys = buildTest({ id: "l", pool }, {}, { rng: makeRng(s) }).map((q) => q.statKey);
    for (let i = 1; i < keys.length; i++) assert.notEqual(keys[i], keys[i - 1], `seed ${s}: ${keys}`);
    assert.equal(keys.filter((k) => k === "g1-aaa@1").length, 5, "heavy entry is capped at half");
  }
});

test("pool: single entry fills all 10", () => {
  const out = buildTest({ id: "l", pool: [{ generator: A, difficulty: 2 }] }, {}, { rng: makeRng(1) });
  assert.equal(out.length, 10);
  for (const q of out) assert.equal(q.statKey, "g1-aaa@2");
});

test("pool: id, statKey and difficulty format", () => {
  const out = buildTest({ id: "l", pool: [{ generator: A, difficulty: 2 }] }, {}, { rng: makeRng(4) });
  for (const q of out) {
    assert.match(q.id, /^g1-aaa@2#\d+$/);
    assert.equal(q.difficulty, 2);
  }
});

test("pool: optionKeys are shuffled together with options", () => {
  for (let s = 1; s <= 30; s++) {
    for (const q of buildTest({ id: "l", pool: [{ generator: A, difficulty: 1 }] }, {}, { rng: makeRng(s) })) {
      assert.equal(q.optionKeys[q.answer], "kb");
      assert.deepEqual(q.options[q.answer], { text: "b" });
      q.options.forEach((o, i) => assert.equal(q.optionKeys[i], "k" + o.text));
    }
  }
});

test("pool: leftover slot goes to the least-seen entry", () => {
  const pool = [{ generator: A, difficulty: 1 }, { generator: B, difficulty: 1 }, { generator: C, difficulty: 1 }];
  const stats = { "g1-aaa@1": { seen: 9, correct: 9 }, "g1-bbb@1": { seen: 9, correct: 9 }, "g1-ccc@1": { seen: 0, correct: 0 } };
  for (let s = 1; s <= 30; s++) assert.equal(countKeys(buildTest({ id: "l", pool }, stats, { rng: makeRng(s) }))["g1-ccc@1"], 4);
});

test("pool: stale phase-1 stats do not break building", () => {
  const stats = { "g1-l1-pattern-1": { seen: 3, correct: 1 }, "g1-l1-gen-pattern": { seen: 5, correct: 5 } };
  assert.equal(buildTest({ id: "g1-l1", pool: [{ generator: A, difficulty: 1 }, { generator: B, difficulty: 1 }] }, stats, { rng: makeRng(1) }).length, 10);
});

test("pool: entries limited to some tests appear only in those tests", () => {
  const level = {
    pool: [
      { generator: A, difficulty: 1, weight: 1 },
      { generator: B, difficulty: 1, weight: 1, tests: [0, 1] },
      { generator: B, difficulty: 2, weight: 1, tests: [2, 3] },
    ],
  };
  for (let s = 1; s <= 20; s++) {
    for (const t of [0, 1, 2, 3]) {
      const keys = Object.keys(countKeys(buildTest(level, {}, { rng: makeRng(s), testIndex: t })));
      assert.equal(keys.includes("g1-bbb@1"), t < 2, `test ${t}: ${keys}`);
      assert.equal(keys.includes("g1-bbb@2"), t >= 2, `test ${t}: ${keys}`);
    }
  }
});
