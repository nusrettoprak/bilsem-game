import { test } from "node:test";
import assert from "node:assert/strict";
import { buildReport, TYPE_NAMES } from "../js/report.js";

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
