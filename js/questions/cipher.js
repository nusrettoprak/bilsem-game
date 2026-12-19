// Şifre (harfsiz): anahtar şekilleri resimlere eşler. D1: tek şeklin karşılığı.
// D2: 3 şekillik şifrenin resim sırası; seçenekler aynı resimlerin sıralamaları (karşılaştırarak bulunamaz).
import { icon, ICON_NAMES } from "../icons.js";
import { shape, cipherStem, place, wrap } from "../draw.js";
import { KINDS, pick, sample, requireDifficulty, uniqueIndex, ORDER_SETS } from "./util.js";

const SYMBOL_COLOR = "purple";
const sym = (k) => shape(k, { color: SYMBOL_COLOR });
const CELL = 100;
const iconRow = (names) => wrap(names.map((n, i) => place(icon(n), i * CELL + 6, 6, CELL - 12, CELL - 12)).join(""), names.length * CELL, CELL);

const gen = {
  id: "g1-cipher",
  type: "cipher",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const shapes = sample(rng, KINDS, 4);
    const icons = sample(rng, ICON_NAMES, 4);
    const key = shapes.map((s, i) => ({ shape: s, icon: icons[i] }));
    const decode = (s) => key.find((p) => p.shape === s).icon;
    const pairs = key.map((p) => [sym(p.shape), icon(p.icon)]);
    const base = { id: gen.id, type: gen.type, difficulty: d, answer: 0 };
    if (d === 1) {
      const code = [pick(rng, shapes)];
      const right = decode(code[0]);
      const optionKeys = [right, ...icons.filter((n) => n !== right)];
      return {
        ...base,
        prompt: "Bu şeklin şifresi hangisi?",
        stem: { svg: cipherStem(pairs, code.map(sym)) },
        options: optionKeys.map((n) => ({ svg: icon(n) })),
        optionKeys,
        meta: { key, code },
      };
    }
    const code = sample(rng, shapes, 3);
    const decoded = code.map(decode);
    const rows = pick(rng, ORDER_SETS).map((p) => p.map((i) => decoded[i]));
    return {
      ...base,
      prompt: "Bu şifre hangi resimlere karşılık gelir?",
      optionShape: "wide",
      stem: { svg: cipherStem(pairs, code.map(sym)) },
      options: rows.map((r) => ({ svg: iconRow(r) })),
      optionKeys: rows.map((r) => r.join("|")),
      meta: { key, code },
    };
  },
  check(q) {
    const { key, code } = q.meta;
    const decoded = code.map((s) => key.find((p) => p.shape === s)?.icon);
    return uniqueIndex(q.optionKeys, decoded.join("|"));
  },
};

export default gen;
