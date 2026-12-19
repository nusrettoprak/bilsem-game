// Görsel hafıza: resmi kısa süre gör, sonra soruyu cevapla.
// D1: tek nesne, "hangisini gördün?". D2: 4 nesne, "hangisi yoktu?" (hepsini akılda tutmak gerekir).
// D3: 3 nesnelik sıra, "hangi sırayı gördün?"; seçenekler aynı 3 nesnenin farklı sıralamaları.
import { icon, ICON_NAMES } from "../icons.js";
import { place, wrap } from "../draw.js";
import { pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

const CELL = 100;
const row = (names) => wrap(names.map((n, i) => place(icon(n), i * CELL + 6, 6, CELL - 12, CELL - 12)).join(""), names.length * CELL, CELL);
const grid2 = (names) => wrap(names.map((n, i) => place(icon(n), (i % 2) * CELL + 6, Math.floor(i / 2) * CELL + 6, CELL - 12, CELL - 12)).join(""), 2 * CELL, 2 * CELL);

function easy(rng) {
  const shown = pick(rng, ICON_NAMES);
  const optionKeys = [shown, ...sample(rng, ICON_NAMES.filter((n) => n !== shown), 3)];
  return {
    memory: { stimulus: { svg: icon(shown, { size: 220 }) }, ms: 5000, prompt: "Bu resme dikkatlice bak." },
    prompt: "Az önce hangisini gördün?",
    options: optionKeys.map((n) => ({ svg: icon(n) })),
    optionKeys,
    meta: { shown },
  };
}

function missing(rng) {
  const shown = sample(rng, ICON_NAMES, 4);
  const absent = pick(rng, ICON_NAMES.filter((n) => !shown.includes(n)));
  const optionKeys = [absent, ...sample(rng, shown, 3)];
  return {
    memory: { stimulus: { svg: grid2(shown) }, ms: 6000, prompt: "Bu resimdekilere dikkatlice bak." },
    prompt: "Hangisi resimde yoktu?",
    options: optionKeys.map((n) => ({ svg: icon(n) })),
    optionKeys,
    meta: { shown },
  };
}

// 3 nesnenin 6 sıralaması (konum dizinleri). Kimlik = gösterilen sıra.
const PERMS = [[0, 1, 2], [1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0], [2, 0, 1]];
const sameAt = (p, q) => p.filter((x, i) => x === q[i]).length;
const print = (set, i) => set.filter((_, j) => j !== i).map((q) => sameAt(set[i], q)).sort().join(",");
// Gösterilen sıra + 3 başka sıralama; doğru cevap seçenekleri birbiriyle karşılaştırarak ayırt edilemesin
// (aynı "parmak izi" başka bir seçenekte de olsun).
const ORDER_SETS = [];
for (let a = 1; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) {
  const set = [PERMS[0], PERMS[a], PERMS[b], PERMS[c]];
  const mine = print(set, 0);
  if (set.filter((_, i) => print(set, i) === mine).length >= 2) ORDER_SETS.push(set);
}

function order(rng) {
  const shown = sample(rng, ICON_NAMES, 3);
  const rows = pick(rng, ORDER_SETS).map((p) => p.map((i) => shown[i]));
  return {
    memory: { stimulus: { svg: row(shown) }, ms: 6000, prompt: "Bu sıraya dikkatlice bak." },
    prompt: "Hangi sırayı gördün?",
    optionShape: "wide",
    options: rows.map((r) => ({ svg: row(r) })),
    optionKeys: rows.map((r) => r.join("|")),
    meta: { shown },
  };
}

const gen = {
  id: "g1-memory",
  type: "memory",
  difficulties: [1, 2, 3],
  make(rng, d) {
    requireDifficulty(gen, d);
    const q = d === 1 ? easy(rng) : d === 2 ? missing(rng) : order(rng);
    return { id: gen.id, type: gen.type, stem: null, answer: 0, difficulty: d, ...q };
  },
  check(q) {
    if (q.difficulty === 2) {
      const absent = q.optionKeys.filter((k) => !q.meta.shown.includes(k));
      return absent.length === 1 ? q.optionKeys.indexOf(absent[0]) : -1;
    }
    return uniqueIndex(q.optionKeys, q.difficulty === 3 ? q.meta.shown.join("|") : q.meta.shown);
  },
};

export default gen;
