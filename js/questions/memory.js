// Görsel hafıza: resmi kısa süre gör, sonra soruyu cevapla.
// D1: tek nesne, "hangisini gördün?". D2: 4 nesne, "hangisi yoktu?" (hepsini akılda tutmak gerekir).
// D3: 3 nesnelik sıra, "hangi sırayı gördün?" (sıra da hatırlanmalı).
import { icon, ICON_NAMES } from "../icons.js";
import { place, wrap } from "../draw.js";
import { pick, sample, requireDifficulty, uniqueIndex } from "./util.js";
import { shuffle } from "../engine/rng.js";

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

function order(rng) {
  const shown = sample(rng, ICON_NAMES, 3);
  const [a, b, c] = shown;
  const other = pick(rng, ICON_NAMES.filter((n) => !shown.includes(n)));
  const slot = Math.floor(rng() * 3);
  const replaced = shown.map((n, i) => (i === slot ? other : n));
  const swaps = shuffle([[b, a, c], [a, c, b], [c, b, a]], rng).slice(0, 2);
  const rows = [shown, ...swaps, replaced];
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
