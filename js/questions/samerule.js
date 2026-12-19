// Aynı kural: üç öğe ortak bir özelliği paylaşır (şekil, renk ya da tür); aynı kurala uyan seçeneği bul.
import { row, SAFE_COLORS } from "../draw.js";
import { icon, ICON_GROUPS } from "../icons.js";
import { KINDS, pick, sample, requireDifficulty, itemSvg } from "./util.js";

const RULE_GROUPS = ["fruit", "animals"];

const shapeKey = (kind, color) => `shape|${kind}|${color}`;
// Nesnelerin baskın rengi: kök üçlüsü aynı renkte olursa (ör. hep kırmızı meyveler) "renk" de ortak kural olur.
const ICON_COLOR = {
  apple: "red", pear: "green", banana: "yellow", cherry: "red", grapes: "purple", strawberry: "red",
  fish: "orange", cat: "gray", dog: "brown", bird: "blue", turtle: "green", crab: "red",
  anchor: "gray", ship: "brown", flag: "red", key: "yellow", crown: "yellow", shell: "pink",
  hammer: "gray", nail: "gray", ball: "white", goal: "white", nest: "brown", kennel: "red",
  bone: "white", bowl: "blue", lock: "yellow",
};
const iconKey = (name, group) => `icon|${name}|${group}|${ICON_COLOR[name]}`;

/** Anahtarın özellikleri: şekil için {kind, color}, nesne için {name, group}. */
export function attrsOf(key) {
  const [t, a, b, c] = key.split("|");
  return t === "shape" ? { kind: a, color: b } : { name: a, group: b, color: c };
}

const svgOf = (key) => {
  const [t, a] = key.split("|");
  return t === "shape" ? itemSvg(key.slice(6)) : icon(a);
};

/** Üç öğe, hepsi aynı değerde olmasın (cevap tek farklı kalıp ele verilmesin). */
function notAllSame(rng, pool) {
  for (;;) {
    const xs = [pick(rng, pool), pick(rng, pool), pick(rng, pool)];
    if (new Set(xs).size > 1) return xs;
  }
}

function sameKind(rng) {
  const [k, ...others] = sample(rng, KINDS, 4);
  const cols = sample(rng, SAFE_COLORS, 4);
  const stem = cols.slice(0, 3).map((c) => shapeKey(k, c));
  const dc = notAllSame(rng, SAFE_COLORS);
  return { stem, keys: [shapeKey(k, cols[3]), ...others.map((o, i) => shapeKey(o, dc[i]))] };
}

function sameColor(rng) {
  const [c, ...otherCols] = sample(rng, SAFE_COLORS, 4);
  const kinds = sample(rng, KINDS, 4);
  const stem = kinds.slice(0, 3).map((k) => shapeKey(k, c));
  // Çeldiriciler: farklı renkler, farklı şekiller.
  const dk = sample(rng, KINDS, 3);
  return { stem, keys: [shapeKey(kinds[3], c), ...dk.map((k, i) => shapeKey(k, otherCols[i]))] };
}

function sameGroup(rng) {
  const g = pick(rng, RULE_GROUPS);
  let s1, s2, s3, ans;
  do [s1, s2, s3, ans] = sample(rng, ICON_GROUPS[g], 4);
  while (ICON_COLOR[s1] === ICON_COLOR[s2] && ICON_COLOR[s2] === ICON_COLOR[s3]);
  const otherGroups = sample(rng, Object.keys(ICON_GROUPS).filter((x) => x !== g), 3);
  return {
    stem: [s1, s2, s3].map((n) => iconKey(n, g)),
    keys: [iconKey(ans, g), ...otherGroups.map((og) => iconKey(pick(rng, ICON_GROUPS[og]), og))],
  };
}

const gen = {
  id: "g1-samerule",
  type: "samerule",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const { stem, keys } = pick(rng, [sameKind, sameColor, sameGroup])(rng);
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Hangisi bu gruba uyar?",
      stem: { svg: row(stem.map(svgOf)) },
      options: keys.map((k) => ({ svg: svgOf(k) })),
      optionKeys: keys,
      answer: 0,
      difficulty: d,
      meta: { stem },
    };
  },
  check(q) {
    const as = q.meta.stem.map(attrsOf);
    const common = Object.keys(as[0]).filter((k) => as.every((a) => a[k] === as[0][k]));
    if (common.length !== 1) return -1;
    const k = common[0];
    const hits = q.optionKeys.map((o, i) => (attrsOf(o)[k] === as[0][k] ? i : -1)).filter((i) => i >= 0);
    return hits.length === 1 ? hits[0] : -1;
  },
};

export default gen;
