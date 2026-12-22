import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/memory-detail.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";
import { CHARACTERS, SWITCHES, isVisible, switchKey } from "../../js/characters.js";

test("g1-memory-detail follows the generator rules", () => checkGenerator(gen));

test("g1-memory-detail: shown 5 s, then 'Az önce hangisini gördün?'; answer is the shown pose", () => {
  for (const d of [1, 2]) {
    for (let s = 1; s <= 200; s++) {
      const q = gen.make(makeRng(s), d);
      assert.equal(q.memory.ms, 5000);
      assert.equal(q.memory.prompt, "Bu resme dikkatlice bak.");
      assert.equal(q.prompt, "Az önce hangisini gördün?");
      assert.equal(q.stem, null);
      const { name, shown } = q.meta;
      assert.ok(CHARACTERS.includes(name));
      assert.equal(q.optionKeys[q.answer], switchKey(name, shown));
    }
  }
});

test("g1-memory-detail: options are the 2x2 set over two visible switches (D1 bold, D2 at least one not bold)", () => {
  const seen = new Set();
  for (const d of [1, 2]) {
    for (let s = 1; s <= 300; s++) {
      const q = gen.make(makeRng(s), d);
      const { name, shown, switches: [k1, k2] } = q.meta;
      seen.add(name);
      assert.notEqual(k1, k2);
      const sw = SWITCHES[name];
      if (d === 1) assert.ok(sw[k1].bold && sw[k2].bold, `D1 seed ${s}: ${k1},${k2}`);
      else assert.ok(!sw[k1].bold || !sw[k2].bold, `D2 seed ${s}: ${k1},${k2}`);
      const parse = (k) => Object.fromEntries(k.split("|").slice(1).map((p) => p.split("=")));
      const base = parse(switchKey(name, shown));
      const opts = q.optionKeys.map(parse);
      assert.equal(new Set(q.optionKeys).size, 4);
      for (const o of opts) {
        const changed = Object.keys(base).filter((k) => o[k] !== base[k]);
        assert.ok(changed.every((k) => k === k1 || k === k2), `seed ${s}: ${changed}`);
      }
      // Her seçenekte iki anahtar da görünür.
      for (const k of q.optionKeys) {
        const o = parse(k);
        const sw2 = Object.fromEntries(Object.entries(o).map(([key, v]) => {
          const vals = SWITCHES[name][key].values;
          return [key, vals.find((x) => String(typeof x === "boolean" ? +x : x) === v)];
        }));
        assert.ok(isVisible(name, sw2, k1) && isVisible(name, sw2, k2), `seed ${s}: hidden switch in ${k}`);
      }
      // Uzaklık izleri eşit: her seçenek ikisinden bir, birinden iki anahtarda ayrılır.
      const dist = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]).length;
      const prints = opts.map((a, i) => opts.filter((_, j) => j !== i).map((b) => dist(a, b)).sort().join(","));
      assert.equal(new Set(prints).size, 1, `seed ${s}: ${prints}`);
    }
  }
  assert.equal(seen.size, 3);
});

test("g1-memory-detail never asks about the boot cuff (too small to see in an option)", () => {
  for (const d of [1, 2]) for (let s = 1; s <= 2000; s++) {
    const q = gen.make(makeRng(s), d);
    assert.ok(!q.meta.switches.includes("cuff"), `D${d} seed ${s}`);
  }
});

test("g1-memory-detail: the pirate (most details) is the most common character; pictures rarely repeat", () => {
  for (const d of [1, 2]) {
    const count = {}, pictures = new Set();
    for (let s = 1; s <= 400; s++) {
      const q = gen.make(makeRng(s), d);
      count[q.meta.name] = (count[q.meta.name] || 0) + 1;
      pictures.add(q.memory.stimulus.svg + q.optionKeys.slice().sort().join());
    }
    assert.ok(count.pirate >= 160, `D${d}: pirate ${count.pirate}/400`);
    assert.ok(count.cat <= 120, `D${d}: cat ${count.cat}/400`);
    assert.ok(pictures.size >= 200, `D${d}: only ${pictures.size} different questions`);
  }
});
