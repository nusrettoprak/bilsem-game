// Ada 1 — Papağan Adası: örüntü, farklı olan, sayma (kolay).
import { GENERATORS as G } from "../../../js/questions/index.js";

export default {
  id: "g1-l1",
  name: "Papağan Adası",
  pool: [
    { generator: G["g1-sequence"], difficulty: 1, weight: 1 },
    { generator: G["g1-odd"], difficulty: 1, weight: 1 },
    { generator: G["g1-count"], difficulty: 1, weight: 1 },
  ],
};
