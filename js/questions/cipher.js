// Şifre (harfsiz): anahtar şekilleri resimlere eşler.
// D1: 3 şekillik şifrenin resim sırası; seçenekler aynı resimlerin sıralamaları (karşılaştırarak bulunamaz).
// D2: anahtarda bir eşleşme gizli; çözülmüş bir örnekten çıkarılır, sonra yeni şifre çözülür.
//     Seçenekler: {doğru, gizli şeklin yerinde başka resim} × {doğru sıra, iki resmin yeri değişmiş}.
import { icon, ICON_NAMES, MADE_ICONS } from "../icons.js";
import { shape, cipherStem, place, wrap } from "../draw.js";
import { shuffle } from "../engine/rng.js";
import { KINDS, pick, sample, requireDifficulty, uniqueIndex, ORDER_SETS } from "./util.js";

const SYMBOL_COLOR = "purple";
const sym = (k) => shape(k, { color: SYMBOL_COLOR });
const CELL = 100;
const iconRow = (names) => wrap(names.map((n, i) => place(icon(n), i * CELL + 6, 6, CELL - 12, CELL - 12)).join(""), names.length * CELL, CELL);
const ICONS = [...ICON_NAMES, ...MADE_ICONS];
const SWAPS = [[0, 1], [0, 2], [1, 2]];

const gen = {
  id: "g1-cipher",
  type: "cipher",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const shapes = sample(rng, KINDS, 4);
    const icons = sample(rng, ICONS, 4);
    const key = shapes.map((s, i) => ({ shape: s, icon: icons[i] }));
    const decode = (s) => key.find((p) => p.shape === s).icon;
    const base = { id: gen.id, type: gen.type, difficulty: d, answer: 0, optionShape: "wide" };
    if (d === 1) {
      const code = sample(rng, shapes, 3);
      const decoded = code.map(decode);
      const rows = pick(rng, ORDER_SETS).map((p) => p.map((i) => decoded[i]));
      return {
        ...base,
        prompt: "Bu şifre hangi resimlere karşılık gelir?",
        stem: { svg: cipherStem(key.map((p) => [sym(p.shape), icon(p.icon)]), code.map(sym)) },
        options: rows.map((r) => ({ svg: iconRow(r) })),
        optionKeys: rows.map((r) => r.join("|")),
        meta: { key, code },
      };
    }
    const hidden = pick(rng, shapes);
    const known = shapes.filter((s) => s !== hidden);
    // Örnek: gizli şekil + iki bilinen şekil. Soru: gizli şekil + örnekte kalan bilinen şekil +
    // bir bilinen şekil daha; yanlış seçeneklerde gizli şeklin yerine sorulmayan bilinen şeklin resmi gelir.
    const [k1, k2, k3] = shuffle(known, rng);
    const example = shuffle([hidden, k1, k2], rng);

    const code = shuffle([hidden, k2, k3], rng);
    const right = code.map(decode);
    const wrongIcon = decode(k1);
    const at = code.indexOf(hidden);
    const wrong = right.map((x, i) => (i === at ? wrongIcon : x));
    const sw = pick(rng, SWAPS);
    const swap = (row) => { const r = [...row]; [r[sw[0]], r[sw[1]]] = [r[sw[1]], r[sw[0]]]; return r; };
    const rows = [right, wrong, swap(right), swap(wrong)];
    return {
      ...base,
      prompt: "Örneğe bak. Bu şifre hangi resimlere karşılık gelir?",
      stem: {
        svg: cipherStem(
          key.map((p) => [sym(p.shape), p.shape === hidden ? null : icon(p.icon)]),
          code.map(sym),
          { code: example.map(sym), icons: example.map((s) => icon(decode(s))) },
        ),
      },
      options: rows.map((r) => ({ svg: iconRow(r) })),
      optionKeys: rows.map((r) => r.join("|")),
      meta: { key, hidden, example, code },
    };
  },
  check(q) {
    const { key, code } = q.meta;
    const decoded = code.map((s) => key.find((p) => p.shape === s)?.icon);
    return uniqueIndex(q.optionKeys, decoded.join("|"));
  },
};

export default gen;
