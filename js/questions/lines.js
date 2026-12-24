// Çizgi takibi: soldaki 4 karakterden birinin çizgisini izle, sağdaki hangi şekle ulaştığını bul.
// Çizgiler sütunlar arasında komşu yer değiştirerek kesişir; hepsi aynı renk (renkle çözülemez).
// D1: 1–3 kesişme, D2: en az 4 kesişme. Hedef şekil her başlangıç için eşit olasılıklı (tahminle bulunamaz).
import { linesStem, SAFE_COLORS } from "../draw.js";
import { icon, ICON_GROUPS, ICON_TR } from "../icons.js";
import { KINDS, sample, pick, requireDifficulty, itemKey, itemSvg, uniqueIndex } from "./util.js";

// Bir adımda yapılabilecek (birbirine değmeyen) komşu yer değiştirmeler.
const STEP_SWAPS = [[], [[0, 1]], [[1, 2]], [[2, 3]], [[0, 1], [2, 3]]];
const RULES = { 1: { steps: 3, min: 1, max: 3 }, 2: { steps: 5, min: 4, max: 7 } };

/** slots[j][line] = j. sütunda çizginin bulunduğu sıra. */
export function trace(steps) {
  let at = [0, 1, 2, 3]; // çizgi -> sıra
  const slots = [at];
  for (const swaps of steps) {
    const bySlot = [0, 1, 2, 3].map((s) => at.indexOf(s));
    for (const [a, b] of swaps) [bySlot[a], bySlot[b]] = [bySlot[b], bySlot[a]];
    at = [0, 1, 2, 3].map((line) => bySlot.indexOf(line));
    slots.push(at);
  }
  return slots;
}

const cap = (s) => s[0].toLocaleUpperCase("tr") + s.slice(1);

const gen = {
  id: "g1-lines",
  type: "lines",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const rule = RULES[d];
    // Önce soru ve hedef eşit olasılıkla seçilir (başlangıç sırası cevabı ele vermesin),
    // sonra o hedefe giden bir çizgi düzeni aranır. Düz karşı ancak çizgi en az iki kez kesişip döndüyse.
    const asked = Math.floor(rng() * 4);
    const target = Math.floor(rng() * 4);
    let steps;
    let perm;
    let askedCrossings;
    for (;;) {
      steps = Array.from({ length: rule.steps }, () => pick(rng, STEP_SWAPS));
      const crossings = steps.reduce((n, st) => n + st.length, 0);
      if (crossings < rule.min || crossings > rule.max) continue;
      const slots = trace(steps);
      perm = slots.at(-1);
      if (perm[asked] !== target) continue;
      askedCrossings = slots.reduce((n, col, j) => n + (j > 0 && col[asked] !== slots[j - 1][asked] ? 1 : 0), 0);
      if (target === asked && askedCrossings < 2) continue;
      break;
    }
    const starts = sample(rng, ICON_GROUPS.animals, 4);
    const ends = sample(rng, KINDS, 4).map((k) => itemKey(k, pick(rng, SAFE_COLORS)));
    const { svg, ys } = linesStem(trace(steps), starts.map((n) => icon(n)), ends.map(itemSvg), asked);
    const answerKey = ends[perm[asked]];
    const optionKeys = [answerKey, ...ends.filter((k) => k !== answerKey)];
    return {
      id: gen.id,
      type: gen.type,
      difficulty: d,
      answer: 0,
      prompt: `${cap(ICON_TR[starts[asked]])} hangi şekle ulaşır?`,
      stem: { svg },
      options: optionKeys.map((k) => ({ svg: itemSvg(k) })),
      optionKeys,
      meta: { steps, perm, asked, starts, ends, ys, askedCrossings, crossings: steps.reduce((n, s) => n + s.length, 0) },
    };
  },
  check(q) {
    const { steps, asked, ends } = q.meta;
    return uniqueIndex(q.optionKeys, ends[trace(steps).at(-1)[asked]]);
  },
};

export default gen;
