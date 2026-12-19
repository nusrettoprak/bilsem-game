// Küpler: yapıdaki küpleri say (D1: tek sıra, gizli küp yok).
import { isoCubes, SAFE_COLORS } from "../draw.js";
import { int, pick, requireDifficulty, numberAnswer, uniqueIndex } from "./util.js";

const gen = {
  id: "g1-cubes",
  type: "cubes",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const cols = int(rng, 2, 4);
    const total = int(rng, Math.max(2, cols), 5);
    const heights = Array(cols).fill(1);
    for (let i = cols; i < total; i++) heights[int(rng, 0, cols - 1)]++;
    const cubes = heights.flatMap((h, x) => Array.from({ length: h }, (_, z) => ({ x, y: 0, z })));
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Bu yapıda kaç küp var?",
      stem: { svg: isoCubes(cubes, { color: pick(rng, SAFE_COLORS) }) },
      ...numberAnswer(cubes.length, rng),
      difficulty: d,
      meta: { cubes },
    };
  },
  check(q) {
    return uniqueIndex(q.optionKeys, `n=${q.meta.cubes.length}`);
  },
};

export default gen;
