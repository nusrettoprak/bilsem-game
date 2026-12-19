import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/sequence.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-sequence follows the generator rules", () => checkGenerator(gen));
test("g1-sequence is registered", () => assert.equal(GENERATORS["g1-sequence"], gen));
test("g1-sequence D1 shows 4-5 items and one ?", () => {
  for (let s = 1; s <= 100; s++) {
    const q = gen.make(makeRng(s), 1);
    assert.ok(q.meta.shown.length === 4 || q.meta.shown.length === 5);
    assert.equal((q.stem.svg.match(/>\?</g) || []).length, 1);
  }
});

test("g1-sequence offers D1 and D2", () => assert.deepEqual(gen.difficulties, [1, 2]));

test("g1-sequence D2: repeat mode shows two full AAB/ABB cycles; growth mode steps by one", () => {
  const modes = new Set();
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 2);
    const sh = q.meta.shown;
    if (q.meta.grow) {
      modes.add("grow");
      const ns = sh.map((k) => +k.split("|")[1]);
      const step = ns[1] - ns[0];
      assert.ok(step === 1 || step === -1);
      ns.forEach((n, i) => assert.equal(n, ns[0] + i * step));
      const next = ns[ns.length - 1] + step;
      assert.ok(next >= 1 && next <= 6);
      assert.equal(+q.optionKeys[q.answer].split("|")[1], next);
    } else {
      modes.add("repeat");
      assert.equal(sh.length, 6);
      const cyc = sh.slice(0, 3);
      assert.equal(new Set(cyc).size, 2, cyc.join());
      sh.forEach((k, i) => assert.equal(k, cyc[i % 3]));
      assert.equal(q.optionKeys[q.answer], cyc[0]);
    }
  }
  assert.deepEqual([...modes].sort(), ["grow", "repeat"]);
});

test("g1-sequence D2: answer is never the only option missing from the row", () => {
  let giveaway = 0;
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 2);
    const novel = q.optionKeys.filter((k) => !q.meta.shown.includes(k));
    if (novel.length === 1 && novel[0] === q.optionKeys[q.answer]) giveaway++;
  }
  assert.equal(giveaway, 0);
});

test("g1-sequence D2: dice growth has enough variety not to be memorised", () => {
  const rows = new Set();
  for (let s = 1; s <= 2000; s++) {
    const q = gen.make(makeRng(s), 2);
    if (q.meta.grow) rows.add(q.meta.shown.map((k) => k.split("|")[1]).join(""));
  }
  assert.ok(rows.size >= 8, `only ${rows.size}: ${[...rows]}`);
});
