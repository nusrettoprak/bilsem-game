// Nesne ilişkilendirme: "kuş → yuva ise köpek → ?" (ev, yiyecek, araç ilişkileri).
// D2: "neyden yapılır / ne verir" ilişkileri (ağaç → kalem, buğday → ekmek).
import { icon, ICON_NAMES, MADE_ICONS } from "../icons.js";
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

// D2. D1'in tohumları değişmesin diye RELATIONS'a eklenmez.
export const MADE = [["tree", "pencil"], ["wheat", "bread"], ["sheep", "sweater"], ["cow", "milk"], ["chicken", "egg"], ["bee", "honey"]];
// C'nin "ürünü" diye savunulabilecekler: hayvanlardan gelen başka yiyecekler, koyun sütü.
export const NEAR_MADE = {
  cow: ["egg", "honey"],
  chicken: ["milk", "honey"],
  bee: ["milk", "egg"],
  sheep: ["milk"],
};
const MADE_PRODUCTS = MADE.map((p) => p[1]);

const PAIRS = Object.values(RELATIONS).flat();
const related = (x, y) => PAIRS.some(([p, q]) => (p === x && q === y) || (p === y && q === x));
// İlişkilerde "ikinci" taraf olan nesneler: çeldiricilerden en az biri bunlardan seçilir,
// böylece "ilişki nesnesi olan tek seçenek" kestirmesi işe yaramaz.
const B_SIDE = [...new Set(PAIRS.map((p) => p[1]))];

const gen = {
  id: "g1-analogy-obj",
  type: "analogy",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    if (d === 2) return made(rng);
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
    const pair = (rel === "made" ? MADE : RELATIONS[rel] || []).find(([p]) => p === c);
    return pair ? uniqueIndex(q.optionKeys, pair[1]) : -1;
  },
};

function made(rng) {
  const [[a, b], [c, dd]] = sample(rng, MADE, 2);
  const ok = (x) => ![a, b, c, dd].includes(x) && !(NEAR_MADE[c] || []).includes(x);
  // En az bir başka ürün: "ürün olan tek seçenek" kestirmesi işe yaramasın.
  const nProducts = 1 + Math.floor(rng() * 2);
  const products = sample(rng, MADE_PRODUCTS.filter(ok), nProducts);
  const rest = sample(rng, MADE_ICONS.filter((x) => ok(x) && !products.includes(x)), 3 - products.length);
  const optionKeys = [dd, ...products, ...rest];
  return {
    id: gen.id,
    type: gen.type,
    prompt: "Hangisi bu ikiliye uyar?",
    stem: { svg: analogyRow(icon(a), icon(b), icon(c)) },
    options: optionKeys.map((n) => ({ svg: icon(n) })),
    optionKeys,
    answer: 0,
    difficulty: 2,
    meta: { rel: "made", a, b, c },
  };
}

export default gen;
