// Simetri tamamlama: kesik çizgi aynadır; sol yarının aynadaki görüntüsü (sağ yarı) bulunur.
// D1: 3×4 yarım, 1 renk, 3–5 hücre. D2: 4×4 yarım, 2 renk, 5–7 hücre.
// Çeldiriciler: kaydırılmış kopya (aynalanmamış), bir hücresi kaymış ayna, baş aşağı ayna.
// D3: yatay ayna. 4×3 üst yarı, 2 renk, 5–7 hücre; alt yarı bulunur. Çeldiriciler: kopya,
// bir hücresi kaymış ayna, sağı soluna dönmüş ayna.
import { mirrorGrid, halfGrid, SAFE_COLORS } from "../draw.js";
import { pick, int, sample, requireDifficulty } from "./util.js";

const H = 4;
const keyOf = (cells) => cells.map(({ x, y, c }) => `${x},${y},${c}`).sort().join("|");
export const parseHalf = (k) => k.split("|").map((p) => { const [x, y, c] = p.split(","); return { x: +x, y: +y, c }; });
export const mirrorKey = (left, w) => keyOf(left.map(({ x, y, c }) => ({ x: w - 1 - x, y, c })));

function moveOne(rng, cells, w, h = H) {
  const i = int(rng, 0, cells.length - 1);
  const { x, y, c } = cells[i];
  const free = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dx, dy]) => ({ x: x + dx, y: y + dy, c }))
    .filter((p) => p.x >= 0 && p.x < w && p.y >= 0 && p.y < h && !cells.some((q) => q.x === p.x && q.y === p.y));
  if (!free.length) return null;
  return cells.map((q, j) => (j === i ? pick(rng, free) : q));
}

// Seçenekler arası uzaklıklar (farklı hücre sayısı): doğru cevabın uzaklık izi başka bir seçenekte de
// olmalı, yoksa "en yakın ikiliden biri" gibi karşılaştırmalarla bulunur.
const dist = (a, b) => { const A = new Set(a.split("|")), B = new Set(b.split("|")); return [...A].filter((x) => !B.has(x)).length + [...B].filter((x) => !A.has(x)).length; };
function blendsIn(keys) {
  const prints = keys.map((a, i) => keys.filter((_, j) => j !== i).map((b) => dist(a, b)).sort((x, y) => x - y).join(","));
  return prints.filter((p) => p === prints[0]).length >= 2;
}

function horizontal(rng) {
  const w = 4, h = 3;
  const colours = sample(rng, SAFE_COLORS, 2);
  const all = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) all.push({ x, y });
  for (let tries = 0; ; tries++) {
    if (tries > 1000) throw new Error("yatay simetri sorusu üretilemedi");
    const top = sample(rng, all, int(rng, 5, 7)).map((p, i) => ({ ...p, c: i < 2 ? colours[i] : pick(rng, colours) }));
    const mirror = top.map(({ x, y, c }) => ({ x, y: h - 1 - y, c }));
    const flipped = mirror.map((p) => ({ ...p, x: w - 1 - p.x }));
    const moved = moveOne(rng, pick(rng, [mirror, top, flipped]), w, h);
    if (!moved) continue;
    const keys = [keyOf(mirror), keyOf(top), keyOf(moved), keyOf(flipped)];
    if (new Set(keys).size < 4 || !blendsIn(keys)) continue;
    return {
      id: gen.id, type: gen.type, difficulty: 3, answer: 0,
      prompt: "Aynadaki alt yarısı hangisi?",
      stem: { svg: mirrorGrid(top, { w, h, axis: "h" }) },
      options: keys.map((k) => ({ svg: halfGrid(parseHalf(k), { w, h }) })),
      optionKeys: keys,
      meta: { left: top, w, h, axis: "h" },
    };
  }
}

const gen = {
  id: "g1-symmetry",
  type: "symmetry",
  difficulties: [1, 2, 3],
  make(rng, d) {
    requireDifficulty(gen, d);
    if (d === 3) return horizontal(rng);
    const w = d === 1 ? 3 : 4;
    const colours = sample(rng, SAFE_COLORS, d);
    const all = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) all.push({ x, y });
    for (let tries = 0; ; tries++) {
      if (tries > 1000) throw new Error("simetri sorusu üretilemedi");
      const n = d === 1 ? int(rng, 3, 5) : int(rng, 5, 7);
      const left = sample(rng, all, n).map((p, i) => ({ ...p, c: i < d ? colours[i] : pick(rng, colours) }));
      const mirror = left.map(({ x, y, c }) => ({ x: w - 1 - x, y, c }));
      const upside = mirror.map((p) => ({ ...p, y: H - 1 - p.y }));
      // Bir hücresi kaymış seçenek, doğru cevaptan ya da çeldiricilerden birinden türetilir.
      const moved = moveOne(rng, pick(rng, [mirror, left, upside]), w);
      if (!moved) continue;
      const keys = [keyOf(mirror), keyOf(left), keyOf(moved), keyOf(upside)];
      if (new Set(keys).size < 4 || !blendsIn(keys)) continue;
      return {
        id: gen.id, type: gen.type, difficulty: d, answer: 0,
        prompt: "Aynadaki yarısı hangisi?",
        stem: { svg: mirrorGrid(left, { w, h: H }) },
        options: keys.map((k) => ({ svg: halfGrid(parseHalf(k), { w, h: H }) })),
        optionKeys: keys,
        meta: { left, w, h: H },
      };
    }
  },
  check(q) {
    const { left, w, h, axis } = q.meta;
    const m = axis === "h" ? keyOf(left.map(({ x, y, c }) => ({ x, y: h - 1 - y, c }))) : mirrorKey(left, w);
    const hits = q.optionKeys.map((k, i) => (k === m ? i : -1)).filter((i) => i >= 0);
    return hits.length === 1 ? hits[0] : -1;
  },
};

export default gen;
