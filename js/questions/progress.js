// Değişen örüntü: bir resim adım adım değişir; sıradaki resim bulunur.
// Türler (eşit sıklıkta):
//  beads — 6 boncuklu çubuk, biri "?". D1 tekrar (1-3-2,1-3-2), D2 ayna (1-2-3,3-2-1).
//  tri   — 6 parçalı üçgen. D1 koyu parçalar okuma sırasıyla birer artar; D2 tek koyu parça kenarda birer adım yürür.
//  lines — paralel çizgiler. D1 sayı birer artar ya da azalır; D2 ayrıca çizgiler 45° döner.
//  pie   — 8 dilimli daire, pay hep aynı yandan azalır ya da artar. D1 adım 1 dilim, D2 adım 2 dilim.
// Seçenekler iki özelliğin 2×2 birleşimidir (ya da hepsi tek parça / 1-4 boncuk): karşılaştırarak bulunamaz.
import { row, wrap, COLORS, OUTLINE } from "../draw.js";
import { int, pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

const PROMPT = "Soru işaretinin yerine hangisi gelmeli?";
const KIND_LIST = ["beads", "tri", "lines", "pie"];

// ---------- çizimler ----------
const ROD = "#c0392b", BEAD = COLORS.blue;
function rodAt(x, n, h) {
  let s = `<rect x="${x - 4}" y="8" width="8" height="${h - 8}" rx="3" fill="${ROD}"/>`;
  for (let i = 0; i < n; i++) s += `<circle cx="${x}" cy="${h - 22 - i * 40}" r="19" fill="${BEAD}" stroke="${OUTLINE}" stroke-width="2.5"/>`;
  return s;
}
function beadsStem(rods) {
  const step = 70, h = 200, w = rods.length * step;
  let s = `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="#fffdf5" stroke="${OUTLINE}" stroke-width="3"/>`;
  rods.forEach((n, i) => {
    const x = i * step + step / 2;
    s += n === null
      ? `<rect x="${x - 4}" y="8" width="8" height="40" fill="${ROD}"/><rect x="${x - 4}" y="${h - 48}" width="8" height="40" fill="${ROD}"/>` +
        `<text x="${x}" y="${h / 2 + 22}" text-anchor="middle" font-size="64" font-weight="800" fill="#8b5a2b" font-family="system-ui, sans-serif">?</text>`
      : rodAt(x, n, h);
  });
  return wrap(s, w, h);
}
const beadOption = (n) => wrap(`<rect x="2" y="2" width="96" height="196" fill="#fffdf5" stroke="${OUTLINE}" stroke-width="2"/>` + rodAt(50, n, 200), 100, 200);

// Üçgen: 0 | 1 2 | 3 4 5 (okuma sırası). Kenarda saat yönü: 0 → 2 → 5 → 4 → 3 → 1.
const TRI_POS = [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2]];
function triangle(dark, darkColor) {
  let s = "";
  TRI_POS.forEach(([r, c], i) => {
    const cx = 50 + (c - r / 2) * 30, top = 12 + r * 28;
    s += `<polygon points="${cx},${top} ${cx + 14},${top + 25} ${cx - 14},${top + 25}" fill="${dark.includes(i) ? COLORS[darkColor] : COLORS.yellow}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"/>`;
  });
  return wrap(s, 100, 100);
}
const CYCLE = [0, 2, 5, 4, 3, 1];

function lines(n, a) {
  const rad = (a * Math.PI) / 180, ux = Math.cos(rad), uy = -Math.sin(rad), px = -uy, py = ux;
  let s = "";
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * 13, cx = 50 + px * o, cy = 50 + py * o;
    s += `<path d="M${(cx - ux * 30).toFixed(1)} ${(cy - uy * 30).toFixed(1)} L${(cx + ux * 30).toFixed(1)} ${(cy + uy * 30).toFixed(1)}" stroke="${OUTLINE}" stroke-width="5" stroke-linecap="round"/>`;
  }
  return wrap(s, 100, 100);
}

// Daire: dilim i, -90°+45i'den başlar. side "R": base'den saat yönünde k dilim; "L": base'in öbür ucundan.
function pie(k, side, base, color) {
  const kept = Array.from({ length: k }, (_, j) => (side === "R" ? base + j : base + 7 - j) % 8);
  const P = (deg) => [50 + 38 * Math.cos((deg * Math.PI) / 180), 50 + 38 * Math.sin((deg * Math.PI) / 180)];
  let s = `<circle cx="50" cy="50" r="38" fill="none" stroke="#e3d6b8" stroke-width="2" stroke-dasharray="4 5"/>`;
  for (const i of kept) {
    const [x1, y1] = P(-90 + 45 * i), [x2, y2] = P(-90 + 45 * (i + 1));
    s += `<path d="M50 50 L${x1.toFixed(1)} ${y1.toFixed(1)} A38 38 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${COLORS[color]}" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>`;
  }
  return wrap(s, 100, 100);
}

// ---------- üreteçler ----------
function beadsQ(rng, d) {
  const [a, b, c] = sample(rng, [1, 2, 3, 4], 3);
  const full = d === 1 ? [a, b, c, a, b, c] : [a, b, c, c, b, a];
  const at = int(rng, 0, 5);
  const rods = full.map((v, i) => (i === at ? null : v));
  const keys = [full[at], ...[1, 2, 3, 4].filter((v) => v !== full[at])].map((v) => `b${v}`);
  return {
    stem: { svg: beadsStem(rods) },
    options: keys.map((k) => ({ svg: beadOption(+k.slice(1)) })),
    optionKeys: keys,
    meta: { kind: "beads", rods, rule: d === 1 ? "repeat" : "mirror" },
  };
}

