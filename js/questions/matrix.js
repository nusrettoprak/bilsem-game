// Matris: satırda renk, sütunda şekil aynı; boş kareye geleni bul.
import { grid, SAFE_COLORS } from "../draw.js";
import { KINDS, int, sample, requireDifficulty, itemKey, itemSvg, uniqueIndex } from "./util.js";

const gen = {
  id: "g1-matrix",
  type: "matrix",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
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
    const gap = cells.indexOf(null);
    const r = Math.floor(gap / 2), c = gap % 2;
    const sameCol = cells[(1 - r) * 2 + c]; // aynı sütundaki diğer hücre -> şekil
    const sameRow = cells[r * 2 + (1 - c)]; // aynı satırdaki diğer hücre -> renk
    const key = itemKey(sameCol.split("|")[0], sameRow.split("|")[1]);
    return uniqueIndex(q.optionKeys, key);
  },
};

export default gen;
