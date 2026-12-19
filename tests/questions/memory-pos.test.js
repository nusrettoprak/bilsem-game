import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/memory-pos.js";
import { ICON_NAMES } from "../../js/icons.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

const NAMES = ["Sol üstteki", "Üst ortadaki", "Sağ üstteki", "Sol alttaki", "Alt ortadaki", "Sağ alttaki"];

test("g1-memory-pos follows the generator rules", () => checkGenerator(gen));

test("g1-memory-pos: 6 different items in a 2x3 grid for 7 s; asks one cell by name; options all from the shown 6", () => {
  const asked = new Set();
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 1);
    const { cells } = q.meta;
    assert.equal(cells.length, 6);
    assert.equal(new Set(cells).size, 6);
    cells.forEach((c) => assert.ok(ICON_NAMES.includes(c)));
    assert.equal(q.memory.ms, 7000);
    assert.equal(q.memory.prompt, "Yerlerine dikkatlice bak.");
    assert.equal(q.prompt, `${NAMES[q.meta.asked]} hangisiydi?`);
    asked.add(q.meta.asked);
    assert.equal(new Set(q.optionKeys).size, 4);
    q.optionKeys.forEach((k) => assert.ok(cells.includes(k), `${k} was not shown`));
    assert.equal(q.optionKeys[q.answer], cells[q.meta.asked]);
  }
  assert.equal(asked.size, 6);
});
