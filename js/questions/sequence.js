// Örüntü: sıradaki öğeyi bul.
import { row, SAFE_COLORS } from "../draw.js";
import { KINDS, int, pick, sample, requireDifficulty, itemKey, itemSvg, randomItem, fillOptions, uniqueIndex } from "./util.js";

const gen = {
  id: "g1-sequence",
  type: "sequence",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const period = rng() < 0.5 ? 2 : 3;
    // Döngüdeki öğeler birbirinden farklı.
    const kinds = sample(rng, KINDS, period);
    const colors = Array.from({ length: period }, () => pick(rng, SAFE_COLORS));
    const cycle = kinds.map((k, i) => itemKey(k, colors[i]));
    const shownLen = period === 2 ? int(rng, 4, 5) : 5;
    const shown = Array.from({ length: shownLen }, (_, i) => cycle[i % period]);
    const correct = cycle[shownLen % period];
    const optionKeys = fillOptions(rng, correct, sample(rng, cycle, period), () => randomItem(rng));
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Soru işaretinin yerine hangisi gelmeli?",
      stem: { svg: row([...shown.map(itemSvg), null]) },
      options: optionKeys.map((k) => ({ svg: itemSvg(k) })),
      optionKeys,
      answer: 0,
      difficulty: d,
      meta: { shown },
    };
  },
  check(q) {
    const s = q.meta.shown;
    for (let p = 1; p + 2 <= s.length; p++) {
      if (s.every((v, i) => i < p || v === s[i - p])) return uniqueIndex(q.optionKeys, s[s.length - p]);
    }
    return -1;
  },
};

export default gen;
