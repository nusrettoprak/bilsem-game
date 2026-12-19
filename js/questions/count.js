// Sayma: karışık şekiller arasında bir türü say.
import { grid, shape, SAFE_COLORS, SHAPE_TR } from "../draw.js";
import { KINDS, int, pick, sample, requireDifficulty, numberAnswer, uniqueIndex } from "./util.js";

// Karo kullanılmaz: adı 1. sınıfta bilinmeyebilir ve döndürülmüş kareye benzer
// ("kaç kare var?" sorusunda karolar da kare sayılabilir).
const COUNT_KINDS = KINDS.filter((k) => k !== "diamond");

const gen = {
  id: "g1-count",
  type: "count",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const total = int(rng, 6, 10);
    const n = int(rng, 2, Math.min(7, total - 1));
    const target = pick(rng, COUNT_KINDS);
    const kinds = [target, ...sample(rng, COUNT_KINDS.filter((k) => k !== target), int(rng, 1, 2))];
    const others = kinds.slice(1);
    const cols = sample(rng, SAFE_COLORS, kinds.length);
    const colorOf = Object.fromEntries(kinds.map((k, i) => [k, cols[i]]));
    const items = [...Array(n).fill(target), ...Array.from({ length: total - n }, (_, i) => others[i % others.length])];
    const order = sample(rng, items, items.length);
    return {
      id: gen.id,
      type: gen.type,
      prompt: `Kaç tane ${SHAPE_TR[target]} var?`,
      stem: { svg: grid(order.map((k) => shape(k, { color: colorOf[k] })), 5, { frame: false }) },
      ...numberAnswer(n, rng),
      difficulty: d,
      meta: { items: order, target },
    };
  },
  check(q) {
    const n = q.meta.items.filter((k) => k === q.meta.target).length;
    return uniqueIndex(q.optionKeys, `n=${n}`);
  },
};

export default gen;
