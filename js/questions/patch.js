// Desen tamamlama: desendeki 2x2 boşluğa uyan parçayı bul.
import { patternGrid, SAFE_COLORS } from "../draw.js";
import { int, pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

const COLS = 5, ROWS = 4;

const PATTERNS = {
  hstripes: (rng) => { const c = sample(rng, SAFE_COLORS, int(rng, 2, 3)); return (r) => c[r % c.length]; },
  vstripes: (rng) => { const c = sample(rng, SAFE_COLORS, int(rng, 2, 3)); return (r, k) => c[k % c.length]; },
  checker: (rng) => { const c = sample(rng, SAFE_COLORS, 2); return (r, k) => c[(r + k) % 2]; },
  diagonal: (rng) => { const c = sample(rng, SAFE_COLORS, 3); return (r, k) => c[(r + k) % 3]; },
};

const patchKey = (cells) => cells.join("|");

/**
 * Görünen hücrelerden boşluğu doldurur. 1..3 x 1..3 dönemlerinden görünen hücrelerle
 * çelişmeyen ve boşluğun her hücresini görünen bir hücreyle eşleyebilen hepsi aynı
 * sonucu vermeli; vermezse (ya da hiç yoksa) null.
 */
export function inferHole(visible) {
  const holes = [];
  visible.forEach((row, r) => row.forEach((v, k) => v === null && holes.push([r, k])));
  let answer = null;
  for (let pr = 1; pr <= 3; pr++) {
    for (let pc = 1; pc <= 3; pc++) {
      const cls = new Map();
      let ok = true;
      visible.forEach((row, r) => row.forEach((v, k) => {
        if (v === null || !ok) return;
        const id = `${r % pr},${k % pc}`;
        if (cls.has(id) && cls.get(id) !== v) ok = false;
        cls.set(id, v);
      }));
      if (!ok) continue;
      const fill = holes.map(([r, k]) => cls.get(`${r % pr},${k % pc}`));
      if (fill.some((v) => v === undefined)) continue;
      const key = patchKey(fill);
      if (answer === null) answer = key;
      else if (answer !== key) return null;
    }
  }
  return answer;
}

const gen = {
  id: "g1-patch",
  type: "patch",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    let f, hy, hx, visible, correct;
    for (let tries = 0; ; tries++) {
      f = PATTERNS[pick(rng, Object.keys(PATTERNS))](rng);
      hy = int(rng, 0, ROWS - 2);
      hx = int(rng, 0, COLS - 2);
      visible = Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, k) => (r >= hy && r < hy + 2 && k >= hx && k < hx + 2 ? null : f(r, k))));
      correct = patchKey([f(hy, hx), f(hy, hx + 1), f(hy + 1, hx), f(hy + 1, hx + 1)]);
      if (inferHole(visible) === correct || tries > 50) break;
    }
    const [a, b, c, e] = correct.split("|");
    const used = [...new Set(visible.flat().filter(Boolean))];
    const swap = (x) => (x === used[0] ? used[1] : x === used[1] ? used[0] : x);
    const candidates = [
      patchKey([f(hy, hx + 1), f(hy, hx + 2), f(hy + 1, hx + 1), f(hy + 1, hx + 2)]),
      patchKey([c, a, e, b]),
      patchKey([a, b, c, e].map(swap)),
    ];
    const keys = [correct];
    for (const k of candidates) if (keys.length < 4 && !keys.includes(k)) keys.push(k);
    for (let t = 0; keys.length < 4 && t < 500; t++) {
      const k = patchKey(Array.from({ length: 4 }, () => pick(rng, used.length > 1 ? used : SAFE_COLORS)));
      if (!keys.includes(k)) keys.push(k);
    }
    const toCells = (k) => { const v = k.split("|"); return [[v[0], v[1]], [v[2], v[3]]]; };
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Boşluğa hangi parça gelmeli?",
      stem: { svg: patternGrid(visible) },
      options: keys.map((k) => ({ svg: patternGrid(toCells(k)) })),
      optionKeys: keys,
      answer: 0,
      difficulty: d,
      meta: { visible },
    };
  },
  check(q) {
    const key = inferHole(q.meta.visible);
    return key === null ? -1 : uniqueIndex(q.optionKeys, key);
  },
};

export default gen;
