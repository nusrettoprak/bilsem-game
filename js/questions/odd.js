// Farklı olan: üçü aynı, biri farklı (renk ya da şekil).
import { SAFE_COLORS } from "../draw.js";
import { KINDS, pick, requireDifficulty, itemKey, itemSvg } from "./util.js";

const gen = {
  id: "g1-odd",
  type: "odd",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const kind = pick(rng, KINDS);
    const color = pick(rng, SAFE_COLORS);
    const base = itemKey(kind, color);
    const odd = rng() < 0.5
      ? itemKey(kind, pick(rng, SAFE_COLORS.filter((c) => c !== color)))
      : itemKey(pick(rng, KINDS.filter((k) => k !== kind)), color);
    const optionKeys = [odd, `${base}#0`, `${base}#1`, `${base}#2`];
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Hangisi diğerlerinden farklı?",
      stem: null,
      options: optionKeys.map((k) => ({ svg: itemSvg(k.replace(/#\d+$/, "")) })),
      optionKeys,
      answer: 0,
      difficulty: d,
      meta: { base, odd },
    };
  },
  check(q) {
    const keys = q.optionKeys.map((k) => k.replace(/#\d+$/, ""));
    const counts = keys.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});
    const vals = Object.values(counts).sort();
    if (vals.length !== 2 || vals[0] !== 1 || vals[1] !== 3) return -1;
    return keys.findIndex((k) => counts[k] === 1);
  },
};

export default gen;
