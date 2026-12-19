// Şekil benzeşimi: "A → B ise C → ?" A'dan B'ye tek bir şey değişir (renk, dönme, boyut, sayı).
import { shape, wrap, place, analogyRow, SAFE_COLORS } from "../draw.js";
import { pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

export const ATTRS = ["kind", "color", "rot", "size", "count"];
const ROT_KINDS = ["triangle", "heart", "arrow", "flag"];
const PLAIN_KINDS = ["square", "circle", "star", "diamond", "triangle", "heart"];
const TRANSFORMS = ["color", "rot", "size", "count"];

const key = (it) => ATTRS.map((a) => it[a]).join("|");

function itemSvg(it) {
  const s1 = it.size === "big" ? 100 : 60;
  const one = (x, y, s) => place(shape(it.kind, { color: it.color, rotate: it.rot }), x, y, s, s);
  if (it.count === 1) return wrap(one((100 - s1) / 2, (100 - s1) / 2, s1), 100, 100);
  const s2 = it.size === "big" ? 50 : 32;
  return wrap(one(25 - s2 / 2, 50 - s2 / 2, s2) + one(75 - s2 / 2, 50 - s2 / 2, s2), 100, 100);
}

/** Dönüşümü uygula. color için hedef renk (B'nin rengi) verilir. */
function apply(t, it, color) {
  if (t === "color") return { ...it, color };
  if (t === "rot") return { ...it, rot: (it.rot + 90) % 360 };
  if (t === "size") return { ...it, size: "small" };
  return { ...it, count: 2 };
}

const base = (kind, color) => ({ kind, color, rot: 0, size: "big", count: 1 });

const gen = {
  id: "g1-analogy",
  type: "analogy",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const t = pick(rng, TRANSFORMS);
    const kinds = t === "rot" ? ROT_KINDS : PLAIN_KINDS;
    const [ka, kc] = sample(rng, kinds, 2);
    const [ca, cb, cc] = sample(rng, SAFE_COLORS, 3);
    const a = base(ka, ca);
    const b = apply(t, a, cb);
    const c = base(kc, cc);
    const right = apply(t, c, cb);
    // Başka bir dönüşüm (C'ye uygulanabilir olanlardan).
    const others = TRANSFORMS.filter((u) => u !== t && (u !== "rot" || ROT_KINDS.includes(kc)));
    const u = pick(rng, others);
    const wrong = apply(u, c, pick(rng, SAFE_COLORS.filter((x) => x !== cc && x !== cb)));
    const items = [right, c, wrong, b];
    return {
      id: gen.id,
      type: gen.type,
      prompt: "Soru işaretinin yerine hangisi gelmeli?",
      stem: { svg: analogyRow(itemSvg(a), itemSvg(b), itemSvg(c)) },
      options: items.map((it) => ({ svg: itemSvg(it) })),
      optionKeys: items.map(key),
      answer: 0,
      difficulty: d,
      meta: { a, b, c },
    };
  },
  check(q) {
    const { a, b, c } = q.meta;
    const changed = ATTRS.filter((k) => a[k] !== b[k]);
    if (changed.length !== 1) return -1;
    const k = changed[0];
    let v = b[k];
    if (k === "rot") v = (c.rot + ((b.rot - a.rot + 360) % 360)) % 360;
    return uniqueIndex(q.optionKeys, key({ ...c, [k]: v }));
  },
};

export default gen;
