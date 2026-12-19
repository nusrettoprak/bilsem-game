// Gölge: renkli resmin tam siyah gölgesini bul (aynası çeldirici).
import { icon, ASYMMETRIC_ICONS } from "../icons.js";
import { pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

const silKey = (name, flip) => `sil|${name}|m${flip ? 1 : 0}`;

const gen = {
  id: "g1-shadow",
  type: "shadow",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const subject = pick(rng, ASYMMETRIC_ICONS);
    const flip = rng() < 0.5;
    const others = sample(rng, ASYMMETRIC_ICONS.filter((n) => n !== subject), 2);
    // Diğer nesnelerin yönü ayrı seçilir: yön tek başına cevabı ele vermesin.
    const opts = [[subject, flip], [subject, !flip], [others[0], rng() < 0.5], [others[1], rng() < 0.5]];
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Bu resmin gölgesi hangisi?",
      stem: { svg: icon(subject, { flip, size: 200 }) },
      options: opts.map(([n, f]) => ({ svg: icon(n, { flip: f, silhouette: true }) })),
      optionKeys: opts.map(([n, f]) => silKey(n, f)),
      answer: 0,
      difficulty: d,
      meta: { subject, flip },
    };
  },
  check(q) {
    return uniqueIndex(q.optionKeys, silKey(q.meta.subject, q.meta.flip));
  },
};

export default gen;
