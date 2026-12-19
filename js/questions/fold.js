// Kâğıt katlama: 4×4 kâğıt bir kez katlanır, katlı yarıya delik açılır; açılınca delikler katlama
// çizgisine göre aynalanır. D1: dikey/yatay katlama, 1 delik. D2: dikey/yatay/çapraz, 2 delik.
// Çeldiriciler: yalnız bir yarıdaki delikler, kaydırılmış (aynalanmamış) delikler, yanlış eksene göre ayna.
import { paper, foldStrip } from "../draw.js";
import { pick, sample, requireDifficulty, fillOptions, uniqueIndex } from "./util.js";

const MIRROR = {
  v: ([r, c]) => [r, 3 - c],
  h: ([r, c]) => [3 - r, c],
  d: ([r, c]) => [c, r],
  a: ([r, c]) => [3 - c, 3 - r],
};
const KEPT = { v: ([, c]) => c >= 2, h: ([r]) => r >= 2, d: ([r, c]) => r > c, a: ([r, c]) => r + c > 3 };
const SHIFT = { v: ([r, c]) => [r, c - 2], h: ([r, c]) => [r - 2, c] };
const WRONG = { v: ["h"], h: ["v"], d: ["a", "v"], a: ["d", "h"] };

export const mirrorHole = (fold, h) => MIRROR[fold](h);
export const onFold = (fold, [r, c]) => (fold === "d" ? r === c : fold === "a" ? r + c === 3 : false);
export const inFoldedHalf = (fold, h) => KEPT[fold](h);

const CELLS = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) CELLS.push([r, c]);
const setKey = (cells) => [...new Set(cells.map(([r, c]) => `${r},${c}`))].sort().join("|");
const parse = (k) => (k === "" ? [] : k.split("|").map((h) => h.split(",").map(Number)));
const unfold = (fold, holes) => setKey([...holes, ...holes.map(MIRROR[fold])]);

const gen = {
  id: "g1-fold",
  type: "fold",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const fold = pick(rng, d === 1 ? ["v", "h"] : ["v", "h", "d", "a"]);
    const holes = sample(rng, CELLS.filter((h) => KEPT[fold](h) && !onFold(fold, h)), d);
    const right = unfold(fold, holes);
    const cands = [setKey(holes)];
    if (SHIFT[fold]) cands.push(setKey([...holes, ...holes.map(SHIFT[fold])]));
    for (const w of WRONG[fold]) cands.push(setKey([...holes, ...holes.map(MIRROR[w])]));
    const keys = fillOptions(rng, right, cands, () => setKey(sample(rng, CELLS, 2 * d)));
    return {
      id: gen.id, type: gen.type, difficulty: d, answer: 0,
      prompt: "Kâğıt açılınca nasıl görünür?",
      stem: { svg: foldStrip(fold, holes) },
      options: keys.map((k) => ({ svg: paper(parse(k)) })),
      optionKeys: keys,
      meta: { fold, holes },
    };
  },
  check(q) {
    return uniqueIndex(q.optionKeys, unfold(q.meta.fold, q.meta.holes));
  },
};

export default gen;
