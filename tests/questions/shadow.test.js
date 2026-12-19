import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/shadow.js";
import { GENERATORS } from "../../js/questions/index.js";
import { ASYMMETRIC_ICONS } from "../../js/icons.js";
import { SWITCHES, isVisible } from "../../js/characters.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-shadow follows the generator rules", () => checkGenerator(gen));
test("g1-shadow is registered and offers D1 and D2", () => {
  assert.equal(GENERATORS["g1-shadow"], gen);
  assert.deepEqual(gen.difficulties, [1, 2]);
});

test("g1-shadow icon mode: options are all-black silhouettes, subject is asymmetric", () => {
  let icons = 0;
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 1);
    if (q.meta.mode !== "icon") continue;
    icons++;
    assert.ok(ASYMMETRIC_ICONS.includes(q.meta.subject));
    for (const o of q.options) {
      const cols = [...o.svg.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1]);
      assert.ok(cols.every((c) => c === "#111" || c === "none"), cols.join());
    }
  }
  assert.ok(icons >= 100 && icons <= 300, `icon mode share ${icons}/400`);
});

// Seçenek anahtarından karakter anahtarlarını çıkar: "sil|pirate|hat=1|...|m0"
const parse = (key) => Object.fromEntries(key.split("|").slice(2, -1).map((p) => p.split("=")));

function charQuestions(d, n = 300) {
  const out = [];
  for (let s = 1; out.length < n && s < n * 4; s++) {
    const q = gen.make(makeRng(s), d);
    if (q.meta.mode === "character") out.push(q);
  }
  return out;
}

for (const d of [1, 2]) {
  test(`g1-shadow D${d} character mode: options differ only in ${d === 1 ? "bold" : "fine"} outline switches`, () => {
    const qs = charQuestions(d);
    assert.ok(qs.length >= 100, `only ${qs.length} character questions`);
    for (const q of qs) {
      const sws = q.optionKeys.map(parse);
      const name = q.meta.name;
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
        const diff = Object.keys(sws[i]).filter((k) => sws[i][k] !== sws[j][k]);
        assert.ok(diff.length >= 1 && diff.length <= 2, `${q.optionKeys}`);
        for (const k of diff) {
          const s = SWITCHES[name][k];
          assert.ok(s.outline, `${name}.${k} is not an outline switch`);
          assert.equal(s.bold, d === 1, `${name}.${k} wrong tier for D${d}`);
          assert.ok(isVisible(name, q.meta.switches, k), `${name}.${k} hidden in stem pose`);
        }
      }
      const ids = q.options.map((o) => o.svg.match(/sil-[0-9a-z]+/)[0]);
      assert.equal(new Set(ids).size, 4, "each silhouette has its own filter id");
    }
  });
}

test("g1-shadow character mode: answer is not the option closest to the others", () => {
  let giveaway = 0, total = 0;
  for (const q of [...charQuestions(1, 200), ...charQuestions(2, 200)]) {
    total++;
    const sws = q.optionKeys.map(parse);
    const dist = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]).length;
    const sums = sws.map((a) => sws.reduce((t, b) => t + dist(a, b), 0));
    const min = Math.min(...sums);
    if (sums[q.answer] === min && sums.filter((x) => x === min).length === 1) giveaway++;
  }
  assert.equal(giveaway, 0, `closest-option giveaway ${giveaway}/${total}`);
});

test("g1-shadow: facing direction alone does not give the answer away", () => {
  let giveaway = 0;
  for (let s = 1; s <= 400; s++) {
    const q = gen.make(makeRng(s), 1);
    const flips = q.optionKeys.map((k) => k.endsWith("m1"));
    if (flips.filter((f) => f === flips[q.answer]).length === 3) giveaway++;
  }
  assert.ok(giveaway < 400 * 0.5, `facing gives answer away in ${giveaway}/400`);
});
