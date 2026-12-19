// Simetri tamamlama: kesik çizgi aynadır; sol yarının aynadaki görüntüsü (sağ yarı) bulunur.
// D1: 3×4 yarım, 1 renk, 3–5 hücre. D2: 4×4 yarım, 2 renk, 5–7 hücre.
// Çeldiriciler: kaydırılmış kopya (aynalanmamış), bir hücresi kaymış ayna, baş aşağı ayna.
import { mirrorGrid, halfGrid, SAFE_COLORS } from "../draw.js";
import { pick, int, sample, requireDifficulty } from "./util.js";

const H = 4;
const keyOf = (cells) => cells.map(({ x, y, c }) => `${x},${y},${c}`).sort().join("|");
export const parseHalf = (k) => k.split("|").map((p) => { const [x, y, c] = p.split(","); return { x: +x, y: +y, c }; });
export const mirrorKey = (left, w) => keyOf(left.map(({ x, y, c }) => ({ x: w - 1 - x, y, c })));

function moveOne(rng, cells, w) {
  const i = int(rng, 0, cells.length - 1);
  const { x, y, c } = cells[i];
  const free = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dx, dy]) => ({ x: x + dx, y: y + dy, c }))
    .filter((p) => p.x >= 0 && p.x < w && p.y >= 0 && p.y < H && !cells.some((q) => q.x === p.x && q.y === p.y));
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

const gen = {
  id: "g1-symmetry",
  type: "symmetry",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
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
    const m = mirrorKey(q.meta.left, q.meta.w);
    const hits = q.optionKeys.map((k, i) => (k === m ? i : -1)).filter((i) => i >= 0);
    return hits.length === 1 ? hits[0] : -1;
  },
};

export default gen;
