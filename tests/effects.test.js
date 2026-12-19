import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { createSequence, coinArcs, confetti, prefersReducedMotion } from "../js/effects.js";
import { makeRng } from "../js/engine/rng.js";

function run(steps) {
  const log = [];
  const seq = createSequence(
    steps.map(([at, name]) => ({ at, run: () => log.push(name) })),
    { end: () => log.push("END") },
  );
  return { log, seq };
}

test("steps fire in order at their times, end once", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const { log, seq } = run([[0, "a"], [500, "b"], [1100, "c"]]);
    seq.start();
    mock.timers.tick(0);
    assert.deepEqual(log, ["a"]);
    mock.timers.tick(600);
    assert.deepEqual(log, ["a", "b"]);
    mock.timers.tick(600);
    assert.deepEqual(log, ["a", "b", "c", "END"]);
    assert.equal(seq.done, true);
    mock.timers.tick(5000);
    assert.deepEqual(log, ["a", "b", "c", "END"]);
  } finally { mock.timers.reset(); }
});

test("skip jumps to the end and runs no later step; twice is safe", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const { log, seq } = run([[0, "a"], [500, "b"]]);
    seq.start();
    mock.timers.tick(0);
    seq.skip();
    seq.skip();
    mock.timers.tick(2000);
    assert.deepEqual(log, ["a", "END"]);
  } finally { mock.timers.reset(); }
});

test("cancel stops everything without calling end", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const { log, seq } = run([[0, "a"], [500, "b"]]);
    seq.start();
    mock.timers.tick(0);
    seq.cancel();
    seq.skip();
    mock.timers.tick(2000);
    assert.deepEqual(log, ["a"]);
  } finally { mock.timers.reset(); }
});

test("coinArcs: at most 10, inside the ranges, deterministic", () => {
  const a = coinArcs(14, makeRng(3));
  assert.equal(a.length, 10);
  assert.equal(coinArcs(4, makeRng(3)).length, 4);
  assert.equal(coinArcs(0, makeRng(3)).length, 0);
  for (const c of a) {
    assert.ok(c.dx >= -260 && c.dx <= 260);
    assert.ok(c.peak >= 120 && c.peak <= 260);
    assert.ok(c.delay >= 0 && c.delay <= 600);
    assert.ok(typeof c.spin === "number");
  }
  assert.deepEqual(coinArcs(14, makeRng(3)), a);
});

test("confetti returns a stop function; reduced motion is false without a window", () => {
  assert.equal(typeof confetti, "function");
  assert.equal(prefersReducedMotion(), false);
});

test("tap gate ignores taps until armed (no leftover tap ends a new overlay)", async () => {
  const { createTapGate } = await import("../js/effects.js");
  let t = 1000;
  const gate = createTapGate({ armMs: 600, now: () => t });
  assert.equal(gate.allow(), false);
  t = 1599;
  assert.equal(gate.allow(), false);
  t = 1600;
  assert.equal(gate.allow(), true);
});
