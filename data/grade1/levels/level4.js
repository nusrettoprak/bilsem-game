// Ada 4 — Ahtapot Adası: benzeşim (şekil + nesne), aynı kural, adım sayma, konum, zor örüntü
// + önceki adaların tekrarı (~%23). Tekrarda gölge orta düzeyde; küp ve hafıza 1.-2. sandıkta orta,
// 3.-4. sandıkta zor düzeyde.
import { GENERATORS as G } from "../../../js/questions/index.js";

const fresh = [["g1-analogy", 1], ["g1-analogy-obj", 1], ["g1-samerule", 1], ["g1-steps", 1], ["g1-position", 1], ["g1-sequence", 2]];
const review = [["g1-sequence", 1], ["g1-odd", 1], ["g1-count", 1], ["g1-patch", 1], ["g1-shadow", 2], ["g1-transform", 1], ["g1-matrix", 1]];
const harder = (id) => [
  { generator: G[id], difficulty: 2, weight: 0.2, review: true, tests: [0, 1] },
  { generator: G[id], difficulty: 3, weight: 0.2, review: true, tests: [2, 3] },
];

export default {
  id: "g1-l4",
  name: "Ahtapot Adası",
  pool: [
    ...fresh.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 1 })),
    ...review.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 0.2, review: true })),
    ...harder("g1-memory"),
    ...harder("g1-cubes"),
  ],
};
