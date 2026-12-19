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

import { createHash } from "node:crypto";

test("g1-steps D1 output is unchanged for 200 seeds", () => {
  const h = createHash("sha1");
  for (let s = 1; s <= 200; s++) h.update(JSON.stringify(gen.make(makeRng(s), 1)));
  assert.equal(h.digest("hex"), "87d632d012dc949fbf64659a990361583cd3db41");
});

function bfs(cols, rows, rocks, from, to) {
  const blocked = new Set(rocks.map(([x, y]) => `${x},${y}`));
  const dist = new Map([[`${from[0]},${from[1]}`, 0]]);
  const queue = [from];
  while (queue.length) {
    const [x, y] = queue.shift();
    const d = dist.get(`${x},${y}`);
    if (x === to[0] && y === to[1]) return d;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || blocked.has(k) || dist.has(k)) continue;
      dist.set(k, d + 1);
      queue.push([nx, ny]);
    }
  }
  return Infinity;
}

test("g1-steps D2: rocks; answer is the shortest way around them (3-8 steps)", () => {
  let detour = 0;
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 2);
    const { ship, treasure, cols, rows, rocks } = q.meta;
    assert.equal(q.prompt, "Gemi kayalara çarpmadan hazineye en az kaç adımda gider?");
    assert.equal(cols, 6); assert.equal(rows, 6);
    assert.ok(ship[0] !== treasure[0] && ship[1] !== treasure[1], `seed ${s}: same row/column`);
    assert.ok(rocks.length >= 2 && rocks.length <= 3);
    const keys = rocks.map(([x, y]) => `${x},${y}`);
    assert.equal(new Set(keys).size, rocks.length);
    assert.ok(!keys.includes(`${ship}`) && !keys.includes(`${treasure}`), `seed ${s}: rock on ship/treasure`);
    for (const [x, y] of rocks) assert.ok(x >= 0 && x < cols && y >= 0 && y < rows);
    const best = bfs(cols, rows, rocks, ship, treasure);
    assert.ok(best >= 3 && best <= 8, `seed ${s}: ${best}`);
    assert.equal(q.options[q.answer].text, String(best));
    assert.match(q.stem.svg, /class="rock"/);
    const man = Math.abs(ship[0] - treasure[0]) + Math.abs(ship[1] - treasure[1]);
    if (best > man) detour++;
  }
  assert.ok(detour >= 120, `only ${detour}/300 need a detour`);
});
