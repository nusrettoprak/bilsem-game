import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/steps.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-steps follows the generator rules", () => checkGenerator(gen));

test("g1-steps: ship and treasure share a row or column, 2-5 steps apart, inside the grid", () => {
  const seen = new Set();
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 1);
    const { ship, treasure, cols, rows } = q.meta;
    assert.ok(ship[0] === treasure[0] || ship[1] === treasure[1]);
    const dist = Math.abs(ship[0] - treasure[0]) + Math.abs(ship[1] - treasure[1]);
    assert.ok(dist >= 2 && dist <= 5, `${dist}`);
    seen.add(dist);
    for (const [c, r] of [ship, treasure]) assert.ok(c >= 0 && c < cols && r >= 0 && r < rows);
    assert.equal(q.options[q.answer].text, String(dist));
  }
  assert.deepEqual([...seen].sort(), [2, 3, 4, 5]);
});
test("steps is registered", async () => { const { GENERATORS } = await import("../../js/questions/index.js"); assert.equal(GENERATORS[gen.id], gen); });
