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
import cipher from "./cipher.js";
import fold from "./fold.js";
import partwhole from "./partwhole.js";
import symmetry from "./symmetry.js";
import memoryPos from "./memory-pos.js";
import cubetop from "./cubetop.js";
import memoryDetail from "./memory-detail.js";
import progress from "./progress.js";
import memoryOrder from "./memory-order.js";
import cipherNum from "./cipher-num.js";
import puzzle from "./puzzle.js";
import lines from "./lines.js";

export const GENERATORS = Object.fromEntries(
  [sequence, odd, count, patch, shadow, transform, matrix, memory, cubes, analogy, analogyObj, samerule, steps, position, cipher, fold, partwhole, symmetry, memoryPos, cubetop, memoryDetail, progress, memoryOrder, cipherNum, puzzle, lines].map((g) => [g.id, g]),
);
