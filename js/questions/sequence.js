// Örüntü: sıradaki öğeyi bul.
// D1: AB / ABC tekrarı; yarısı "eksik olanı bul" (7 resimlik sırada boşluk herhangi bir yerde).
// D2: AAB / ABB tekrarı (iki tam tur) ya da birer artan/azalan zar noktaları.
// D3: AAB / ABB / ABCC resim sırası (8 öğe); boşluk başta ya da yan yana iki boşluk.
import { row, wrap, COLORS, OUTLINE, SAFE_COLORS } from "../draw.js";
import { icon, ICON_NAMES } from "../icons.js";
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
const iconKey = (n) => `icon|${n}`;
const svgOf = (key) => (key.startsWith("dots|") ? dotTile(key) : key.startsWith("icon|") ? icon(key.slice(5)) : itemSvg(key));

// "Eksik olanı bul": tam sıra + boşluk indeksleri.
function missingRow(rng, cycleNames, len, gaps, offset = 0) {
  const seq = Array.from({ length: len }, (_, i) => iconKey(cycleNames[(i + offset) % cycleNames.length]));
  const items = [...new Set(seq)];
  const others = () => iconKey(pick(rng, ICON_NAMES.filter((n) => !cycleNames.includes(n))));
  if (gaps.length === 1) {
    const right = seq[gaps[0]];
    const optionKeys = fillOptions(rng, right, sample(rng, items.filter((k) => k !== right), items.length - 1), others);
    return { seq, gaps, optionKeys, options: optionKeys.map((k) => ({ svg: svgOf(k) })) };
  }
  // İki boşluk: 2x2 düzen (her konumda iki aday, her biri iki kez) — sayarak bulunamaz.
  const [x, y] = gaps.map((g) => seq[g]);
  const u = pick(rng, items.filter((k) => k !== x));
  const v = pick(rng, items.filter((k) => k !== y));
  const pairs = [[x, y], [u, y], [x, v], [u, v]];
  return {
    seq, gaps,
    optionKeys: pairs.map((p) => p.join("+")),
    options: pairs.map((p) => ({ svg: row(p.map(svgOf), { gap: 8 }) })),
    optionShape: "wide",
  };
}

// Kolay: 7–8 resim, tekrarın herhangi bir yerinden başlar. Cevabın tek başına "en az görünen resim"
// olduğu satırlar yeniden çekilir; böylece resimleri saymak tahminden belirgin biçimde iyi sonuç vermez.
function missingEasy(rng) {
  for (;;) {
    const period = rng() < 0.5 ? 2 : 3;
    const len = int(rng, 7, 8);
    const r = missingRow(rng, sample(rng, ICON_NAMES, period), len, [int(rng, 0, len - 1)], int(rng, 0, period - 1));
    const items = [...new Set(r.seq)];
    const cnt = items.map((k) => r.seq.filter((v, i) => v === k && i !== r.gaps[0]).length);
    const a = items.indexOf(r.seq[r.gaps[0]]);
    const uniqueRarest = cnt.every((c, i) => i === a || c > cnt[a]);
    if (uniqueRarest) continue;
    return { ...r, cycle: period === 2 ? "AB" : "ABC" };
  }
}

function missingHard(rng) {
  const cycle = pick(rng, ["AAB", "ABB", "ABCC"]);
  const names = sample(rng, ICON_NAMES, cycle === "ABCC" ? 3 : 2);
  const letters = { A: names[0], B: names[1], C: names[2] };
  const cycleNames = [...cycle].map((c) => letters[c]);
  const two = rng() < 0.5;
  const gaps = two ? (() => { const g = int(rng, 0, 6); return [g, g + 1]; })() : [int(rng, 0, 1)];
  return { ...missingRow(rng, cycleNames, 8, gaps), cycle };
}

function missingQuestion(rng, d) {
  let r;
  do r = d === 1 ? missingEasy(rng) : missingHard(rng);
  while (fillGaps(r.seq.map((v, i) => (r.gaps.includes(i) ? null : v)), r.gaps) === null);
  const cells = r.seq.map((k, i) => (r.gaps.includes(i) ? null : svgOf(k)));
  return {
    prompt: r.gaps.length > 1 ? "Soru işaretlerinin yerine hangileri gelmeli?" : "Soru işaretinin yerine hangisi gelmeli?",
    stem: { svg: row(cells, { gap: 10 }) },
    options: r.options,
    optionKeys: r.optionKeys,
    ...(r.optionShape ? { optionShape: r.optionShape } : {}),
    meta: { kind: "missing", seq: r.seq, gaps: r.gaps, cycle: r.cycle },
  };
}

// İki tam turu gösteren (p ≤ uzunluk/2) bütün dönemlerle boşlukları doldurur; hepsi aynı sonucu vermezse null (belirsiz).
function fillGaps(seq, gaps) {
  let fill = null;
  for (let p = 1; p <= seq.length / 2; p++) {
    const val = new Map();
    let ok = true;
    seq.forEach((v, i) => {
      if (gaps.includes(i)) return;
      const c = i % p;
      if (val.has(c) && val.get(c) !== v) ok = false;
      val.set(c, v);
    });
    if (!ok || !gaps.every((g) => val.has(g % p))) continue;
    const f = gaps.map((g) => val.get(g % p)).join("+");
    if (fill !== null && fill !== f) return null;
    fill = f;
  }
  return fill;
}

function easy(rng) {
  const period = rng() < 0.5 ? 2 : 3;
  // Döngüdeki öğeler birbirinden farklı.
  const kinds = sample(rng, KINDS, period);
  const colors = Array.from({ length: period }, () => pick(rng, SAFE_COLORS));
  const cycle = kinds.map((k, i) => itemKey(k, colors[i]));
  const shownLen = period === 2 ? int(rng, 4, 5) : 5;
  const shown = Array.from({ length: shownLen }, (_, i) => cycle[i % period]);
  const optionKeys = fillOptions(rng, cycle[shownLen % period], sample(rng, cycle, period), () => randomItem(rng));
  return { shown, optionKeys, meta: { shown, kind: "next" } };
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
  difficulties: [1, 2, 3],
  make(rng, d) {
    requireDifficulty(gen, d);
    if (d === 3 || (d === 1 && rng() < 0.5)) {
      return { id: gen.id, type: gen.type, answer: 0, difficulty: d, ...missingQuestion(rng, d) };
    }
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
    if (q.meta.kind === "missing") {
      // Boşluklar oracle'a görünmez: yalnız bilinen öğelerden çözülür.
      const fill = fillGaps(q.meta.seq.map((v, i) => (q.meta.gaps.includes(i) ? null : v)), q.meta.gaps);
      return fill ? uniqueIndex(q.optionKeys, fill) : -1;
    }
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
