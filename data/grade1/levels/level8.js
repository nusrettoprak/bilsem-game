// Ada 8 — Altın Hazine Adası: sınav provası. Soru başına 45 sn.
// Önceki adaların bütün tipleri en zor düzeylerinde karışık (hepsi tekrar) + yeni çizgi takibi
// (1.–2. sandık kolay, 3.–4. sandık zor; her testte ortalama 2 soru).
import { GENERATORS as G } from "../../../js/questions/index.js";
import { examEntries } from "../../../js/engine/exam-builder.js";
import level1 from "./level1.js";
import level2 from "./level2.js";
import level3 from "./level3.js";
import level4 from "./level4.js";
import level5 from "./level5.js";
import level6 from "./level6.js";
import level7 from "./level7.js";

const earlier = [level1, level2, level3, level4, level5, level6, level7];
const hardest = examEntries(earlier, earlier.length - 1);
// Çizgi ağırlığı: toplamın ~%20'si → 10 soruluk testte ~2 soru.
const LINES_WEIGHT = hardest.length / 4;

export default {
  id: "g1-l8",
  name: "Altın Hazine Adası",
  secondsPerQuestion: 45,
  pool: [
    { generator: G["g1-lines"], difficulty: 1, weight: LINES_WEIGHT, tests: [0, 1] },
    { generator: G["g1-lines"], difficulty: 2, weight: LINES_WEIGHT, tests: [2, 3] },
    ...hardest.map((e) => ({ generator: e.generator, difficulty: e.difficulty, weight: 1, review: true })),
  ],
};
