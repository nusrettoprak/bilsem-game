import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STORAGE_KEY, PASS_THRESHOLD, TESTS_PER_LEVEL,
  createInitialState, loadState, saveState,
  isLevelUnlocked, isTestUnlocked, isLevelComplete,
  recordTestResult, resetProgress, unlockAll,
  recordExamResult, EXAM_HISTORY_MAX, EXAM_GOLD_MIN,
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

const exam = (n, blank = 0) => Array.from({ length: 30 }, (_, i) => ({
  statKey: i % 2 ? "g1-odd@1" : "g1-cubes@3", correct: i < n, blank: i >= 30 - blank,
}));

test("exam: adds to question stats, gold and history", () => {
  const s0 = { ...createInitialState(), gold: 5, questionStats: { "g1-odd@1": { seen: 2, correct: 1 } } };
  const r = recordExamResult(s0, { results: exam(20, 4), durationMs: 600000, date: "2026-12-23T10:00:00.000Z" });
  assert.equal(r.correctCount, 20);
  assert.equal(r.blankCount, 4);
  assert.equal(r.goldEarned, 20);
  assert.equal(r.state.gold, 25);
  assert.deepEqual(r.state.questionStats["g1-odd@1"], { seen: 17, correct: 11 });
  assert.deepEqual(r.state.questionStats["g1-cubes@3"], { seen: 15, correct: 10 });
  assert.deepEqual(r.state.examHistory, [{
    date: "2026-12-23T10:00:00.000Z", total: 30, correct: 20, blank: 4, ms: 600000,
    stats: { "g1-cubes@3": { seen: 15, correct: 10 }, "g1-odd@1": { seen: 15, correct: 10 } },
  }]);
  assert.deepEqual(s0.examHistory, [], "input not mutated");
});

test("exam: history keeps only the last EXAM_HISTORY_MAX exams", () => {
  let s = createInitialState();
  for (let k = 0; k < EXAM_HISTORY_MAX + 2; k++) s = recordExamResult(s, { results: exam(k), durationMs: 1, date: `d${k}` }).state;
  assert.equal(s.examHistory.length, EXAM_HISTORY_MAX);
  assert.equal(s.examHistory[0].date, "d2");
  assert.equal(s.examHistory.at(-1).date, `d${EXAM_HISTORY_MAX + 1}`);
});

test("exam: old or broken saves get an empty history; reset clears it", () => {
  const st = fakeStorage();
  const old = createInitialState(); delete old.examHistory;
  st.setItem(STORAGE_KEY, JSON.stringify(old));
  assert.deepEqual(loadState(st).examHistory, []);
  st.setItem(STORAGE_KEY, JSON.stringify({ ...createInitialState(), examHistory: "bozuk" }));
  assert.deepEqual(loadState(st).examHistory, []);
  const s = recordExamResult(createInitialState(), { results: exam(3), durationMs: 1, date: "x" }).state;
  assert.deepEqual(resetProgress(s).examHistory, []);
});

test("exam gives gold only with at least EXAM_GOLD_MIN correct", () => {
  assert.equal(EXAM_GOLD_MIN, 15);
  const base = { ...createInitialState(), gold: 5 };
  const low = recordExamResult(base, { results: results(14, 30), durationMs: 1, date: "d" });
  assert.equal(low.goldEarned, 0);
  assert.equal(low.state.gold, 5);
  const ok = recordExamResult(base, { results: results(15, 30), durationMs: 1, date: "d" });
  assert.equal(ok.goldEarned, 15);
  assert.equal(ok.state.gold, 20);
});

test("loadState gives an old save the starting ship and cleans junk ships", () => {
  const old = { ...createInitialState(), gold: 40 };
  delete old.ships; delete old.ship;
  const st = fakeStorage({ [STORAGE_KEY]: JSON.stringify(old) });
  const s = loadState(st);
  assert.deepEqual(s.ships, ["rowboat"]);
  assert.equal(s.ship, "rowboat");
  const junk = fakeStorage({ [STORAGE_KEY]: JSON.stringify({ ...createInitialState(), ships: ["ghost", "zz"], ship: "zz" }) });
  const j = loadState(junk);
  assert.deepEqual(j.ships, ["rowboat", "ghost"]);
  assert.equal(j.ship, "rowboat");
});

test("resetProgress also resets the ships", () => {
  const s = resetProgress({ ...createInitialState(), ships: ["pirate-medium", "ghost"], ship: "ghost" });
  assert.deepEqual(s.ships, ["rowboat"]);
  assert.equal(s.ship, "rowboat");
});

test("allLevelsComplete is true only when every island's four tests are passed", async () => {
  const { allLevelsComplete } = await import("../js/state.js");
  const levels = [{ id: "a" }, { id: "b" }];
  const s = { ...createInitialState(), unlockedLevel: 1, passedTests: { b: [0, 1, 2, 3] } };
  assert.equal(allLevelsComplete(s, levels), false, "unlock-all then finishing the last island first");
  assert.equal(allLevelsComplete({ ...s, passedTests: { a: [0, 1, 2, 3], b: [0, 1, 2, 3] } }, levels), true);
});