const setKey = (cells) => [...cells].sort((x, y) => x - y).join(",");
function triQ(rng, d) {
  const color = pick(rng, ["blue", "red", "green"]);
  if (d === 1) {
    const order = rng() < 0.5 ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
    const s = int(rng, 1, 2), K = s + 3;
    const frames = [s, s + 1, s + 2].map((n) => setKey(order.slice(0, n)));
    const lo = K === 5 ? 4 : pick(rng, [3, 4]);
    const L = order.slice(0, lo), H = order.slice(0, lo + 1);
    const removed = order[K - 2], x = order[int(rng, lo + 1, 5)]; // hep son karede görünen bir parça
    const swap = (set) => [...set.filter((c) => c !== removed), x];
    const sets = K === lo ? [L, H, swap(L), swap(H)] : [H, L, swap(H), swap(L)];
    return {
      stem: { svg: row([...frames.map((f) => triangle(f.split(",").map(Number), color)), null]) },
      options: sets.map((c) => ({ svg: triangle(c, color) })),
      optionKeys: sets.map(setKey),
      meta: { kind: "tri", frames, order },
    };
  }
  const dir = rng() < 0.5 ? 1 : -1, p = int(rng, 0, 5);
  const at = (k) => CYCLE[(((p + k * dir) % 6) + 6) % 6];
  const frames = [0, 1, 2].map((k) => String(at(k)));
  const cells = [3, 4, 2, 5].map(at);
  return {
    stem: { svg: row([...frames.map((f) => triangle([+f], color)), null]) },
    options: cells.map((c) => ({ svg: triangle([c], color) })),
    optionKeys: cells.map(String),
    meta: { kind: "tri", frames, cycle: CYCLE },
  };
}

function linesQ(rng, d) {
  const up = rng() < 0.5, a0 = pick(rng, [0, 45, 90, 135]);
  const dn = up ? 1 : -1, s = up ? int(rng, 1, 2) : int(rng, 5, 6);
  const turn = d === 1 ? 0 : pick(rng, [45, 135]);
  const frames = [0, 1, 2].map((i) => ({ n: s + i * dn, a: (a0 + i * turn) % 180 }));
  const N = s + 3 * dn, A = (a0 + 3 * turn) % 180;
  const N2 = pick(rng, [N - 1, N + 1].filter((v) => v >= 1 && v <= 6));
  const A2 = d === 1 ? pick(rng, [0, 45, 90, 135].filter((x) => x !== A)) : pick(rng, [frames[2].a, (A + turn) % 180]);
  const opts = [[N, A], [N2, A], [N, A2], [N2, A2]];
  return {
    stem: { svg: row([...frames.map((f) => lines(f.n, f.a)), null]) },
    options: opts.map(([n, a]) => ({ svg: lines(n, a) })),
    optionKeys: opts.map(([n, a]) => `${n}@${a}`),
    meta: { kind: "lines", frames },
  };
}

function pieQ(rng, d) {
  // Azalan: 8,7,6 → 5 … ; artan: 1,2,3 → 4 … (dolu daire yanı belirsiz olduğundan cevap en çok 7).
  const grow = rng() < 0.5;
  const step = (d === 1 ? 1 : 2) * (grow ? 1 : -1);
  const k0 = grow ? (d === 1 ? int(rng, 1, 3) : 1) : pick(rng, [8, 7]);
  const side = pick(rng, ["L", "R"]), other = side === "L" ? "R" : "L";
  const base = int(rng, 0, 7), color = pick(rng, ["green", "red", "blue"]);
  const frames = [0, 1, 2].map((i) => ({ k: k0 + i * step, side }));
  const K = k0 + 3 * step;
  const K2 = pick(rng, [K - 1, K + 1].filter((v) => v >= 1 && v <= 7));
  const opts = [[K, side], [K2, side], [K, other], [K2, other]];
  return {
    stem: { svg: row([...frames.map((f) => pie(f.k, f.side, base, color)), null]) },
    options: opts.map(([k, sd]) => ({ svg: pie(k, sd, base, color) })),
    optionKeys: opts.map(([k, sd]) => `${k}@${sd}`),
    meta: { kind: "pie", frames, base },
  };
}

const MAKERS = { beads: beadsQ, tri: triQ, lines: linesQ, pie: pieQ };

const gen = {
  id: "g1-progress",
  type: "progress",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const kind = pick(rng, KIND_LIST);
    return { id: gen.id, type: gen.type, difficulty: d, answer: 0, prompt: PROMPT, ...MAKERS[kind](rng, d) };
  },
  check(q) {
    const m = q.meta;
    if (m.kind === "beads") {
      const at = m.rods.indexOf(null);
      return uniqueIndex(q.optionKeys, `b${m.rule === "repeat" ? m.rods[(at + 3) % 6] : m.rods[5 - at]}`);
    }
    if (m.kind === "lines") {
      const [, b, c] = m.frames;
      return uniqueIndex(q.optionKeys, `${2 * c.n - b.n}@${(2 * c.a - b.a + 360) % 180}`);
    }
    if (m.kind === "pie") {
      const [, b, c] = m.frames;
      return uniqueIndex(q.optionKeys, `${2 * c.k - b.k}@${c.side}`);
    }
    if (m.order) return uniqueIndex(q.optionKeys, setKey(m.order.slice(0, m.frames[2].split(",").length + 1)));
    const i1 = m.cycle.indexOf(+m.frames[1]), i2 = m.cycle.indexOf(+m.frames[2]);
    return uniqueIndex(q.optionKeys, String(m.cycle[(2 * i2 - i1 + 12) % 6]));
  },
};

export default gen;
