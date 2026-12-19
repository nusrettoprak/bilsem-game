import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STORAGE_KEY, PASS_THRESHOLD, TESTS_PER_LEVEL,
  createInitialState, loadState, saveState,
  isLevelUnlocked, isTestUnlocked, isLevelComplete,
  recordTestResult, resetProgress, unlockAll,
} from "../js/state.js";

function fakeStorage(initial = {}) {
  const m = new Map(Object.entries(initial));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), _m: m };
}

function results(correct, total = 10) {
  return Array.from({ length: total }, (_, i) => ({ statKey: `q${i}`, correct: i < correct }));
}

test("constants match spec", () => {
  assert.equal(STORAGE_KEY, "bilgi-korsani:v1");
  assert.equal(PASS_THRESHOLD, 8);
  assert.equal(TESTS_PER_LEVEL, 4);
});

test("loadState returns initial state when empty", () => {
  assert.deepEqual(loadState(fakeStorage()), createInitialState());
});

test("loadState returns initial state for bad JSON", () => {
  assert.deepEqual(loadState(fakeStorage({ [STORAGE_KEY]: "{oops" })), createInitialState());
});

test("loadState returns initial state for wrong version", () => {
  assert.deepEqual(loadState(fakeStorage({ [STORAGE_KEY]: JSON.stringify({ version: 99 }) })), createInitialState());
});

test("loadState returns initial state when storage is undefined", () => {
  assert.deepEqual(loadState(undefined), createInitialState());
});

test("save then load round-trips", () => {
  const s = fakeStorage();
  const st = { ...createInitialState(), gold: 42 };
  saveState(st, s);
  assert.deepEqual(loadState(s), st);
});

test("recordTestResult 8/10 passes, earns 8 gold, marks test passed", () => {
  const r = recordTestResult(createInitialState(), { levelId: "g1-l1", levelIndex: 0, testIndex: 0, results: results(8) });
  assert.equal(r.passed, true);
  assert.equal(r.correctCount, 8);
  assert.equal(r.goldEarned, 8);
  assert.equal(r.state.gold, 8);
  assert.deepEqual(r.state.passedTests["g1-l1"], [0]);
});

test("recordTestResult 7/10 fails, 0 gold, test not marked", () => {
  const r = recordTestResult(createInitialState(), { levelId: "g1-l1", levelIndex: 0, testIndex: 0, results: results(7) });
  assert.equal(r.passed, false);
  assert.equal(r.goldEarned, 0);
  assert.equal(r.state.gold, 0);
  assert.deepEqual(r.state.passedTests["g1-l1"] ?? [], []);
});

test("recordTestResult does not mutate input state", () => {
  const s = createInitialState();
  recordTestResult(s, { levelId: "g1-l1", levelIndex: 0, testIndex: 0, results: results(10) });
  assert.deepEqual(s, createInitialState());
});

test("recordTestResult updates questionStats seen/correct per statKey", () => {
  const res = [
    { statKey: "a", correct: true },
    { statKey: "a", correct: false },
    { statKey: "b", correct: true },
  ];
  const r = recordTestResult(createInitialState(), { levelId: "g1-l1", levelIndex: 0, testIndex: 0, results: res });
  assert.deepEqual(r.state.questionStats.a, { seen: 2, correct: 1 });
  assert.deepEqual(r.state.questionStats.b, { seen: 1, correct: 1 });
});

test("passing 4th distinct test completes level and unlocks levelIndex+1", () => {
  let st = createInitialState();
  let r;
  for (let t = 0; t < 4; t++) {
    r = recordTestResult(st, { levelId: "g1-l1", levelIndex: 0, testIndex: t, results: results(9) });
    st = r.state;
    if (t < 3) assert.equal(r.levelCompleted, false);
  }
  assert.equal(r.levelCompleted, true);
  assert.equal(st.unlockedLevel, 1);
  assert.equal(isLevelComplete(st, "g1-l1"), true);
});

test("re-passing an already passed test earns gold but does not duplicate passedTests entry", () => {
  let st = recordTestResult(createInitialState(), { levelId: "g1-l1", levelIndex: 0, testIndex: 0, results: results(8) }).state;
  const r = recordTestResult(st, { levelId: "g1-l1", levelIndex: 0, testIndex: 0, results: results(10) });
  assert.equal(r.goldEarned, 10);
  assert.equal(r.state.gold, 18);
  assert.deepEqual(r.state.passedTests["g1-l1"], [0]);
  assert.equal(r.levelCompleted, false);
});

test("replaying a completed earlier level does not lower unlockedLevel", () => {
  const st = { ...createInitialState(), unlockedLevel: 3, passedTests: { "g1-l1": [0, 1, 2] } };
  const r = recordTestResult(st, { levelId: "g1-l1", levelIndex: 0, testIndex: 3, results: results(10) });
  assert.equal(r.state.unlockedLevel, 3);
});

test("isTestUnlocked: test 0 always; test 2 only if test 1 passed", () => {
  const st = { ...createInitialState(), passedTests: { "g1-l1": [0] } };
  assert.equal(isTestUnlocked(createInitialState(), "g1-l1", 0), true);
  assert.equal(isTestUnlocked(st, "g1-l1", 1), true);
  assert.equal(isTestUnlocked(st, "g1-l1", 2), false);
  const st2 = { ...st, passedTests: { "g1-l1": [0, 1] } };
  assert.equal(isTestUnlocked(st2, "g1-l1", 2), true);
});

test("isLevelUnlocked tolerates out-of-range", () => {
  const st = { ...createInitialState(), unlockedLevel: 99 };
  assert.equal(isLevelUnlocked(st, 50), true);
  assert.equal(isLevelUnlocked(st, -1), false);
  assert.equal(isLevelUnlocked(createInitialState(), 0), true);
  assert.equal(isLevelUnlocked(createInitialState(), 1), false);
});

test("resetProgress keeps settings", () => {
  const st = { ...createInitialState(), gold: 50, unlockedLevel: 2, settings: { sound: false, rate: 1.1 } };
  const r = resetProgress(st);
  assert.equal(r.gold, 0);
  assert.equal(r.unlockedLevel, 0);
  assert.deepEqual(r.settings, { sound: false, rate: 1.1 });
});

test("unlockAll sets unlockedLevel to levelCount-1", () => {
  assert.equal(unlockAll(createInitialState(), 2).unlockedLevel, 1);
});
