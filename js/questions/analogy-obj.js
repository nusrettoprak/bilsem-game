// Nesne ilişkilendirme: "kuş → yuva ise köpek → ?" (ev, yiyecek, araç ilişkileri).
import { icon, ICON_NAMES } from "../icons.js";
import { analogyRow } from "../draw.js";
import { pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

export const RELATIONS = {
  home: [["bird", "nest"], ["dog", "kennel"], ["fish", "bowl"]],
  food: [["dog", "bone"], ["cat", "fish"]],
  tool: [["hammer", "nail"], ["key", "lock"], ["ball", "goal"]],
};

// Tabloda olmasa da çocuğun savunabileceği bağlar: bunlar C için çeldirici olmaz.
export const NEAR = {
  cat: ["bird", "bowl", "crab", "ball"],
  dog: ["ball", "cat"],
  fish: ["shell", "crab", "anchor", "ship"],
  bird: ["cherry", "grapes", "strawberry", "pear", "apple"],
  key: ["crown"],
  ball: [],
  hammer: [],
};

const PAIRS = Object.values(RELATIONS).flat();
const related = (x, y) => PAIRS.some(([p, q]) => (p === x && q === y) || (p === y && q === x));
// İlişkilerde "ikinci" taraf olan nesneler: çeldiricilerden en az biri bunlardan seçilir,
// böylece "ilişki nesnesi olan tek seçenek" kestirmesi işe yaramaz.
const B_SIDE = [...new Set(PAIRS.map((p) => p[1]))];

const gen = {
  id: "g1-analogy-obj",
  type: "analogy",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const rel = pick(rng, Object.keys(RELATIONS));
    const [[a, b], [c, dd]] = sample(rng, RELATIONS[rel], 2);
    const ok = (x) => ![a, b, c, dd].includes(x) && !related(c, x) && !(NEAR[c] || []).includes(x);
    const partners = sample(rng, B_SIDE.filter(ok), 2);
    const nPartners = 1 + Math.floor(rng() * 2);
    const firsts = partners.slice(0, nPartners);
    const rest = sample(rng, ICON_NAMES.filter((x) => ok(x) && !firsts.includes(x)), 3 - firsts.length);
    const optionKeys = [dd, ...firsts, ...rest];
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Hangisi bu ikiliye uyar?",
      stem: { svg: analogyRow(icon(a), icon(b), icon(c)) },
      options: optionKeys.map((n) => ({ svg: icon(n) })),
      optionKeys,
      answer: 0,
      difficulty: d,
      meta: { rel, a, b, c },
    };
  },
  check(q) {
    const { rel, c } = q.meta;
    const pair = (RELATIONS[rel] || []).find(([p]) => p === c);
    return pair ? uniqueIndex(q.optionKeys, pair[1]) : -1;
  },
};

export default gen;
