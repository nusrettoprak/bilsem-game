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
    if (q.meta.kind === "missing") continue;
    assert.ok(q.meta.shown.length === 4 || q.meta.shown.length === 5);
    assert.equal((q.stem.svg.match(/>\?</g) || []).length, 1);
  }
});

test("g1-sequence offers D1, D2 and D3", () => assert.deepEqual(gen.difficulties, [1, 2, 3]));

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

const qm = (svg) => (svg.match(/>\?</g) || []).length;
const cls = (seq, p) => seq.every((v, i) => i < p || v === seq[i - p]);

test("g1-sequence D1: about half are 'find the missing picture' rows of 7 with the gap anywhere", () => {
  let missing = 0;
  const gaps = new Set();
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 1);
    if (q.meta.kind !== "missing") continue;
    missing++;
    const { seq, gaps: g } = q.meta;
    assert.equal(seq.length, 7);
    assert.equal(g.length, 1);
    gaps.add(g[0]);
    seq.forEach((k) => assert.match(k, /^icon\|/));
    const p = new Set(seq).size;
    assert.ok(p === 2 || p === 3);
    assert.ok(cls(seq, p), "repeats with its period");
    assert.equal(qm(q.stem.svg), 1);
    assert.equal(q.optionKeys[q.answer], seq[g[0]]);
  }
  assert.ok(missing > 140 && missing < 260, `missing ${missing}`);
  assert.equal(gaps.size, 7);
});

test("g1-sequence D3: AAB/ABB/ABCC picture rows of 8; gap at the start or two gaps side by side", () => {
  const kinds = new Set();
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 3);
    const { seq, gaps, cycle } = q.meta;
    assert.equal(seq.length, 8);
    assert.ok(["AAB", "ABB", "ABCC"].includes(cycle), cycle);
    assert.ok(cls(seq, cycle.length));
    assert.equal(qm(q.stem.svg), gaps.length);
    if (gaps.length === 1) {
      kinds.add("start");
      assert.ok(gaps[0] <= 1);
      assert.equal(q.optionKeys[q.answer], seq[gaps[0]]);
    } else {
      kinds.add("two");
      assert.equal(gaps[1], gaps[0] + 1);
      assert.equal(q.prompt, "Soru işaretlerinin yerine hangileri gelmeli?");
      const pairs = q.optionKeys.map((k) => k.split("+"));
      assert.deepEqual(pairs[q.answer], [seq[gaps[0]], seq[gaps[1]]]);
      for (const slot of [0, 1]) {
        const n = {};
        pairs.forEach((p) => (n[p[slot]] = (n[p[slot]] || 0) + 1));
        assert.deepEqual(Object.values(n), [2, 2], `seed ${s} slot ${slot}`);
      }
    }
  }
  assert.deepEqual([...kinds].sort(), ["start", "two"]);
});
