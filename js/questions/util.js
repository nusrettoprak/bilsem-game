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

/**
 * Doğru sayıyı içeren art arda 4 sayı (>= 1), küçükten büyüğe.
 * Başlangıç rastgele kaydırılır ki doğru cevap her kutuya düşebilsin.
 */
export function numberOptions(n, rng) {
  const lo = Math.max(1, n - 3);
  const start = lo + Math.floor(rng() * (n - lo + 1));
  return [0, 1, 2, 3].map((i) => start + i);
}

/** Sayı cevaplı soru alanları. */
export function numberAnswer(n, rng) {
  const nums = numberOptions(n, rng);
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

// 3 nesnenin 6 sıralaması (konum dizinleri). Kimlik = gösterilen sıra.
const PERMS = [[0, 1, 2], [1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0], [2, 0, 1]];
const sameAt = (p, q) => p.filter((x, i) => x === q[i]).length;
const print = (set, i) => set.filter((_, j) => j !== i).map((q) => sameAt(set[i], q)).sort().join(",");
// Doğru sıra (kimlik) + 3 başka sıralama; doğru cevap seçenekleri birbiriyle karşılaştırarak ayırt edilemesin
// (aynı "parmak izi" başka bir seçenekte de olsun).
export const ORDER_SETS = [];
for (let a = 1; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) {
  const set = [PERMS[0], PERMS[a], PERMS[b], PERMS[c]];
  const mine = print(set, 0);
  if (set.filter((_, i) => print(set, i) === mine).length >= 2) ORDER_SETS.push(set);
}
