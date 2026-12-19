// Üreteçler için ortak yardımcılar.
import { shape, SAFE_COLORS } from "../draw.js";

export const KINDS = ["square", "circle", "triangle", "star", "heart", "diamond"];

export const int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

/** Diziden n farklı öğe (sıra rastgele). */
export function sample(rng, arr, n) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

export function requireDifficulty(gen, d) {
  if (!gen.difficulties.includes(d)) throw new Error(`${gen.id}: zorluk ${d} yok`);
}

/** "kind|color" anahtarlı şekil öğeleri. */
export const itemKey = (kind, color) => `${kind}|${color}`;
export const itemSvg = (key) => {
  const [kind, color] = key.split("|");
  return shape(kind, { color });
};
export const randomItem = (rng) => itemKey(pick(rng, KINDS), pick(rng, SAFE_COLORS));

/**
 * Doğru anahtar + aday çeldiricilerden 4 farklı anahtar.
 * Adaylar yetmezse fallback() ile (sınırlı denemeyle) yenileri üretilir.
 */
export function fillOptions(rng, correct, candidates, fallback) {
  const keys = [correct];
  for (const c of candidates) if (keys.length < 4 && !keys.includes(c)) keys.push(c);
  for (let tries = 0; keys.length < 4; tries++) {
    if (tries > 500) throw new Error("çeldirici bulunamadı");
    const c = fallback();
    if (!keys.includes(c)) keys.push(c);
  }
  return keys;
}

/** Doğru sayı + en yakın 3 farklı sayı (>= 1), küçükten büyüğe. */
export function numberOptions(n) {
  const out = [n];
  for (let d = 1; out.length < 4; d++) {
    if (n - d >= 1 && out.length < 4) out.push(n - d);
    if (out.length < 4) out.push(n + d);
  }
  return out.sort((a, b) => a - b);
}

/** Sayı cevaplı soru alanları. */
export function numberAnswer(n) {
  const nums = numberOptions(n);
  return {
    options: nums.map((x) => ({ text: String(x) })),
    optionKeys: nums.map((x) => `n=${x}`),
    answer: nums.indexOf(n),
    shuffleOptions: false,
  };
}

/** Anahtarı verilen tek seçeneğin yeri; yoksa ya da birden çoksa -1. */
export function uniqueIndex(keys, key) {
  const hits = keys.map((k, i) => (k === key ? i : -1)).filter((i) => i >= 0);
  return hits.length === 1 ? hits[0] : -1;
}
