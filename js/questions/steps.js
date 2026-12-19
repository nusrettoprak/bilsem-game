// Adım sayma: gemi hazineye (X) kaç kare gider? Gemi ile hazine aynı satırda ya da sütunda.
import { gridMap } from "../draw.js";
import { icon } from "../icons.js";
import { int, requireDifficulty, numberAnswer } from "./util.js";

const COLS = 6, ROWS = 6;

const gen = {
  id: "g1-steps",
  type: "steps",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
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
    const { ship, treasure } = q.meta;
    const n = Math.abs(ship[0] - treasure[0]) + Math.abs(ship[1] - treasure[1]);
    return q.optionKeys.indexOf(`n=${n}`);
  },
};

export default gen;
