// Konum: iki şekil ve bir nokta. "Hangisinde nokta dairenin içinde?"
import { wrap, COLORS, OUTLINE, SAFE_COLORS } from "../draw.js";
import { int, sample, requireDifficulty } from "./util.js";

const W = 140, H = 100;
const KINDS = ["circle", "square", "triangle"];
const GEN = { circle: "dairenin", square: "karenin", triangle: "üçgenin" };
const MARGIN = 11; // nokta (r=5 + halka) çizgiye değmesin: merkez kenara en az 11 birim

/** Çokgen şekillerin köşeleri (daire için null). */
export function polygon({ kind, cx, cy, r }) {
  if (kind === "square") {
    const h = r * 0.9;
    return [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]];
  }
  if (kind === "triangle") return [[cx, cy - r * 1.15], [cx + r * 1.15, cy + r * 0.85], [cx - r * 1.15, cy + r * 0.85]];
  return null;
}

function segDist([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function inside(sh, [x, y]) {
  if (sh.kind === "circle") return Math.hypot(x - sh.cx, y - sh.cy) < sh.r;
  const v = polygon(sh);
  let c = false;
  for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
    const [xi, yi] = v[i], [xj, yj] = v[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function edgeDist(sh, p) {
  if (sh.kind === "circle") return Math.abs(Math.hypot(p[0] - sh.cx, p[1] - sh.cy) - sh.r);
  const v = polygon(sh);
  return Math.min(...v.map((a, i) => segDist(p, a, v[(i + 1) % v.length])));
}

function layout(rng, kinds, colors) {
  const left = rng() < 0.5;
  const xs = left ? [38, 102] : [102, 38];
  return kinds.map((kind, i) => ({ kind, color: colors[i], cx: xs[i] + int(rng, -4, 4), cy: 50 + int(rng, -8, 8), r: 24 }));
}

/** region: "in0" (birinci şeklin içi), "in1", "out". */
function placeDot(rng, shapes, region) {
  for (let t = 0; t < 2000; t++) {
    const p = [int(rng, MARGIN, W - MARGIN), int(rng, MARGIN, H - MARGIN)];
    if (shapes.some((sh) => edgeDist(sh, p) < MARGIN)) continue;
    const where = inside(shapes[0], p) ? "in0" : inside(shapes[1], p) ? "in1" : "out";
    if (where === region) return p;
  }
  throw new Error("g1-position: nokta yerleştirilemedi");
}

function draw({ shapes, dot }) {
  let s = "";
  for (const sh of shapes) {
    const fill = COLORS[sh.color];
    const st = `stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"`;
    if (sh.kind === "circle") s += `<circle cx="${sh.cx}" cy="${sh.cy}" r="${sh.r}" fill="${fill}" ${st}/>`;
    else s += `<polygon points="${polygon(sh).map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="${fill}" ${st}/>`;
  }
  s += `<circle cx="${dot[0]}" cy="${dot[1]}" r="5" fill="${OUTLINE}" stroke="#fff" stroke-width="1.5"/>`;
  return wrap(s, W, H);
}

const gen = {
  id: "g1-position",
  type: "position",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const kinds = sample(rng, KINDS, 2); // kinds[0] hedef
    const colors = sample(rng, SAFE_COLORS, 2);
    const layouts = ["in0", "in1", "out", "out"].map((region) => {
      const shapes = layout(rng, kinds, colors);
      return { shapes, dot: placeDot(rng, shapes, region) };
    });
    return {
      id: gen.id,
      type: gen.type,
      prompt: `Hangisinde nokta ${GEN[kinds[0]]} içinde?`,
      stem: null,
      options: layouts.map((l) => ({ svg: draw(l) })),
      optionKeys: layouts.map((l, i) => `L${i}|${l.dot.join(",")}`),
      answer: 0,
      difficulty: d,
      meta: { target: kinds[0], layouts },
    };
  },
  check(q) {
    const hits = q.meta.layouts
      .map((l, i) => (inside(l.shapes.find((sh) => sh.kind === q.meta.target), l.dot) ? i : -1))
      .filter((i) => i >= 0);
    return hits.length === 1 ? q.optionKeys.findIndex((k) => k.startsWith(`L${hits[0]}|`)) : -1;
  },
};

export default gen;
