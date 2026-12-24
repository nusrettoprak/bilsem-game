// Sıra hafızası: bir sıra şekli kısa süre gör, sonra numarası sorulan yerdeki şekli bul.
// D1: 4 şekil (8 sn), tek yer; seçenekler gösterilen 4 şekil.
// D2: 5 şekil (10 sn), iki yer; seçenekler ikililer, 2x2 düzen (her konumda iki aday) — sayarak bulunamaz.
import { row, slotRow, SAFE_COLORS } from "../draw.js";
import { KINDS, sample, pick, requireDifficulty, itemKey, itemSvg, uniqueIndex } from "./util.js";

const MEMORY_PROMPT = "Bu sıraya dikkatlice bak.";

function shownRow(rng, n) {
  return sample(rng, KINDS, n).map((k) => itemKey(k, pick(rng, SAFE_COLORS)));
}

const gen = {
  id: "g1-memory-order",
  type: "memory",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const base = { id: gen.id, type: gen.type, difficulty: d, answer: 0 };
    if (d === 1) {
      const shown = shownRow(rng, 4);
      const a = Math.floor(rng() * 4);
      const optionKeys = [shown[a], ...shown.filter((_, i) => i !== a)];
      return {
        ...base,
        memory: { stimulus: { svg: row(shown.map(itemSvg)) }, ms: 8000, prompt: MEMORY_PROMPT },
        prompt: `${a + 1}. şekil hangisiydi?`,
        stem: { svg: slotRow(4, [a]) },
        options: optionKeys.map((k) => ({ svg: itemSvg(k) })),
        optionKeys,
        meta: { shown, asked: [a] },
      };
    }
    const shown = shownRow(rng, 5);
    const [a, b] = sample(rng, [0, 1, 2, 3, 4], 2).sort((x, y) => x - y);
    const near = (i, avoid) => {
      const close = [i - 1, i + 1].filter((j) => j >= 0 && j < 5 && !avoid.includes(j));
      return close.length ? pick(rng, close) : pick(rng, [0, 1, 2, 3, 4].filter((j) => !avoid.includes(j)));
    };
    const u = near(a, [a, b]);
    const v = near(b, [a, b, u]);
    const pairs = [[a, b], [u, b], [a, v], [u, v]].map(([x, y]) => [shown[x], shown[y]]);
    return {
      ...base,
      memory: { stimulus: { svg: row(shown.map(itemSvg)) }, ms: 10000, prompt: MEMORY_PROMPT },
      prompt: `${a + 1}. ve ${b + 1}. şekiller hangileriydi?`,
      stem: { svg: slotRow(5, [a, b]) },
      optionShape: "wide",
      options: pairs.map((p) => ({ svg: row(p.map(itemSvg)) })),
      optionKeys: pairs.map((p) => p.join("+")),
      meta: { shown, asked: [a, b] },
    };
  },
  check(q) {
    const { shown, asked } = q.meta;
    return uniqueIndex(q.optionKeys, asked.map((i) => shown[i]).join(asked.length > 1 ? "+" : ""));
  },
};

export default gen;
