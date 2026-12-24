// Yapboz: "Bu iki parça birleşince hangisi olur?" Kare ızgarada bütün ve iki parça.
// Seçenekler aynı sayıda kareden bağlantılı bütünler; yalnızca doğru olan iki parçayla (döndürerek de) kurulabilir.
// D1: parçalar olduğu gibi yerleşir. D2: döndürmek gerekir (çoğunlukla turuncu parça).
import { pieceBox, puzzleStem } from "../draw.js";
import { int, pick, sample, requireDifficulty, uniqueIndex } from "./util.js";
import { shuffle } from "../engine/rng.js";

const BOX_W = 4, BOX_H = 3;
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const k = ([x, y]) => `${x},${y}`;

export function norm(cells) {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
}
const keyOf = (cells) => norm(cells).map(k).join(" ");
const rot = (cells) => norm(cells.map(([x, y]) => [-y, x]));
const rots = (cells) => [cells, rot(cells), rot(rot(cells)), rot(rot(rot(cells)))].map(norm);
const mirror = (cells) => norm(cells.map(([x, y]) => [-x, y]));
const canon = (cells) => rots(cells).map(keyOf).sort()[0];

function connected(cells) {
  const set = new Set(cells.map(k));
  const seen = new Set([k(cells[0])]);
  const stack = [cells[0]];
  while (stack.length) {
    const [x, y] = stack.pop();
    for (const [dx, dy] of N4) {
      const c = [x + dx, y + dy];
      if (set.has(k(c)) && !seen.has(k(c))) { seen.add(k(c)); stack.push(c); }
    }
  }
  return seen.size === cells.length;
}

const orients = (cells, rotate, flip) => {
  const base = rotate ? rots(cells) : [norm(cells)];
  return flip ? [...base, ...(rotate ? rots(mirror(cells)) : [mirror(cells)])] : base;
};

/** Bütün, a ve b parçalarıyla (rotate: döndürerek, flip: ters çevirerek de) tam kaplanabilir mi? */
export function canTile(whole, a, b, { rotate, flip = false }) {
  if (whole.length !== a.length + b.length) return false;
  const W = new Set(whole.map(k));
  const aOr = orients(a, rotate, flip);
  const bKeys = new Set(orients(b, rotate, flip).map(keyOf));
  for (const oa of aOr) {
    for (const w of whole) {
      const dx = w[0] - oa[0][0], dy = w[1] - oa[0][1];
      const placed = oa.map(([x, y]) => [x + dx, y + dy]);
      if (!placed.every((c) => W.has(k(c)))) continue;
      const used = new Set(placed.map(k));
      const rest = whole.filter((c) => !used.has(k(c)));
      if (bKeys.has(keyOf(rest))) return true;
    }
  }
  return false;
}

function grow(rng, n, inside) {
  const cells = [[int(rng, 0, BOX_W - 1), int(rng, 0, BOX_H - 1)]];
  for (let t = 0; cells.length < n && t < 200; t++) {
    const [x, y] = pick(rng, cells);
    const [dx, dy] = pick(rng, N4);
    const c = [x + dx, y + dy];
    if (inside(c) && !cells.some((p) => k(p) === k(c))) cells.push(c);
  }
  return cells.length === n ? cells : null;
}
const inBox = ([x, y]) => x >= 0 && y >= 0 && x < BOX_W && y < BOX_H;

function split(rng, whole) {
  const set = new Set(whole.map(k));
  for (let t = 0; t < 40; t++) {
    const size = int(rng, 2, whole.length - 2);
    const a = grow(rng, size, (c) => set.has(k(c)));
    if (!a) continue;
    // grow() rastgele kutu içinden başlar; başlangıç bütünün dışındaysa a geçersiz olabilir.
    if (!a.every((c) => set.has(k(c)))) continue;
    const used = new Set(a.map(k));
    const b = whole.filter((c) => !used.has(k(c)));
    if (b.length >= 2 && connected(b)) return [a, b];
  }
  return null;
}

// Bir kareyi kaldırıp başka bir komşu yere taşıyan çeşitlemeler.
function moves(whole) {
  const out = [];
  for (let i = 0; i < whole.length; i++) {
    const rest = whole.filter((_, j) => j !== i);
    if (!connected(rest)) continue;
    const set = new Set(rest.map(k));
    for (const [x, y] of rest) for (const [dx, dy] of N4) {
      const c = [x + dx, y + dy];
      if (!set.has(k(c)) && k(c) !== k(whole[i])) out.push([...rest, c]);
    }
  }
  return out;
}

function attempt(rng, d) {
  const n = d === 1 ? int(rng, 6, 7) : int(rng, 7, 8);
  const whole = grow(rng, n, inBox);
  if (!whole) return null;
  const parts = split(rng, whole);
  if (!parts) return null;
  const a = norm(parts[0]);
  let b = norm(parts[1]);
  if (d === 2) {
    const turned = shuffle([1, 2, 3], rng).map((r) => { let x = b; for (let i = 0; i < r; i++) x = rot(x); return x; })
      .find((bt) => !canTile(whole, a, bt, { rotate: false }));
    if (!turned) return null;
    b = turned;
  }
  const right = norm(whole);
  // Yanlışlar: biri doğrudan bir kare kaydırılmış olabilir; ötekiler bir "yem" bütün ve onun çeşitlemeleri.
  // Böylece doğru cevap "ötekilere en çok benzeyen" olmaz. Hiçbiri parçalar ters çevrilse bile kurulamaz.
  const seen = new Set([canon(right)]);
  const wrong = [];
  const fits = (w) => rots(w).find((r) => Math.max(...r.map((p) => p[0])) <= BOX_W - 1 && Math.max(...r.map((p) => p[1])) <= BOX_H - 1);
  const ok = (c) => {
    const w = c && norm(c);
    if (!w || w.length !== n || !connected(w) || seen.has(canon(w))) return null;
    if (canTile(w, a, b, { rotate: true, flip: true })) return null;
    return fits(w) || null;
  };
  const decoy = [1, 2, 3, 4, 5, 6].map(() => ok(grow(rng, n, inBox))).find(Boolean);
  if (!decoy) return null;
  seen.add(canon(decoy));
  wrong.push(decoy);
  const cands = shuffle([...shuffle(moves(decoy), rng).slice(0, 6), ...shuffle(moves(right), rng).slice(0, 2), ...[1, 2, 3].map(() => grow(rng, n, inBox))], rng);
  for (const c of cands) {
    if (wrong.length === 3) break;
    const w = ok(c);
    if (!w) continue;
    seen.add(canon(w));
    wrong.push(w);
  }
  if (wrong.length < 3) return null;
  return { a, b, wholes: [right, ...wrong] };
}

const gen = {
  id: "g1-puzzle",
  type: "puzzle",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    for (let t = 0; t < 60; t++) {
      const r = attempt(rng, d);
      if (!r) continue;
      return {
        id: gen.id, type: gen.type, difficulty: d, answer: 0,
        prompt: "Bu iki parça birleşince hangisi olur?",
        stem: { svg: puzzleStem(r.a, r.b) },
        options: r.wholes.map((w) => ({ svg: pieceBox(w, "green") })),
        optionKeys: r.wholes.map(keyOf),
        meta: r,
      };
    }
    throw new Error("yapboz üretilemedi");
  },
  check(q) {
    const { a, b, wholes } = q.meta;
    const ok = wholes.map((w) => canTile(w, a, b, { rotate: true }));
    return ok.filter(Boolean).length === 1 ? uniqueIndex(q.optionKeys, keyOf(wholes[ok.indexOf(true)])) : -1;
  },
};

export default gen;
