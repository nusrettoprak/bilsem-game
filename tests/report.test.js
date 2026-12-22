import { test } from "node:test";
import assert from "node:assert/strict";
import { buildReport, focusList, examRows, TYPE_NAMES } from "../js/report.js";

test("report: merges difficulties per type and computes percentage", () => {
  const rows = buildReport({
    "g1-cubes@1": { seen: 6, correct: 6 },
    "g1-cubes@2": { seen: 4, correct: 2 },
  });
  assert.equal(rows.length, 1);
  const r = rows[0];
  assert.equal(r.id, "g1-cubes");
  assert.equal(r.name, "Küpler");
  assert.equal(r.seen, 10);
  assert.equal(r.correct, 8);
  assert.equal(r.pct, 80);
  assert.deepEqual(r.levels, [
    { d: 1, label: "kolay", seen: 6, correct: 6, pct: 100 },
    { d: 2, label: "orta", seen: 4, correct: 2, pct: 50 },
  ]);
});

test("report: weakest first, few-data rows last", () => {
  const rows = buildReport({
    "g1-odd@1": { seen: 10, correct: 9 },
    "g1-fold@1": { seen: 10, correct: 5 },
    "g1-shadow@1": { seen: 2, correct: 0 },
    "g1-matrix@2": { seen: 8, correct: 6 },
  });
  assert.deepEqual(rows.map((r) => r.id), ["g1-fold", "g1-matrix", "g1-odd", "g1-shadow"]);
  assert.deepEqual(rows.map((r) => r.fewData), [false, false, false, true]);
  assert.deepEqual(rows.map((r) => r.band), ["weak", "mid", "good", "few"]);
});

test("report: unknown ids and empty or broken stats do not crash", () => {
  assert.deepEqual(buildReport({}), []);
  assert.deepEqual(buildReport(undefined), []);
  const rows = buildReport({ "g9-new@1": { seen: 5, correct: 5 }, "bozuk": { seen: 3, correct: 1 }, "g1-odd@1": { seen: 0, correct: 0 } });
  assert.deepEqual(rows.map((r) => [r.id, r.name]), [["g9-new", "g9-new"]]);
});

test("report: every registered generator has a Turkish name", async () => {
  const { GENERATORS } = await import("../js/questions/index.js");
  for (const g of Object.values(GENERATORS)) assert.ok(TYPE_NAMES[g.id], `${g.id} has no name`);
});

test("report: a weak difficulty is not hidden by an easy one", () => {
  const rows = buildReport({
    "g1-sequence@1": { seen: 20, correct: 20 },
    "g1-sequence@2": { seen: 8, correct: 3 },
    "g1-odd@1": { seen: 10, correct: 7 },
  });
  const seq = rows.find((r) => r.id === "g1-sequence");
  assert.equal(seq.pct, 82);
  assert.equal(seq.band, "weak");
  assert.equal(rows[0].id, "g1-sequence");
});

test("report: focus lists weak type+difficulty pairs with enough data", () => {
  const f = focusList(buildReport({
    "g1-sequence@1": { seen: 20, correct: 20 },
    "g1-sequence@2": { seen: 8, correct: 3 },
    "g1-fold@1": { seen: 10, correct: 6 },
    "g1-shadow@2": { seen: 3, correct: 0 },
  }));
  assert.deepEqual(f, ["Örüntü (orta)", "Kâğıt katlama (kolay)"]);
});

test("report: corrupt counts and prototype keys are cleaned", () => {
  const rows = buildReport({ "constructor@1": { seen: 5, correct: 5 }, "g1-odd@1": { seen: 6, correct: -3 } });
  assert.deepEqual(rows.map((r) => [r.name, r.correct, r.pct]), [["Farklı olan", 0, 0], ["constructor", 5, 100]]);
});

test("exam rows: newest first, date and minutes formatted", () => {
  const rows = examRows([
    { date: "2026-12-20T09:05:00.000Z", total: 30, correct: 18, blank: 3, ms: 754000, stats: {} },
    { date: "2026-12-23T10:00:00.000Z", total: 30, correct: 24, blank: 0, ms: 600000, stats: {} },
  ]);
  assert.deepEqual(rows.map(({ date, score, minutes, blank }) => ({ date, score, minutes, blank })), [
    { date: "23.12", score: "24/30", minutes: 10, blank: 0 },
    { date: "20.12", score: "18/30", minutes: 13, blank: 3 },
  ]);
});

test("exam rows: broken entries skipped, empty history gives none", () => {
  assert.deepEqual(examRows(undefined), []);
  assert.deepEqual(examRows([]), []);
  const rows = examRows([null, { date: "x" }, { date: "2026-12-21T08:00:00.000Z", total: 30, correct: 20, blank: 1, ms: 60000 }]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].score, "20/30");
});
