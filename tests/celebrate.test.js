import { test } from "node:test";
import assert from "node:assert/strict";
import { celebrationText } from "../js/screens/celebrate.js";

test("an island celebration names the island and sails on", () => {
  const t = celebrationText({ islandName: "Fener Burnu", final: false });
  assert.equal(t.title, "Hazine Sandığı");
  assert.equal(t.name, "Fener Burnu");
  assert.match(t.line, /Fener Burnu tamamlandı/);
});

test("the last island ends the voyage: all treasures found", () => {
  const t = celebrationText({ islandName: "Altın Hazine Adası", final: true });
  assert.equal(t.title, "Bütün hazineleri buldun!");
  assert.equal(t.name, "Altın Hazine Adası");
  assert.match(t.line, /Bütün hazineleri buldun/);
  assert.doesNotMatch(t.line, /Yeni adaya/);
});
