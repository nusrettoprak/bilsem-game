// Küpe yukarıdan bakış: yapıya yukarıdan bakınca görülen kareler (taban izi).
// D1: en fazla 2×3 taban, 3-6 küp. D2: 3 sıra derinlik, 6-12 küp; en az bir sütun 2 katlı.
// Bütün seçenekler sol üste dayalı "merdiven" biçimleridir (cevap da öyle), böylece biçim türü ipucu vermez.
// Yukarıdan bakışta hangi yanın "ön" olduğu çocuk için belirsizdir: hiçbir çeldirici cevabın
// döndürülmüş ya da aynadaki hali olamaz. Aynı kare sayısında başka bir biçim her zaman vardır
// (taban en fazla 6 kare; 7 ve üzeri karede 3×3 içinde eşi yoktur).
import { topGrid, isoCubes, SAFE_COLORS } from "../draw.js";
import { pick, requireDifficulty, uniqueIndex } from "./util.js";

// Taban biçimleri (soldan sağa sütun uzunlukları); önce biçim seçilir ki her biçim eşit sıklıkta çıksın.
const FOOT = {
  1: [[2, 1], [2, 2], [2, 1, 1], [2, 2, 1], [1, 1, 1]],
  2: [[3, 1], [3, 2], [3, 3], [3, 1, 1], [3, 2, 1]],
};
const TOTAL = { 1: [3, 6], 2: [6, 12] };
// Seçenekler soru başına tek bir yönde çizilir (hepsi aynı yönde). D1'de yalnız resmin doğal iki
// okunuşu (olduğu gibi ya da çapraz), D2'de 8 yönün hepsi.
const TURNS = { 1: [0, 6], 2: [0, 1, 2, 3, 4, 5, 6, 7] };

/** Tabana yükseklik verir: her kare en az 1, en çok 3; arkadan öne ve soldan sağa hiç artmaz. */
function build(rng, foot, total) {
  const cells = foot.flatMap((h, x) => Array.from({ length: h }, (_, y) => ({ x, y })));
  const n = cells.length;
  const lo = Math.max(total[0], n + 1), hi = Math.min(total[1], 3 * n);
  const target = lo + Math.floor(rng() * (hi - lo + 1)); // en az bir sütun 2 katlı
  const h = new Map(cells.map(({ x, y }) => [`${x},${y}`, 1]));
  const at = (x, y) => h.get(`${x},${y}`) || 0;
  for (let sum = n; sum < target;) {
    const can = cells.filter(({ x, y }) => at(x, y) < 3 && (x === 0 || at(x - 1, y) > at(x, y)) && (y === 0 || at(x, y - 1) > at(x, y)));
    const { x, y } = pick(rng, can);
    h.set(`${x},${y}`, at(x, y) + 1);
    sum++;
  }
  return cells.flatMap(({ x, y }) => Array.from({ length: at(x, y) }, (_, z) => ({ x, y, z })));
}

