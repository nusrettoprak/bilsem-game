// Matris. D1: 2x2, satırda renk, sütunda şekil aynı. D2: 3x3 Latin karesi (her satır ve sütunda
// aynı 3 öğe birer kez); boş kareye geleni bul.
import { grid, SAFE_COLORS } from "../draw.js";
import { KINDS, int, pick, sample, requireDifficulty, itemKey, itemSvg, uniqueIndex } from "./util.js";

const gen = {
  id: "g1-matrix",
  type: "matrix",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    if (d === 2) return latin(rng, d);
    const colors = sample(rng, SAFE_COLORS, 2);
    const kinds = sample(rng, KINDS, 2);
    const full = [0, 1].flatMap((r) => [0, 1].map((c) => itemKey(kinds[c], colors[r])));
    const gap = int(rng, 0, 3);
    const cells = full.map((k, i) => (i === gap ? null : k));
    const r = Math.floor(gap / 2), c = gap % 2;
    const optionKeys = [
      itemKey(kinds[c], colors[r]),
      itemKey(kinds[1 - c], colors[r]),
      itemKey(kinds[c], colors[1 - r]),
      itemKey(kinds[1 - c], colors[1 - r]),
    ];
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Boş kareye hangisi gelmeli?",
      stem: { svg: grid(cells.map((k) => (k ? itemSvg(k) : null)), 2) },
      options: optionKeys.map((k) => ({ svg: itemSvg(k) })),
      optionKeys,
      answer: 0,
      difficulty: d,
      meta: { cells },
    };
  },
  check(q) {
    const cells = q.meta.cells;
    if (cells.length === 9) {
      const gap = cells.indexOf(null);
      const r = Math.floor(gap / 3);
      const items = new Set(cells.filter(Boolean));
      const row = cells.slice(r * 3, r * 3 + 3);
      const missing = [...items].filter((k) => !row.includes(k));
      return missing.length === 1 ? uniqueIndex(q.optionKeys, missing[0]) : -1;
    }
    const gap = cells.indexOf(null);
    const r = Math.floor(gap / 2), c = gap % 2;
    const sameCol = cells[(1 - r) * 2 + c]; // aynı sütundaki diğer hücre -> şekil
    const sameRow = cells[r * 2 + (1 - c)]; // aynı satırdaki diğer hücre -> renk
    const key = itemKey(sameCol.split("|")[0], sameRow.split("|")[1]);
    return uniqueIndex(q.optionKeys, key);
  },
};

function latin(rng, d) {
  const kinds = sample(rng, KINDS, 3);
  const colors = sample(rng, SAFE_COLORS, 3);
  const items = kinds.map((k, i) => itemKey(k, colors[i]));
  const step = rng() < 0.5 ? 1 : 2; // satırdan satıra sola ya da sağa kayar
  const full = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => items[(c + r * step) % 3]));
  const gap = int(rng, 0, 8);
  const answer = full[gap];
  // Izgarada olmayan seçenek: bir öğenin şekli + başka bir öğenin rengi. Hem doğru cevaba hem diğerlerine
  // benzeyebilir; "tek benzer çiftin yarısı" kestirmesi işe yaramaz.
  const [x, y] = sample(rng, [0, 1, 2], 2);
  const outsider = itemKey(kinds[x], colors[y]);
  const optionKeys = [answer, ...items.filter((k) => k !== answer), outsider];
  const cells = full.map((k, i) => (i === gap ? null : k));
  return {
    id: gen.id,
    type: gen.type,
    prompt: "Boş kareye hangisi gelmeli?",
    stem: { svg: grid(cells.map((k) => (k ? itemSvg(k) : null)), 3) },
    options: optionKeys.map((k) => ({ svg: itemSvg(k) })),
    optionKeys,
    answer: 0,
    difficulty: d,
    meta: { cells },
  };
}

export default gen;
