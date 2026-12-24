// İlerleme kaydı: saf fonksiyonlar + localStorage okuma/yazma.
import { DEFAULT_SHIP, sanitizeShips } from "./ships.js";

export const STORAGE_KEY = "bilgi-korsani:v1";
export const STATE_VERSION = 1;
export const PASS_THRESHOLD = 8;
export const TESTS_PER_LEVEL = 4;
export const EXAM_HISTORY_MAX = 10;
export const EXAM_GOLD_MIN = 15; // deneme sınavında altın için en az doğru

export function createInitialState() {
  return {
    version: STATE_VERSION,
    grade: 1,
    unlockedLevel: 0,
    passedTests: {},
    gold: 0,
    questionStats: {},
    examHistory: [],
    ships: [DEFAULT_SHIP],
    ship: DEFAULT_SHIP,
    settings: { sound: true, rate: 0.9 },
  };
}

export function loadState(storage = globalThis.localStorage) {
  if (!storage) return createInitialState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const data = JSON.parse(raw);
    if (!data || data.version !== STATE_VERSION) return createInitialState();
    const base = createInitialState();
    return {
      ...base,
      ...data,
      passedTests: { ...(data.passedTests || {}) },
      questionStats: { ...(data.questionStats || {}) },
      examHistory: Array.isArray(data.examHistory) ? data.examHistory.slice(-EXAM_HISTORY_MAX) : [],
      settings: { ...base.settings, ...(data.settings || {}) },
      ...sanitizeShips(data.ships, data.ship),
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Depolama doluysa ya da kapalıysa oyun devam etsin.
  }
}

export function isLevelUnlocked(state, levelIndex) {
  return Number.isInteger(levelIndex) && levelIndex >= 0 && levelIndex <= state.unlockedLevel;
}

function passedList(state, levelId) {
  const list = state.passedTests?.[levelId];
  return Array.isArray(list) ? list : [];
}

export function isTestUnlocked(state, levelId, testIndex) {
  if (testIndex === 0) return true;
  return passedList(state, levelId).includes(testIndex - 1);
}

export function isLevelComplete(state, levelId) {
  const list = passedList(state, levelId);
  for (let t = 0; t < TESTS_PER_LEVEL; t++) if (!list.includes(t)) return false;
  return true;
}

function addStats(base, results) {
  const out = { ...base };
  for (const r of results) {
    const prev = out[r.statKey] || { seen: 0, correct: 0 };
    out[r.statKey] = { seen: prev.seen + 1, correct: prev.correct + (r.correct ? 1 : 0) };
  }
  return out;
}

/** Deneme sınavı sonucu: istatistik + altın (en az EXAM_GOLD_MIN doğruysa doğru sayısı) + geçmiş. */
export function recordExamResult(state, { results, durationMs, date }) {
  const correctCount = results.filter((r) => r.correct).length;
  const blankCount = results.filter((r) => r.blank).length;
  const entry = { date, total: results.length, correct: correctCount, blank: blankCount, ms: durationMs, stats: addStats({}, results) };
  const examHistory = [...(state.examHistory || []), entry].slice(-EXAM_HISTORY_MAX);
  const goldEarned = correctCount >= EXAM_GOLD_MIN ? correctCount : 0;
  const next = { ...state, questionStats: addStats(state.questionStats, results), gold: state.gold + goldEarned, examHistory };
  return { state: next, goldEarned, correctCount, blankCount };
}

/** Bütün adaların dört testi de geçildi mi (son kutlama için)? */
export function allLevelsComplete(state, levels) {
  return levels.every((l) => isLevelComplete(state, l.id));
}

export function recordTestResult(state, { levelId, levelIndex, testIndex, results }) {
  const correctCount = results.filter((r) => r.correct).length;
  const passed = correctCount >= PASS_THRESHOLD;
  const goldEarned = passed ? correctCount : 0;

  const questionStats = addStats(state.questionStats, results);

  const wasComplete = isLevelComplete(state, levelId);
  const prevList = passedList(state, levelId);
  const list = passed && !prevList.includes(testIndex) ? [...prevList, testIndex].sort((a, b) => a - b) : prevList;
  const passedTests = { ...state.passedTests, [levelId]: list };

  const next = { ...state, questionStats, passedTests, gold: state.gold + goldEarned };
  const nowComplete = isLevelComplete(next, levelId);
  const levelCompleted = nowComplete && !wasComplete;
  if (nowComplete) next.unlockedLevel = Math.max(state.unlockedLevel, levelIndex + 1);

  return { state: next, passed, correctCount, goldEarned, levelCompleted };
}

export function resetProgress(state) {
  return { ...createInitialState(), settings: { ...state.settings } };
}

export function unlockAll(state, levelCount) {
  return { ...state, unlockedLevel: Math.max(state.unlockedLevel, levelCount - 1) };
}
