// Sayı şifresi: anahtarda her şeklin altında bir rakam var.
// D1: 3 şekillik kod → hangi sayı? Seçenekler aynı rakamların sıralamaları (karşılaştırarak bulunamaz).
// D2: 4'lü anahtar; ya 4 şekillik kod (bir şekil iki kez) ya da ters yön: verilen sayı hangi şekillerle yazılır?
import { shape, cipherStem, digit, row } from "../draw.js";
import { KINDS, pick, sample, requireDifficulty, uniqueIndex, ORDER_SETS } from "./util.js";

const SYMBOL_COLOR = "purple";
const sym = (k) => shape(k, { color: SYMBOL_COLOR });
const DIGITS = [1, 2, 3, 4, 5];

function makeKey(rng, n) {
  const shapes = sample(rng, KINDS, n);
  const digits = sample(rng, DIGITS, n);
  return shapes.map((s, i) => ({ shape: s, digit: digits[i] }));
}
const digitOf = (key, s) => key.find((p) => p.shape === s).digit;
const stemOf = (key, codeSvgs) => ({ svg: cipherStem(key.map((p) => [sym(p.shape), digit(p.digit)]), codeSvgs) });

// Bir çoklu kümenin farklı 4 sıralaması: doğru + 3 rastgele farklı.
function multisetOrders(rng, items) {
  const keyOf = (a) => a.join("-");
  const out = [items.slice()];
  for (let t = 0; out.length < 4; t++) {
    if (t > 500) throw new Error("sıralama bulunamadı");
    const p = sample(rng, items, items.length);
    if (!out.some((o) => keyOf(o) === keyOf(p))) out.push(p);
  }
  return out;
}

function easy(rng) {
  const key = makeKey(rng, 3);
  const code = sample(rng, key.map((p) => p.shape), 3);
  const decoded = code.map((s) => digitOf(key, s));
  const orders = pick(rng, ORDER_SETS).map((p) => p.map((i) => decoded[i]).join("-"));
  return {
    prompt: "Bu şifre hangi sayıyı gösterir?",
    stem: stemOf(key, code.map(sym)),
    options: orders.map((t) => ({ text: t })),
    optionKeys: orders,
    meta: { kind: "plain", key, code },
  };
}

function repeat(rng) {
  const key = makeKey(rng, 4);
  const three = sample(rng, key.map((p) => p.shape), 3);
  const code = sample(rng, [...three, three[0]], 4);
  const orders = multisetOrders(rng, code.map((s) => digitOf(key, s))).map((o) => o.join("-"));
  return {
    prompt: "Bu şifre hangi sayıyı gösterir?",
    stem: stemOf(key, code.map(sym)),
    optionShape: "wide",
    options: orders.map((t) => ({ svg: row(t.split("-").map((n) => digit(n)), { gap: 4 }) })),
    optionKeys: orders,
    meta: { kind: "repeat", key, code },
  };
}

function reverse(rng) {
  const key = makeKey(rng, 4);
  const code = sample(rng, key.map((p) => p.shape), 3);
  const rows = pick(rng, ORDER_SETS).map((p) => p.map((i) => code[i]));
  return {
    prompt: "Bu sayı şifreyle nasıl yazılır?",
    stem: stemOf(key, code.map((s) => digit(digitOf(key, s)))),
    optionShape: "wide",
    options: rows.map((r) => ({ svg: row(r.map(sym)) })),
    optionKeys: rows.map((r) => r.join("-")),
    meta: { kind: "reverse", key, code },
  };
}

const gen = {
  id: "g1-cipher-num",
  type: "cipher",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const q = d === 1 ? easy(rng) : rng() < 0.5 ? repeat(rng) : reverse(rng);
    return { id: gen.id, type: gen.type, difficulty: d, answer: 0, ...q };
  },
  check(q) {
    const { key, code, kind } = q.meta;
    const want = kind === "reverse" ? code.join("-") : code.map((s) => key.find((p) => p.shape === s)?.digit).join("-");
    return uniqueIndex(q.optionKeys, want);
  },
};

export default gen;
