import { test } from "node:test";
import assert from "node:assert/strict";
import { createSession } from "../js/engine/session.js";

const qs = Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, statKey: `k${i}`, answer: 1, options: [{}, {}, {}] }));

test("answer then next advances", () => {
  const s = createSession(qs);
  assert.equal(s.index(), 0);
  assert.equal(s.current().id, "q0");
  assert.deepEqual(s.answer(1), { correct: true, correctIndex: 1 });
  assert.equal(s.next(), true);
  assert.equal(s.index(), 1);
  assert.equal(s.current().id, "q1");
});

test("wrong answer reports correctIndex", () => {
  const s = createSession(qs);
  assert.deepEqual(s.answer(0), { correct: false, correctIndex: 1 });
});

test("session ignores second answer before next()", () => {
  const s = createSession(qs);
  s.answer(0);
  assert.equal(s.answer(1), null);
  assert.deepEqual(s.results(), [{ statKey: "k0", correct: false }]);
  assert.equal(s.correctCount(), 0);
});

test("next() without answer does nothing", () => {
  const s = createSession(qs);
  assert.equal(s.next(), true);
  assert.equal(s.index(), 0);
  assert.deepEqual(s.results(), []);
});

test("after 10 answers isDone and results has 10 entries with statKeys", () => {
  const s = createSession(qs);
  for (let i = 0; i < 10; i++) {
    assert.equal(s.isDone(), false);
    s.answer(i % 2);
    const more = s.next();
    assert.equal(more, i < 9);
  }
  assert.equal(s.isDone(), true);
  assert.equal(s.current(), null);
  assert.equal(s.results().length, 10);
  assert.deepEqual(s.results().map((r) => r.statKey), qs.map((q) => q.statKey));
  assert.equal(s.correctCount(), 5);
  assert.equal(s.answer(1), null);
});

test("a timed-out answer (-1) counts as wrong and reveals the right option", () => {
  const s = createSession([{ statKey: "a", answer: 2 }, { statKey: "b", answer: 0 }]);
  const r = s.answer(-1);
  assert.deepEqual(r, { correct: false, correctIndex: 2 });
  assert.equal(s.answer(2), null, "a late tap after the timeout is ignored");
  assert.deepEqual(s.results(), [{ statKey: "a", correct: false }]);
});
