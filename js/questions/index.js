// Soru üreteçleri kaydı. Her üreteç: { id, type, difficulties, make(rng, difficulty), check(q) }.
import sequence from "./sequence.js";
import odd from "./odd.js";
import count from "./count.js";
import patch from "./patch.js";
import shadow from "./shadow.js";
import transform from "./transform.js";
import matrix from "./matrix.js";
import memory from "./memory.js";
import cubes from "./cubes.js";
import analogy from "./analogy.js";
import analogyObj from "./analogy-obj.js";
import samerule from "./samerule.js";
import steps from "./steps.js";
import position from "./position.js";

export const GENERATORS = Object.fromEntries(
  [sequence, odd, count, patch, shadow, transform, matrix, memory, cubes, analogy, analogyObj, samerule, steps, position].map((g) => [g.id, g]),
);
