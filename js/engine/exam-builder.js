// Deneme sınavı: açılmış adalardaki tiplerden 30 karışık soru.
import { shuffle } from "./rng.js";
import { instantiatePool, shuffleQuestionOptions } from "./test-builder.js";

export const EXAM_LENGTH = 30;
const RETRIES = 5;

/** Açılmış adalardaki her tip için bir öğe; tip, ulaştığı en yüksek zorlukta (tekrar öğeleri dahil). */
export function examEntries(levels, unlockedLevel) {
  const best = new Map();
  levels.forEach((level, i) => {
    if (i > unlockedLevel || !Array.isArray(level.pool)) return;
    for (const e of level.pool) {
      const prev = best.get(e.generator.id);
      if (!prev || e.difficulty > prev.difficulty) best.set(e.generator.id, { generator: e.generator, difficulty: e.difficulty });
    }
  });
  return [...best.values()];
}

// Tipler karışık sırayla birer birer: sayılar arasındaki fark en fazla 1.
function allocate(entries, rng) {
  const order = shuffle(entries, rng);
  const rows = order.map((e) => ({ e, left: 0 }));
  for (let k = 0; k < EXAM_LENGTH; k++) rows[k % rows.length].left++;
  return rows.filter((r) => r.left > 0);
}

// Aynı tip art arda gelmeyecek şekilde sıralar (kalan sayıya göre ağırlıklı rastgele).
function arrange(rows, rng) {
  const out = [];
  let prev = null;
  for (let slotsLeft = EXAM_LENGTH; slotsLeft > 0; slotsLeft--) {
    const live = rows.filter((r) => r.left > 0);
    const cands = live.filter((r) => r.e !== prev);
    let pick;
    if (cands.length === 0) pick = live[0];
    else {
      const most = cands.reduce((a, b) => (b.left > a.left ? b : a));
      if (most.left > slotsLeft - most.left) pick = most;
      else {
        let t = rng() * cands.reduce((s, r) => s + r.left, 0);
        pick = cands.find((r) => (t -= r.left) < 0) || cands[cands.length - 1];
      }
    }
    pick.left--;
    prev = pick.e;
    out.push(pick.e);
  }
  return out;
}

const lookOf = (q) => q.statKey + JSON.stringify(q.meta ?? q.stem) + [...(q.optionKeys || [])].sort().join("/");

export function buildExam(levels, unlockedLevel, { rng = Math.random } = {}) {
  const entries = examEntries(levels, unlockedLevel);
  if (entries.length === 0) throw new Error("Sınav için soru yok");
  const seen = new Set();
  return arrange(allocate(entries, rng), rng).map((e) => {
    let q;
    for (let t = 0; t < RETRIES; t++) {
      q = instantiatePool(e, rng);
      if (!seen.has(lookOf(q))) break;
    }
    seen.add(lookOf(q));
    return shuffleQuestionOptions(q, rng);
  });
}
