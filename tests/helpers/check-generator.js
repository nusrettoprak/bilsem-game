// Bütün üreteçler için ortak kurallar (spec A2/A6).
import assert from "node:assert/strict";
import { validateQuestion } from "../../js/engine/validate.js";
import { makeRng } from "../../js/engine/rng.js";
import { FORBIDDEN_COLOR_PAIRS } from "../../js/draw.js";

const strip = (k) => k.replace(/#\d+$/, "");

function forbiddenColourOnly(a, b) {
  const fa = strip(a).split("|"), fb = strip(b).split("|");
  if (fa.length !== fb.length) return false;
  const diff = fa.map((v, i) => [v, fb[i]]).filter(([x, y]) => x !== y);
  if (diff.length !== 1) return false;
  const [x, y] = diff[0];
  return FORBIDDEN_COLOR_PAIRS.some(([p, q]) => (x === p && y === q) || (x === q && y === p));
}

export function checkGenerator(gen, { seeds = 200 } = {}) {
  assert.match(gen.id, /^g1-[a-z]+(-[a-z]+)?$/);
  assert.ok(Array.isArray(gen.difficulties) && gen.difficulties.length > 0);
  assert.equal(typeof gen.check, "function");
  for (const d of [1, 2, 3].filter((x) => !gen.difficulties.includes(x))) {
    assert.throws(() => gen.make(makeRng(1), d), undefined, `${gen.id} should reject D${d}`);
  }
  for (const d of gen.difficulties) {
    for (let s = 1; s <= seeds; s++) {
      const where = `${gen.id} D${d} seed ${s}`;
      // Hız: anlık makine yükü testi bozmasın diye yavaş ölçüm iki kez daha denenir; üçü de yavaşsa hata.
      let q, fast = false;
      for (let t = 0; t < 3 && !fast; t++) {
        const t0 = performance.now();
        q = gen.make(makeRng(s), d);
        fast = performance.now() - t0 < 50;
      }
      assert.ok(fast, `${where}: too slow`);
      assert.deepEqual(validateQuestion(q), [], where);
      assert.equal(q.options.length, 4, where);
      assert.equal(q.optionKeys.length, 4, where);
      assert.equal(q.difficulty, d, where);
      if (gen.id === "g1-odd") assert.equal(new Set(q.optionKeys).size, 4, where);
      else assert.equal(new Set(q.optionKeys.map(strip)).size, 4, `${where}: ${q.optionKeys}`);
      assert.equal(gen.check(q), q.answer, `${where}: oracle disagrees (${q.optionKeys}, answer ${q.answer})`);
      assert.deepEqual(gen.make(makeRng(s), d), q, `${where}: not deterministic`);
      const right = q.optionKeys[q.answer];
      q.optionKeys.forEach((k, i) => {
        if (i !== q.answer) assert.ok(!forbiddenColourOnly(right, k), `${where}: colour-only ${right} vs ${k}`);
      });
      assert.ok(q.prompt.trim().split(/\s+/).length <= 12, `${where}: prompt too long`);
      assert.ok(!/\b[ABC]\)/.test(q.prompt), where);
    }
  }
}
