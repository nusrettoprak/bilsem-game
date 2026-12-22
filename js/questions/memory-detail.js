// Ayrıntı hafızası: korsan, papağan ya da kedi 5 sn gösterilir; sonra "Az önce hangisini gördün?".
// Seçenekler iki ayrıntının (anahtar) 2×2 birleşimi: her seçenek ikisinden bir, birinden iki ayrıntıda
// ayrılır, böylece doğru cevap seçenekleri karşılaştırarak bulunamaz.
// D1: iki ayrıntı da belirgin (bold). D2: en az biri ince ayrıntı (tüy, yumruk, göz bandı…).
import { SWITCHES, isVisible, switchKey, character } from "../characters.js";
import { pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

// Seçenek boyunda seçilemeyecek kadar küçük ayrıntılar (çizme konçu, pantolonla neredeyse aynı renk).
const TOO_SMALL = ["cuff"];
const other = (rng, values, v) => pick(rng, values.filter((x) => x !== v));
// Korsanın ayrıntısı en çok olduğu için en sık o çıkar (kedi yalnız 8 farklı pozda; sık çıkarsa sorular tekrarlar).
const CAST = ["pirate", "pirate", "parrot", "cat"];
const needs = (name, a, b) => Object.keys(SWITCHES[name][a].requires || {}).includes(b);

const gen = {
  id: "g1-memory-detail",
  type: "memory",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const name = pick(rng, CAST);
    const sw = SWITCHES[name];
    for (let tries = 0; ; tries++) {
      if (tries > 500) throw new Error("ayrıntı hafızası sorusu üretilemedi");
      const shown = Object.fromEntries(Object.entries(sw).map(([k, s]) => [k, pick(rng, s.values)]));
      const keys = Object.keys(sw).filter((k) => !TOO_SMALL.includes(k));
      let k1, k2;
      if (d === 1) [k1, k2] = sample(rng, keys.filter((k) => sw[k].bold), 2);
      else {
        k1 = pick(rng, keys.filter((k) => !sw[k].bold));
        k2 = pick(rng, keys.filter((k) => k !== k1));
      }
      if (!k1 || !k2 || needs(name, k1, k2) || needs(name, k2, k1)) continue;
      const alt1 = other(rng, sw[k1].values, shown[k1]);
      const alt2 = other(rng, sw[k2].values, shown[k2]);
      const poses = [[shown[k1], shown[k2]], [alt1, shown[k2]], [shown[k1], alt2], [alt1, alt2]]
        .map(([a, b]) => ({ ...shown, [k1]: a, [k2]: b }));
      if (!poses.every((p) => isVisible(name, p, k1) && isVisible(name, p, k2))) continue;
      return {
        id: gen.id, type: gen.type, difficulty: d, stem: null, answer: 0,
        memory: { stimulus: { svg: character(name, shown, { size: 260 }) }, ms: 5000, prompt: "Bu resme dikkatlice bak." },
        prompt: "Az önce hangisini gördün?",
        options: poses.map((p) => ({ svg: character(name, p) })),
        optionKeys: poses.map((p) => switchKey(name, p)),
        meta: { name, shown, switches: [k1, k2] },
      };
    }
  },
  check(q) {
    return uniqueIndex(q.optionKeys, switchKey(q.meta.name, q.meta.shown));
  },
};

export default gen;
