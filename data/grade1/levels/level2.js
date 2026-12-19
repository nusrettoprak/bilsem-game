// Seviye 2 — Kafatası Koyu (örnek sorular: sayma, parça-bütün, döndürme)
import { shape, row, grid, dots, tile } from "../../../js/draw.js";
import { shuffle } from "../../../js/engine/rng.js";

const S = (kind, color, extra = {}) => shape(kind, { color, ...extra });
const T = (n) => ({ text: String(n) });

const questions = [
  {
    id: "g1-l2-count-1",
    type: "count",
    prompt: "Resimde kaç tane top var?",
    stem: { svg: dots(7, { color: "orange" }) },
    options: [T(5), T(6), T(7), T(8)],
    answer: 2,
    shuffleOptions: false,
  },
  {
    id: "g1-l2-count-2",
    type: "count",
    prompt: "Resimde kaç tane yıldız var?",
    stem: { svg: row([S("star", "yellow"), S("circle", "red"), S("star", "yellow"), S("star", "yellow"), S("square", "blue"), S("star", "yellow"), S("heart", "red")], { gap: 8 }) },
    options: [T(3), T(4), T(5), T(6)],
    answer: 1,
    shuffleOptions: false,
  },
  {
    id: "g1-l2-part-1",
    type: "part-whole",
    prompt: "Eksik parça hangisi?",
    stem: { svg: grid([tile("red"), tile("blue"), tile("red"), tile("blue"), tile("red"), tile("blue"), tile("red"), null, tile("red")], 3, { gap: 0, frame: false }) },
    options: [{ svg: tile("red") }, { svg: tile("blue") }, { svg: tile("green") }, { svg: tile("yellow") }],
    answer: 1,
  },
  {
    id: "g1-l2-part-2",
    type: "part-whole",
    prompt: "Tabloya bak. Soru işaretinin yerine hangisi gelmeli?",
    stem: { svg: grid([S("circle", "red"), S("square", "red"), S("circle", "blue"), null], 2) },
    options: [{ svg: S("square", "blue") }, { svg: S("circle", "blue") }, { svg: S("square", "red") }, { svg: S("triangle", "blue") }],
    answer: 0,
  },
  {
    id: "g1-l2-rot-1",
    type: "rotation",
    prompt: "Ok her adımda biraz dönüyor. Soru işaretinin yerine hangisi gelmeli?",
    stem: { svg: row([S("arrow", "purple"), S("arrow", "purple", { rotate: 90 }), S("arrow", "purple", { rotate: 180 }), null]) },
    options: [
      { svg: S("arrow", "purple", { rotate: 270 }) },
      { svg: S("arrow", "purple") },
      { svg: S("arrow", "purple", { rotate: 90 }) },
      { svg: S("arrow", "purple", { rotate: 180 }) },
    ],
    answer: 0,
  },
  {
    id: "g1-l2-rot-2",
    type: "rotation",
    prompt: "Bayrağı çevirdik. Hangisi aynı bayrağın döndürülmüş hali?",
    stem: { svg: S("flag", "red") },
    options: [
      { svg: S("flag", "red", { rotate: 90 }) },
      { svg: S("flag", "red", { flip: true }) },
      { svg: S("flag", "red", { flip: true, rotate: 90 }) },
      { svg: S("flag", "blue", { rotate: 90 }) },
    ],
    answer: 0,
  },
];

const COLS = ["red", "blue", "green", "orange", "purple"];

const countDots = {
  id: "g1-l2-gen-count",
  make(rng) {
    const n = 3 + Math.floor(rng() * 7); // 3..9
    const color = COLS[Math.floor(rng() * COLS.length)];
    const nums = shuffle([n - 2, n - 1, n + 1, n + 2].filter((x) => x > 0), rng).slice(0, 3);
    const options = [n, ...nums].sort((a, b) => a - b);
    return {
      id: "g1-l2-gen-count",
      type: "count",
      prompt: "Resimde kaç tane top var?",
      stem: { svg: dots(n, { color }) },
      options: options.map(T),
      answer: options.indexOf(n),
      shuffleOptions: false,
    };
  },
};

export default {
  id: "g1-l2",
  name: "Kafatası Koyu",
  questions,
  generators: [countDots],
};
