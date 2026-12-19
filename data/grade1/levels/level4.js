// Ada 4 — Ahtapot Adası: benzeşim (şekil + nesne), aynı kural, adım sayma, konum, zor örüntü
// + önceki adaların tekrarı (~%23).
import { GENERATORS as G } from "../../../js/questions/index.js";

const fresh = [["g1-analogy", 1], ["g1-analogy-obj", 1], ["g1-samerule", 1], ["g1-steps", 1], ["g1-position", 1], ["g1-sequence", 2]];
const review = ["g1-sequence", "g1-odd", "g1-count", "g1-patch", "g1-shadow", "g1-transform", "g1-matrix", "g1-memory", "g1-cubes"];

export default {
  id: "g1-l4",
  name: "Ahtapot Adası",
  pool: [
    ...fresh.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 1 })),
    ...review.map((id) => ({ generator: G[id], difficulty: 1, weight: 0.2, review: true })),
  ],
};
