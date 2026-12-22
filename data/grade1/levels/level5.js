// Ada 5 — Fener Burnu: 3×3 matris, şifre, kâğıt katlama, parça–bütün, simetri, "neyden yapılır",
// konum hafızası, değişen örüntü. 1.–2. sandık kolay sürümler, 3.–4. sandık zor sürümler + önceki adaların tekrarı (~%23).
import { GENERATORS as G } from "../../../js/questions/index.js";

const early = [["g1-matrix", 2], ["g1-cipher", 1], ["g1-fold", 1], ["g1-partwhole", 1], ["g1-symmetry", 1], ["g1-analogy-obj", 2], ["g1-progress", 1]];
const late = [["g1-matrix", 2], ["g1-fold", 2], ["g1-partwhole", 2], ["g1-symmetry", 2], ["g1-memory-pos", 1], ["g1-progress", 2]];
const review = [
  ["g1-sequence", 2], ["g1-shadow", 2], ["g1-cubes", 2], ["g1-memory", 2], ["g1-transform", 1],
  ["g1-patch", 1], ["g1-count", 1], ["g1-steps", 1], ["g1-samerule", 1],
];

export default {
  id: "g1-l5",
  name: "Fener Burnu",
  pool: [
    ...early.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 1, tests: [0, 1] })),
    ...late.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 1, tests: [2, 3] })),
    ...review.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 0.22, review: true })),
  ],
};
