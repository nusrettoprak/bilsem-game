// Parça–bütün: 4×4 karede eksik bir parça. D1: 3 kare, doğru parça boşlukla aynı yönde. D2: 4–5 kare,
// doğru parça 90°/180° döndürülmüş gösterilir. İki düzeyde de çeldiricilere hiçbir döndürme uymaz
// (aynı adanın zor sandıklarında döndürmek doğru yol; kolayda da döndüren çocuk yanılmasın).
import { wholeWithHole, pieceInBox, SAFE_COLORS } from "../draw.js";
import { pick, int, requireDifficulty } from "./util.js";

const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const key = (cells) => cells.map((c) => c.join(",")).sort().join("|");
/** Sola-üste çekilmiş, sıralı anahtar. */
export const norm = (cells) => {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return key(cells.map(([x, y]) => [x - mx, y - my]));
};
export const parseCells = (k) => k.split("|").map((p) => p.split(",").map(Number));
const rot = (cells) => cells.map(([x, y]) => [-y, x]);
const rotN = (cells, n) => { let c = cells; for (let i = 0; i < n; i++) c = rot(c); return c; };
const flip = (cells) => cells.map(([x, y]) => [-x, y]);
/** Dört döndürmenin anahtarları. */
export const rotations = (cells) => [0, 1, 2, 3].map((n) => norm(rotN(cells, n)));

/** Bağlı rastgele parça; inside verilirse yalnız 4×4 içinde büyür. */
function grow(rng, n, inside) {
  const ok = ([x, y]) => !inside || (x >= 0 && x <= 3 && y >= 0 && y <= 3);
  const cells = [inside ? [int(rng, 0, 3), int(rng, 0, 3)] : [0, 0]];
  while (cells.length < n) {
    const [x, y] = pick(rng, cells);
    const [dx, dy] = pick(rng, N4);
    const c = [x + dx, y + dy];
    if (ok(c) && !cells.some(([a, b]) => a === c[0] && b === c[1])) cells.push(c);
  }
  return cells;
}

/** Bir kare eklenmiş ya da (bağlılık korunarak) bir kare çıkarılmış parça. */
function resize(rng, cells) {
  if (rng() < 0.5) {
    for (;;) {
      const [x, y] = pick(rng, cells);
      const [dx, dy] = pick(rng, N4);
      const c = [x + dx, y + dy];
      if (!cells.some(([a, b]) => a === c[0] && b === c[1])) return [...cells, c];
    }
  }
  // Bir kare çıkar; parça bağlı kalacak kareyi deneyerek bul.
  for (const i of cells.map((_, i) => i).sort(() => rng() - 0.5)) {
    const rest = cells.filter((_, j) => j !== i);
    if (isConnected(rest)) return rest;
  }
  return cells;
}
function isConnected(cells) {
  const set = new Set(cells.map((c) => c.join(",")));
  const seen = new Set([cells[0].join(",")]);
  const stack = [cells[0]];
  while (stack.length) {
    const [x, y] = stack.pop();
    for (const [dx, dy] of N4) {
      const k = `${x + dx},${y + dy}`;
      if (set.has(k) && !seen.has(k)) { seen.add(k); stack.push([x + dx, y + dy]); }
    }
  }
  return seen.size === cells.length;
}

// Bir parça, döndürülerek boşluğa oturuyorsa uyar.
const fitsHole = (cells, hole) => rotations(cells).includes(norm(hole));

const gen = {
  id: "g1-partwhole",
  type: "partwhole",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const color = pick(rng, SAFE_COLORS);
    const n = d === 1 ? 3 : int(rng, 4, 5);
    let hole;
    for (;;) {
      hole = grow(rng, n, true);
      if (d === 1 || !rotations(flip(hole)).includes(norm(hole))) break;
    }
    const keys = [];
    const taken = new Set();
    const add = (cells) => {
      const k = norm(cells);
      if (taken.has(k)) return false;
      keys.push(k);
      // D2: bir seçeneğin hiçbir döndürmesi başka bir seçenekle aynı olmasın (aynı parça iki kez görünmesin).
      for (const r of d === 1 ? [k] : rotations(cells)) taken.add(r);
      return true;
    };
    if (d === 1) {
      add(hole);
      // Aynı büyüklükte iki farklı parça (L ise iki düz, düz ise iki L), sonra bir büyük/küçük parça.
      for (let t = 0; keys.length < 3; t++) {
        if (t > 2000) throw new Error("parça bulunamadı");
        const c = grow(rng, n, false);
        if (!fitsHole(c, hole)) add(c);
      }
      for (let t = 0; keys.length < 4; t++) {
        if (t > 2000) throw new Error("parça bulunamadı");
        add(resize(rng, hole));
      }
    } else {
      // 90° ya da 180°; 180°'de kendine benzeyen parçalarda (S gibi) 90° seçilir.
      const turns = [1, 2].filter((t) => norm(rotN(hole, t)) !== norm(hole));
      add(rotN(hole, pick(rng, turns)));
      add(rotN(flip(hole), int(rng, 0, 3)));
      for (let t = 0; keys.length < 3; t++) {
        if (t > 2000) throw new Error("parça bulunamadı");
        const c = grow(rng, n, false);
        if (!fitsHole(c, hole)) add(rotN(c, int(rng, 0, 3)));
      }
      for (let t = 0; keys.length < 4 && t < 200; t++) {
        const c = resize(rng, hole);
        if (c.length !== n) add(rotN(c, int(rng, 0, 3)));
      }
      for (let t = 0; keys.length < 4; t++) {
        if (t > 2000) throw new Error("parça bulunamadı");
        const c = grow(rng, n, false);
        if (!fitsHole(c, hole)) add(rotN(c, int(rng, 0, 3)));
      }
    }
    return {
      id: gen.id, type: gen.type, difficulty: d, answer: 0,
      prompt: "Hangi parça boşluğu tamamlar?",
      stem: { svg: wholeWithHole(hole, color) },
      options: keys.map((k) => ({ svg: pieceInBox(parseCells(k), color) })),
      optionKeys: keys,
      meta: { hole },
    };
  },
  check(q) {
    const hits = q.optionKeys.map((k, i) => (fitsHole(parseCells(k), q.meta.hole) ? i : -1)).filter((i) => i >= 0);
    return hits.length === 1 ? hits[0] : -1;
  },
};

export default gen;