// Merdiven biçimi: sütun uzunlukları (soldan sağa azalan), 3×3 içinde.
const cellsOf = (cols) => cols.flatMap((h, x) => Array.from({ length: h }, (_, y) => [x, y]));
const keyOf = (cells) => cells.map(([x, y]) => `${x},${y}`).sort().join("|");
const norm = (cells) => {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return keyOf(cells.map(([x, y]) => [x - mx, y - my]));
};
const D4 = [([x, y]) => [x, y], ([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x],
  ([x, y]) => [-x, y], ([x, y]) => [x, -y], ([x, y]) => [y, x], ([x, y]) => [-y, -x]];
const images = (cells) => new Set(D4.map((f) => norm(cells.map(f))));
const diff = (a, b) => { const A = new Set(a.split("|")), B = new Set(b.split("|")); return [...A].filter((x) => !B.has(x)).length + [...B].filter((x) => !A.has(x)).length; };
// D4[t]∘(x↔y) ile aynı dönüşümün sırası.
const PROBE = [[1, 0], [0, 2]];
const composeAcross = (t) => D4.findIndex((f) => PROBE.every(([x, y]) => `${f([y, x])}` === `${D4[t]([x, y])}`));
const classOf = (cells) => [...images(cells)].sort()[0];

// 3×3'e sığan bütün boş olmayan merdivenler (sütun uzunlukları a>=b>=c).
const STAIRS = [];
for (let a = 1; a <= 3; a++) for (let b = 0; b <= a; b++) for (let c = 0; c <= b; c++) STAIRS.push([a, b, c].filter((v) => v > 0));
const size = (cols) => cols.reduce((p, q) => p + q, 0);
const stairKey = (cols) => keyOf(cellsOf(cols));

const gen = {
  id: "g1-cubetop",
  type: "cubes",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    for (let tries = 0; ; tries++) {
      if (tries > 200) throw new Error("kuşbakışı sorusu üretilemedi");
      const foot = pick(rng, FOOT[d]);
      const cubes = build(rng, foot, TOTAL[d]);
      const W = foot.length, n = size(foot);
      const answer = stairKey(foot);
      const banned = images(cellsOf(foot));
      const ok = (cols) => !banned.has(norm(cellsOf(cols)));
      const front = Array.from({ length: W }, (_, x) => Math.max(...cubes.filter((c) => c.x === x).map((c) => c.z + 1)));
      // Kare sayıları iki çift olur ({n, n, m, m}, m = n±1): sayı hiçbir seçeneği öne çıkarmaz.
      // Hiçbir iki seçenek birbirinin döndürülmüş/aynalanmış hali olmaz (çocuk ikisini birden eleyemesin).
      const used = new Set([classOf(cellsOf(foot))]);
      const fresh = (cols) => ok(cols) && !used.has(classOf(cellsOf(cols)));
      const take = (cols) => { used.add(classOf(cellsOf(cols))); return stairKey(cols); };
      const keys = [answer];
      const twin = fresh(front) && size(front) === n ? front : pick(rng, STAIRS.filter((c) => size(c) === n && fresh(c)));
      if (!twin) continue;
      keys.push(take(twin));
      const frontFits = fresh(front) && Math.abs(size(front) - n) === 1;
      const ms = frontFits ? [size(front)] : [n - 1, n + 1].filter((m) => new Set(STAIRS.filter((c) => size(c) === m && fresh(c)).map((c) => classOf(cellsOf(c)))).size >= 2);
      if (!ms.length) continue;
      const m = pick(rng, ms);
      if (frontFits) keys.push(take(front));
      while (keys.length < 4) {
        const c = STAIRS.filter((x) => size(x) === m && fresh(x));
        if (!c.length) break;
        keys.push(take(pick(rng, c)));
      }
      if (keys.length < 4) continue;
      const turn = pick(rng, TURNS[d]);
      // Yapı yarı yarıya çapraz çevrilerek çizilir (x↔y; görünürlük kuralı simetrik). Seçenekler aynı
      // kalır, yön kaydı (meta.turn) çevirmeyi de içerir.
      const across = rng() < 0.5;
      const shown = across ? cubes.map(({ x, y, z }) => ({ x: y, y: x, z })) : cubes;
      const turnShown = across ? composeAcross(turn) : turn;
      const turned = keys.map((k) => norm(k.split("|").map((p) => D4[turn](p.split(",").map(Number)))));
      // "Diğerlerine en çok benzeyen" doğru cevap olmasın.
      const sums = turned.map((a) => turned.reduce((t, b) => t + diff(a, b), 0));
      if (sums.filter((v) => v <= sums[0]).length === 1) continue;
      const color = pick(rng, SAFE_COLORS);
      return {
        id: gen.id, type: gen.type, difficulty: d, answer: 0,
        prompt: "Bu yapıya yukarıdan bakınca hangisini görürsün?",
        stem: { svg: isoCubes(shown, { color }) },
        options: turned.map((k) => ({ svg: topGrid(k.split("|").map((p) => p.split(",").map(Number)), { cols: 3, rows: 3, color }) })),
        optionKeys: turned,
        meta: { cubes: shown, turn: turnShown },
      };
    }
  },
  check(q) {
    const cells = [...new Set(q.meta.cubes.map((c) => `${c.x},${c.y}`))].map((s) => s.split(",").map(Number));
    return uniqueIndex(q.optionKeys, norm(cells.map(D4[q.meta.turn])));
  },
};

export default gen;
