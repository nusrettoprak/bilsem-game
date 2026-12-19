// Küpler: yapıdaki küpleri say.
// D1: tek sıra, gizli küp yok. D2: iki sıra derinlik, en fazla 3 kat, 6-9 küp.
// D3: en fazla 3x3 zemin, en fazla 3 kat, 9-14 küp.
// D2/D3'te arkadaki ve alttaki bazı küpler görünmez; küpler havada durmadığı için sayılabilirler.
// Tek cevap kuralı: yükseklik izleyiciye doğru hiç artmaz (h(x,y) >= h(x+1,y) ve >= h(x,y+1)),
// böylece her sütunun tepesi görünür ve sayı resimden kesin olarak bulunur.
import { isoCubes, SAFE_COLORS } from "../draw.js";
import { int, pick, requireDifficulty, numberAnswer, uniqueIndex } from "./util.js";

const SPEC = {
  2: { cols: [2, 3], depth: [2, 2], total: [6, 9] },
  3: { cols: [2, 3], depth: [3, 3], total: [9, 14] },
};

function row(rng) {
  const cols = int(rng, 2, 4);
  const total = int(rng, Math.max(2, cols), 5);
  const heights = Array(cols).fill(1);
  for (let i = cols; i < total; i++) heights[int(rng, 0, cols - 1)]++;
  return heights.flatMap((h, x) => Array.from({ length: h }, (_, z) => ({ x, y: 0, z })));
}

/** Arkadan öne azalan yükseklik ızgarası (h[y][x]); toplam aralıkta olana dek yeniden dener. */
function block(rng, { cols, depth, total }) {
  for (;;) {
    const w = int(rng, cols[0], cols[1]);
    const dp = int(rng, depth[0], depth[1]);
    const h = Array.from({ length: dp }, () => Array.from({ length: w }, () => int(rng, 0, 3)));
    for (const r of h) r.sort((a, b) => b - a); // sağa doğru azalır
    for (let x = 0; x < w; x++) {
      const col = h.map((r) => r[x]).sort((a, b) => b - a); // öne doğru azalır
      col.forEach((v, y) => (h[y][x] = v));
    }
    const sum = h.flat().reduce((a, b) => a + b, 0);
    const deep = h[dp - 1].some((v) => v > 0);
    const tall = h.flat().some((v) => v >= 2);
    if (sum >= total[0] && sum <= total[1] && deep && tall && h[0][w - 1] > 0) {
      return h.flatMap((r, y) => r.flatMap((v, x) => Array.from({ length: v }, (_, z) => ({ x, y, z }))));
    }
  }
}

const gen = {
  id: "g1-cubes",
  type: "cubes",
  difficulties: [1, 2, 3],
  make(rng, d) {
    requireDifficulty(gen, d);
    const cubes = d === 1 ? row(rng) : block(rng, SPEC[d]);
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Bu yapıda kaç küp var?",
      stem: { svg: isoCubes(cubes, { color: pick(rng, SAFE_COLORS) }) },
      ...numberAnswer(cubes.length, rng),
      difficulty: d,
      meta: { cubes },
    };
  },
  check(q) {
    return uniqueIndex(q.optionKeys, `n=${q.meta.cubes.length}`);
  },
};

export default gen;
