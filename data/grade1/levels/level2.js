// Ada 2 — Kafatası Koyu: desen tamamlama, gölge, döndürme (kolay) + Ada 1 tekrarı (~%25).
import { GENERATORS as G } from "../../../js/questions/index.js";

export default {
  id: "g1-l2",
  name: "Kafatası Koyu",
  pool: [
    { generator: G["g1-patch"], difficulty: 1, weight: 1 },
    { generator: G["g1-shadow"], difficulty: 1, weight: 1 },
    { generator: G["g1-transform"], difficulty: 1, weight: 1 },
    { generator: G["g1-sequence"], difficulty: 1, weight: 0.33, review: true },
    { generator: G["g1-odd"], difficulty: 1, weight: 0.33, review: true },
    { generator: G["g1-count"], difficulty: 1, weight: 0.33, review: true },
  ],
};
