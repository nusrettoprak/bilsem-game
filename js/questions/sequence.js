// Örüntü: sıradaki öğeyi bul.
// D1: AB / ABC tekrarı. D2: AAB / ABB tekrarı (iki tam tur) ya da birer artan/azalan zar noktaları.
import { row, wrap, COLORS, OUTLINE, SAFE_COLORS } from "../draw.js";
import { KINDS, int, pick, sample, requireDifficulty, itemKey, itemSvg, randomItem, fillOptions, uniqueIndex } from "./util.js";

// Zar yüzü düzeni (1-6).
const PIPS = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

const dotsKey = (n, color) => `dots|${n}|${color}`;
function dotTile(key) {
  const [, n, color] = key.split("|");
  const pips = PIPS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${COLORS[color]}" stroke="${OUTLINE}" stroke-width="3"/>`).join("");
  return wrap(`<rect x="6" y="6" width="88" height="88" rx="16" fill="#fffdf5" stroke="${OUTLINE}" stroke-width="3"/>${pips}`, 100, 100);
}
const svgOf = (key) => (key.startsWith("dots|") ? dotTile(key) : itemSvg(key));

function easy(rng) {
  const period = rng() < 0.5 ? 2 : 3;
  // Döngüdeki öğeler birbirinden farklı.
  const kinds = sample(rng, KINDS, period);
  const colors = Array.from({ length: period }, () => pick(rng, SAFE_COLORS));
  const cycle = kinds.map((k, i) => itemKey(k, colors[i]));
  const shownLen = period === 2 ? int(rng, 4, 5) : 5;
  const shown = Array.from({ length: shownLen }, (_, i) => cycle[i % period]);
  const optionKeys = fillOptions(rng, cycle[shownLen % period], sample(rng, cycle, period), () => randomItem(rng));
  return { shown, optionKeys, meta: { shown } };
}

function repeat(rng) {
  const kinds = sample(rng, KINDS, 2);
  const colors = sample(rng, SAFE_COLORS, 2);
  const [a, b] = kinds.map((k, i) => itemKey(k, colors[i]));
  const cycle = rng() < 0.5 ? [a, a, b] : [a, b, b];
  const shown = [...cycle, ...cycle];
  const optionKeys = fillOptions(rng, cycle[0], [cycle[0] === a ? b : a], () => randomItem(rng));
  return { shown, optionKeys, meta: { shown } };
}

function grow(rng) {
  const color = pick(rng, SAFE_COLORS);
  const up = rng() < 0.5;
  const len = rng() < 0.5 ? 3 : 4;
  // Sıradaki sayı 1-6 arasında kalsın.
  const first = up ? int(rng, 1, 6 - len) : int(rng, len + 1, 6);
  const step = up ? 1 : -1;
  const ns = Array.from({ length: len }, (_, i) => first + i * step);
  const next = first + len * step;
  // Çeldiriciler: dizide olmayan bir sayı + dizinin son iki sayısı.
  // Böylece "dizide görmediğim tek seçenek" kestirmesi işe yaramaz.
  const unseen = [1, 2, 3, 4, 5, 6].filter((n) => n !== next && !ns.includes(n));
  const optionKeys = [next, pick(rng, unseen), ns[len - 1], ns[len - 2]].map((n) => dotsKey(n, color));
  const shown = ns.map((n) => dotsKey(n, color));
  return { shown, optionKeys, meta: { shown, grow: true } };
}

const gen = {
  id: "g1-sequence",
  type: "sequence",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const { shown, optionKeys, meta } = d === 1 ? easy(rng) : rng() < 0.5 ? repeat(rng) : grow(rng);
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Soru işaretinin yerine hangisi gelmeli?",
      stem: { svg: row([...shown.map(svgOf), null]) },
      options: optionKeys.map((k) => ({ svg: svgOf(k) })),
      optionKeys,
      answer: 0,
      difficulty: d,
      meta,
    };
  },
  check(q) {
    const s = q.meta.shown;
    if (q.meta.grow) {
      const [, n1, color] = s[s.length - 1].split("|");
      const n0 = +s[s.length - 2].split("|")[1];
      return uniqueIndex(q.optionKeys, dotsKey(2 * n1 - n0, color));
    }
    for (let p = 1; p + 2 <= s.length; p++) {
      if (s.every((v, i) => i < p || v === s[i - p])) return uniqueIndex(q.optionKeys, s[s.length - p]);
    }
    return -1;
  },
};

export default gen;
