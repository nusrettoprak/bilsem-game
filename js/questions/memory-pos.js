// Konum hafızası: 2×3 ızgarada 6 farklı nesne 7 sn gösterilir, sonra bir yer sözle sorulur
// ("Sağ alttaki hangisiydi?"). Seçeneklerin hepsi gösterilen 6 nesneden: görülmeyen nesne elenemez.
import { icon, ICON_NAMES } from "../icons.js";
import { place, wrap } from "../draw.js";
import { int, sample, requireDifficulty, uniqueIndex } from "./util.js";

const CELL = 110;
export const CELL_NAMES = ["Sol üstteki", "Üst ortadaki", "Sağ üstteki", "Sol alttaki", "Alt ortadaki", "Sağ alttaki"];

const board = (names) => wrap(
  names.map((n, i) => {
    const x = (i % 3) * CELL, y = Math.floor(i / 3) * CELL;
    return `<rect x="${x + 3}" y="${y + 3}" width="${CELL - 6}" height="${CELL - 6}" rx="12" fill="#fffdf5" stroke="#c9b48a" stroke-width="2"/>` +
      place(icon(n), x + 12, y + 12, CELL - 24, CELL - 24);
  }).join(""),
  3 * CELL, 2 * CELL,
);

const gen = {
  id: "g1-memory-pos",
  type: "memory",
  difficulties: [1],
  make(rng, d) {
    requireDifficulty(gen, d);
    const cells = sample(rng, ICON_NAMES, 6);
    const asked = int(rng, 0, 5);
    const optionKeys = [cells[asked], ...sample(rng, cells.filter((_, i) => i !== asked), 3)];
    return {
      id: gen.id, type: gen.type, difficulty: d, stem: null, answer: 0,
      memory: { stimulus: { svg: board(cells) }, ms: 7000, prompt: "Yerlerine dikkatlice bak." },
      prompt: `${CELL_NAMES[asked]} hangisiydi?`,
      options: optionKeys.map((n) => ({ svg: icon(n) })),
      optionKeys,
      meta: { cells, asked },
    };
  },
  check(q) {
    return uniqueIndex(q.optionKeys, q.meta.cells[q.meta.asked]);
  },
};

export default gen;
