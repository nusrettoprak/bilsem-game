// Döndürme: şeklin döndürülmüş halini bul (ayna görüntüleri çeldirici).
// D2 "Aynada nasıl görünür?": sağdaki dikey aynada görüntü. Seçenekler {şekil, ayna} × {olduğu gibi, 180° dönmüş};
// dördünün de birbirine uzaklık izi aynı, karşılaştırarak bulunamaz.
import { polyomino, mirrorStem, SAFE_COLORS } from "../draw.js";
import { int, pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

// Simetrisi olmayan (aynası kendisinden farklı) parçalar.
export const FIGURES = {
  L5: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
  P5: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
  F5: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
  N5: [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]],
  Y5: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]],
};

function norm(cells) {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
export const cellsKey = (cells) => norm(cells).map((c) => c.join(",")).join(";");
const keyCells = (key) => key.split(";").map((p) => p.split(",").map(Number));
// Saat yönünde 90°: (x, y) -> (-y, x)
export const rot = (cells, times = 1) => {
  let c = cells;
  for (let i = 0; i < ((times % 4) + 4) % 4; i++) c = c.map(([x, y]) => [-y, x]);
  return norm(c);
};
export const mirror = (cells) => norm(cells.map(([x, y]) => [-x, y]));
export const orientations = (cells) => [0, 1, 2, 3].flatMap((t) => [cellsKey(rot(cells, t)), cellsKey(rot(mirror(cells), t))]);

function mirrorQuestion(rng) {
  const fig = FIGURES[pick(rng, Object.keys(FIGURES))];
  const color = pick(rng, SAFE_COLORS);
  const stem = rot(fig, int(rng, 0, 3));
  const keys = [mirror(stem), stem, rot(stem, 2), rot(mirror(stem), 2)].map(cellsKey);
  return {
    id: gen.id,
    type: gen.type,
    prompt: "Aynada nasıl görünür?",
    stem: { svg: mirrorStem(polyomino(stem, { color })) },
    options: keys.map((k) => ({ svg: polyomino(keyCells(k), { color }) })),
    optionKeys: keys,
    answer: 0,
    difficulty: 2,
    meta: { stemCells: stem },
  };
}

const gen = {
  id: "g1-transform",
  type: "transform",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    if (d === 2) return mirrorQuestion(rng);
    const name = pick(rng, Object.keys(FIGURES));
    const fig = FIGURES[name];
    const other = FIGURES[pick(rng, Object.keys(FIGURES).filter((n) => n !== name))];
    const color = pick(rng, SAFE_COLORS);
    const stem = rot(fig, int(rng, 0, 3));
    const correct = cellsKey(rot(stem, int(rng, 1, 3)));
    // İki ayna görüntüsü + başka bir parçanın döndürülmüşü: doğru cevap "farklı olan" olarak seçilemesin.
    const mirrors = sample(rng, [0, 1, 2, 3], 2).map((t) => cellsKey(rot(mirror(stem), t)));
    const keys = [correct, ...mirrors, cellsKey(rot(other, int(rng, 0, 3)))];
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Hangisi bu şeklin döndürülmüş hali?",
      stem: { svg: polyomino(stem, { color }) },
      options: keys.map((k) => ({ svg: polyomino(keyCells(k), { color }) })),
      optionKeys: keys,
      answer: 0,
      difficulty: d,
      meta: { stemCells: stem },
    };
  },
  check(q) {
    if (q.difficulty === 2) return uniqueIndex(q.optionKeys, cellsKey(mirror(q.meta.stemCells)));
    const self = cellsKey(q.meta.stemCells);
    if (q.optionKeys.includes(self)) return -1;
    const rotations = new Set([1, 2, 3].map((t) => cellsKey(rot(q.meta.stemCells, t))));
    const hits = q.optionKeys.map((k, i) => (rotations.has(k) ? i : -1)).filter((i) => i >= 0);
    return hits.length === 1 ? hits[0] : -1;
  },
};

export default gen;
