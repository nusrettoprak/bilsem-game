// Soru üreteçleri kaydı. Her üreteç: { id, type, difficulties, make(rng, difficulty), check(q) }.
import sequence from "./sequence.js";
import odd from "./odd.js";
import count from "./count.js";

export const GENERATORS = Object.fromEntries([sequence, odd, count].map((g) => [g.id, g]));
