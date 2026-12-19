// Ada 3 — Mercan Kayalığı: matris, görsel hafıza, küp sayma + önceki adaların tekrarı (~%25).
// 1.-2. sandık hafıza ve küpte kolay, 3.-4. sandık orta düzey sorar.
import { GENERATORS as G } from "../../../js/questions/index.js";

const review = ["g1-sequence", "g1-odd", "g1-count", "g1-patch", "g1-shadow", "g1-transform"];

export default {
  id: "g1-l3",
  name: "Mercan Kayalığı",
  pool: [
    { generator: G["g1-matrix"], difficulty: 1, weight: 1 },
    { generator: G["g1-memory"], difficulty: 1, weight: 1, tests: [0, 1] },
    { generator: G["g1-memory"], difficulty: 2, weight: 1, tests: [2, 3] },
    { generator: G["g1-cubes"], difficulty: 1, weight: 1, tests: [0, 1] },
    { generator: G["g1-cubes"], difficulty: 2, weight: 1, tests: [2, 3] },
    ...review.map((id) => ({ generator: G[id], difficulty: 1, weight: 0.17, review: true })),
  ],
};
