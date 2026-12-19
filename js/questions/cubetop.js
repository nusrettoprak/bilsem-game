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
  1: [[2, 1], [2, 2], [2, 1, 1], [2, 2, 1]],
  2: [[3, 1], [3, 2], [3, 3], [3, 1, 1], [3, 2, 1]],
};
const TOTAL = { 1: [3, 6], 2: [6, 12] };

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
      const sameCount = STAIRS.filter((c) => size(c) === n && ok(c));
      const near = STAIRS.filter((c) => Math.abs(size(c) - n) === 1 && ok(c));
      const others = STAIRS.filter(ok);
      if (!sameCount.length) continue;
      const keys = [answer];
      const add = (cols) => { if (cols && keys.length < 4 && !keys.includes(stairKey(cols))) keys.push(stairKey(cols)); };
      add(pick(rng, sameCount));
      if (ok(front)) add(front);
      add(near.length ? pick(rng, near) : null);
      for (let k = 0; keys.length < 4 && k < 100; k++) add(pick(rng, others));
      if (keys.length < 4) continue;
      const color = pick(rng, SAFE_COLORS);
      return {
        id: gen.id, type: gen.type, difficulty: d, answer: 0,
        prompt: "Bu yapıya yukarıdan bakınca hangisini görürsün?",
        stem: { svg: isoCubes(cubes, { color }) },
        options: keys.map((k) => ({ svg: topGrid(k.split("|").map((p) => p.split(",").map(Number)), { cols: 3, rows: 3, color }) })),
        optionKeys: keys,
        meta: { cubes },
      };
    }
  },
  check(q) {
    const cells = [...new Set(q.meta.cubes.map((c) => `${c.x},${c.y}`))].map((s) => s.split(",").map(Number));
    return uniqueIndex(q.optionKeys, norm(cells));
  },
};

export default gen;
