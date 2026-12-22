// Ada 6 — Yanardağ Adası: küpe yukarıdan bakış, ayna, ayrıntı hafızası (karakterler), kayaların
// arasından adım sayma, yatay simetri. 1.–2. sandık kolay sürümler, 3.–4. sandık zor sürümler.
// Tekrarlar (~%21–28) çoğunlukla simetri ve tamamlama soruları.
import { GENERATORS as G } from "../../../js/questions/index.js";

const all = [["g1-transform", 2], ["g1-steps", 2]];
const early = [["g1-cubetop", 1], ["g1-memory-detail", 1]];
const late = [["g1-cubetop", 2], ["g1-memory-detail", 2], ["g1-symmetry", 3]];
const review = [
  ["g1-matrix", 2], ["g1-cipher", 1], ["g1-fold", 2], ["g1-partwhole", 2], ["g1-symmetry", 2],
  ["g1-analogy-obj", 2], ["g1-memory-pos", 1], ["g1-cubes", 2], ["g1-shadow", 2],
  ["g1-progress", 2],
];

export default {
  id: "g1-l6",
  name: "Yanardağ Adası",
  pool: [
    ...all.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 1 })),
    ...early.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 1, tests: [0, 1] })),
    ...late.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 1, tests: [2, 3] })),
    // 1.–2. sandıkta yeni tip az olduğundan tekrar ağırlığı daha düşük: iki sandıkta da ~%21–28.
    ...review.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 0.11, review: true, tests: [0, 1] })),
    ...review.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 0.15, review: true, tests: [2, 3] })),
  ],
};
