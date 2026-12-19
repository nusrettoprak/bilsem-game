// Soru üreteçleri kaydı. Her üreteç: { id, type, difficulties, make(rng, difficulty), check(q) }.
import sequence from "./sequence.js";
import odd from "./odd.js";
import count from "./count.js";
import patch from "./patch.js";
import shadow from "./shadow.js";
import transform from "./transform.js";

export const GENERATORS = Object.fromEntries([sequence, odd, count, patch, shadow, transform].map((g) => [g.id, g]));
