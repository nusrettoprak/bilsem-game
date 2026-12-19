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
