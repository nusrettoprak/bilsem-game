// Seviye 1 — Papağan Adası (örnek sorular: örüntü, farklı olan, eşini bul)
import { shape, row, grid } from "../../../js/draw.js";
import { shuffle } from "../../../js/engine/rng.js";

const S = (kind, color, extra = {}) => shape(kind, { color, ...extra });

const questions = [
  {
    id: "g1-l1-pattern-1",
    type: "pattern",
    prompt: "Örüntüyü incele. Soru işaretinin yerine hangisi gelmeli?",
    stem: { svg: row([S("circle", "red"), S("square", "blue"), S("circle", "red"), S("square", "blue"), S("circle", "red"), null]) },
    options: [{ svg: S("square", "blue") }, { svg: S("circle", "red") }, { svg: S("triangle", "blue") }, { svg: S("square", "red") }],
    answer: 0,
  },
  {
    id: "g1-l1-pattern-2",
    type: "pattern",
    prompt: "Örüntüyü incele. Soru işaretinin yerine hangisi gelmeli?",
    stem: { svg: row([S("star", "yellow"), S("star", "yellow"), S("heart", "red"), S("star", "yellow"), S("star", "yellow"), null]) },
    options: [{ svg: S("star", "yellow") }, { svg: S("heart", "red") }, { svg: S("heart", "blue") }, { svg: S("circle", "red") }],
    answer: 1,
  },
  {
    id: "g1-l1-odd-1",
    type: "odd-one-out",
    prompt: "Hangisi diğerlerinden farklı?",
    stem: null,
    options: [{ svg: S("triangle", "blue") }, { svg: S("triangle", "blue") }, { svg: S("triangle", "red") }, { svg: S("triangle", "blue") }],
    answer: 2,
  },
  {
    id: "g1-l1-odd-2",
    type: "odd-one-out",
    prompt: "Hangisi diğerlerinden farklı?",
    stem: null,
    options: [{ svg: S("arrow", "green") }, { svg: S("arrow", "green") }, { svg: S("arrow", "green") }, { svg: S("arrow", "green", { rotate: 180 }) }],
    answer: 3,
  },
  {
    id: "g1-l1-match-1",
    type: "match",
    prompt: "Yukarıdaki resmin aynısı hangisi?",
    stem: { svg: row([S("circle", "red"), S("triangle", "blue")]) },
    options: [
      { svg: row([S("triangle", "blue"), S("circle", "red")]) },
      { svg: row([S("circle", "red"), S("triangle", "blue")]) },
      { svg: row([S("circle", "blue"), S("triangle", "red")]) },
      { svg: row([S("circle", "red"), S("square", "blue")]) },
    ],
    answer: 1,
  },
  {
    id: "g1-l1-match-2",
    type: "match",
    prompt: "Yukarıdaki resmin aynısı hangisi?",
    stem: { svg: grid([S("star", "yellow"), S("heart", "red"), S("moon", "blue"), S("circle", "green")], 2) },
    options: [
      { svg: grid([S("star", "yellow"), S("heart", "red"), S("moon", "blue"), S("circle", "green")], 2) },
      { svg: grid([S("heart", "red"), S("star", "yellow"), S("moon", "blue"), S("circle", "green")], 2) },
      { svg: grid([S("star", "yellow"), S("heart", "red"), S("circle", "green"), S("moon", "blue")], 2) },
      { svg: grid([S("star", "yellow"), S("heart", "pink"), S("moon", "blue"), S("circle", "green")], 2) },
    ],
    answer: 0,
  },
];

// Rastgele şekil örüntüleri: AB, ABC ya da AAB tekrarı, son eleman "?".
const KINDS = ["circle", "square", "triangle", "star", "heart", "diamond"];
const COLS = ["red", "blue", "green", "yellow", "purple", "orange"];

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

const patternShapes = {
  id: "g1-l1-gen-pattern",
  make(rng) {
    const units = shuffle(KINDS, rng).slice(0, 3).map((k) => ({ k, c: pick(COLS, rng) }));
    const templates = [[0, 1], [0, 1, 2], [0, 0, 1]];
    const tpl = pick(templates, rng);
    const seq = [];
    for (let i = 0; seq.length < 6; i++) seq.push(units[tpl[i % tpl.length]]);
    const correct = seq[5];
    const key = (u) => `${u.k}-${u.c}`;
    const distractors = [];
    const candidates = shuffle(
      [...units, ...KINDS.map((k) => ({ k, c: correct.c })), ...COLS.map((c) => ({ k: correct.k, c }))],
      rng,
    );
    for (const u of candidates) {
      if (distractors.length === 3) break;
      if (key(u) !== key(correct) && !distractors.some((d) => key(d) === key(u))) distractors.push(u);
    }
    const options = [correct, ...distractors].map((u) => ({ svg: S(u.k, u.c) }));
    return {
      id: "g1-l1-gen-pattern",
      type: "pattern",
      prompt: "Örüntüyü incele. Soru işaretinin yerine hangisi gelmeli?",
      stem: { svg: row([...seq.slice(0, 5).map((u) => S(u.k, u.c)), null]) },
      options,
      answer: 0,
    };
  },
};

export default {
  id: "g1-l1",
  name: "Papağan Adası",
  questions,
  generators: [patternShapes],
};

