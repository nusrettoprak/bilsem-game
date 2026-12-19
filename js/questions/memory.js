// Görsel hafıza: resmi kısa süre gör, sonra hangisi olduğunu bul.
import { icon, ICON_NAMES } from "../icons.js";
import { pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

const gen = {
  id: "g1-memory",
  type: "memory",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const shown = pick(rng, ICON_NAMES);
    const optionKeys = [shown, ...sample(rng, ICON_NAMES.filter((n) => n !== shown), 3)];
    return {
      id: gen.id,
      type: gen.type,
      memory: { stimulus: { svg: icon(shown, { size: 220 }) }, ms: 5000, prompt: "Bu resme dikkatlice bak." },
      prompt: "Az önce hangisini gördün?",
      stem: null,
      options: optionKeys.map((n) => ({ svg: icon(n) })),
      optionKeys,
      answer: 0,
      difficulty: d,
      meta: { shown },
    };
  },
  check(q) {
    return uniqueIndex(q.optionKeys, q.meta.shown);
  },
};

export default gen;
