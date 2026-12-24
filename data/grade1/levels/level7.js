// Ada 7 — Deniz Kızı Lagünü: sıra hafızası, sayı şifresi, yapboz. 1.–2. sandık kolay, 3.–4. sandık orta.
// Tekrar (~%25): önceki adaların en zor sürümleri (örüntünün yeni zor "eksik olanı bul" düzeyi dahil).
import { GENERATORS as G } from "../../../js/questions/index.js";

const NEW = ["g1-memory-order", "g1-cipher-num", "g1-puzzle"];
const review = [
  ["g1-cubes", 3], ["g1-memory", 3], ["g1-symmetry", 3], ["g1-matrix", 2],
  ["g1-shadow", 2], ["g1-progress", 2], ["g1-cubetop", 2], ["g1-memory-detail", 2], ["g1-sequence", 3],
];

export default {
  id: "g1-l7",
  name: "Deniz Kızı Lagünü",
  pool: [
    ...NEW.map((id) => ({ generator: G[id], difficulty: 1, weight: 1, tests: [0, 1] })),
    ...NEW.map((id) => ({ generator: G[id], difficulty: 2, weight: 1, tests: [2, 3] })),
    ...review.map(([id, d]) => ({ generator: G[id], difficulty: d, weight: 1 / 9, review: true })),
  ],
};
