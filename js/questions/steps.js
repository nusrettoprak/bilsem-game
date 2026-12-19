// Adım sayma: gemi hazineye (X) kaç kare gider? D1: gemi ile hazine aynı satırda ya da sütunda.
// D2: farklı satır ve sütunda, 2-3 kaya var; cevap kayalara çarpmayan en kısa yol (BFS).
// Soruların yaklaşık yarısında kayalar düz yolu keser, dolaşmak gerekir.
import { gridMap } from "../draw.js";
import { icon } from "../icons.js";
import { int, sample, requireDifficulty, numberAnswer } from "./util.js";

const COLS = 6, ROWS = 6;

/** Kayalara çarpmadan, 4 yöne adımlarla en kısa yol. */
export function shortest({ cols, rows, rocks, ship, treasure }) {
  const blocked = new Set(rocks.map(([x, y]) => `${x},${y}`));
  const dist = new Map([[`${ship[0]},${ship[1]}`, 0]]);
  const queue = [ship];
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i];
    const d = dist.get(`${x},${y}`);
    if (x === treasure[0] && y === treasure[1]) return d;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || blocked.has(k) || dist.has(k)) continue;
      dist.set(k, d + 1);
      queue.push([nx, ny]);
    }
  }
  return Infinity;
}

function rocky(rng) {
  const wantDetour = rng() < 0.55;
  for (let tries = 0; ; tries++) {
    if (tries > 2000) throw new Error("kayalı harita üretilemedi");
    const ship = [int(rng, 0, COLS - 1), int(rng, 0, ROWS - 1)];
    const treasure = [int(rng, 0, COLS - 1), int(rng, 0, ROWS - 1)];
    if (ship[0] === treasure[0] || ship[1] === treasure[1]) continue;
    const man = Math.abs(ship[0] - treasure[0]) + Math.abs(ship[1] - treasure[1]);
    if (man < 3 || man > 7) continue;
    // Kayaların çoğu gemi ile hazine arasındaki dikdörtgene düşsün ki yolu kesebilsin.
    const [x0, x1] = [Math.min(ship[0], treasure[0]), Math.max(ship[0], treasure[0])];
    const [y0, y1] = [Math.min(ship[1], treasure[1]), Math.max(ship[1], treasure[1])];
    const free = (x, y) => !(x === ship[0] && y === ship[1]) && !(x === treasure[0] && y === treasure[1]);
    const inside = [], all = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (!free(x, y)) continue;
      all.push([x, y]);
      if (x >= x0 && x <= x1 && y >= y0 && y <= y1) inside.push([x, y]);
    }
    const n = int(rng, 2, 3);
    const pool = rng() < 0.75 && inside.length >= n ? inside : all;
    const rocks = sample(rng, pool, n);
    const meta = { ship, treasure, cols: COLS, rows: ROWS, rocks };
    const best = shortest(meta);
    if (best < 3 || best > 8 || (best > man) !== wantDetour) continue;
    const shipSvg = icon("ship", { flip: treasure[0] < ship[0] });
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Gemi kayalara çarpmadan hazineye en az kaç adımda gider?",
      stem: { svg: gridMap(COLS, ROWS, { ship, treasure, shipSvg, rocks }) },
      ...numberAnswer(best, rng),
      difficulty: 2,
      meta,
    };
  }
}

const gen = {
  id: "g1-steps",
  type: "steps",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    if (d === 2) return rocky(rng);
    const n = int(rng, 2, 5);
    const horizontal = rng() < 0.5;
    const line = int(rng, 0, (horizontal ? ROWS : COLS) - 1);
    const start = int(rng, 0, (horizontal ? COLS : ROWS) - 1 - n);
    const [a, b] = rng() < 0.5 ? [start, start + n] : [start + n, start];
    const ship = horizontal ? [a, line] : [line, a];
    const treasure = horizontal ? [b, line] : [line, b];
    // Gemi hazineye doğru baksın.
    const flip = horizontal && b < a;
    const shipSvg = icon("ship", { flip });
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Gemi hazineye kaç adımda gider?",
      stem: { svg: gridMap(COLS, ROWS, { ship, treasure, shipSvg }) },
      ...numberAnswer(n, rng),
      difficulty: d,
      meta: { ship, treasure, cols: COLS, rows: ROWS },
    };
  },
  check(q) {
    if (q.difficulty === 2) return q.optionKeys.indexOf(`n=${shortest(q.meta)}`);
    const { ship, treasure } = q.meta;
    const n = Math.abs(ship[0] - treasure[0]) + Math.abs(ship[1] - treasure[1]);
    return q.optionKeys.indexOf(`n=${n}`);
  },
};

export default gen;
