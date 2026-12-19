// Bir seviyenin havuzundan 10 soruluk test hazırlar.
import { makeRng, shuffle } from "./rng.js";

export const TEST_LENGTH = 10;

// Havuz öğesi: { key, kind: "q", question } | { key, kind: "gen", generator }
function poolItems(level) {
  const items = [];
  for (const q of level.questions || []) items.push({ key: q.id, kind: "q", question: q });
  for (const g of level.generators || []) items.push({ key: g.id, kind: "gen", generator: g });
  return items;
}

function instantiate(item, rng) {
  if (item.kind === "q") return { ...item.question, statKey: item.key };
  const seed = Math.floor(rng() * 1e9);
  const q = item.generator.make(makeRng(seed));
  return { ...q, id: `${item.key}#${seed}`, statKey: item.key };
}

function shuffleQuestionOptions(q, rng) {
  if (q.shuffleOptions === false) return q;
  const order = shuffle(q.options.map((_, i) => i), rng);
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

function fillTo(list, n) {
  const out = [];
  for (let i = 0; out.length < n; i++) out.push(list[i % list.length]);
  return out;
}

export function buildTest(level, questionStats = {}, { rng = Math.random, testIndex = 0 } = {}) {
  const items = poolItems(level);
  if (items.length === 0) throw new Error("Seviyede soru yok");

  let chosen;
  const fixed = level.tests?.[testIndex];
  if (Array.isArray(fixed) && fixed.length > 0) {
    const byKey = new Map(items.map((it) => [it.key, it]));
    const resolved = fixed.map((id) => byKey.get(id)).filter(Boolean);
    if (resolved.length === 0) throw new Error("Seviyede soru yok");
    chosen = fillTo(resolved, TEST_LENGTH);
  } else {
    const ordered = items
      .map((it) => ({ it, seen: questionStats[it.key]?.seen || 0, r: rng() }))
      .sort((a, b) => a.seen - b.seen || a.r - b.r)
      .map((x) => x.it);
    chosen = fillTo(ordered.slice(0, TEST_LENGTH), TEST_LENGTH);
  }

  return chosen.map((it) => shuffleQuestionOptions(instantiate(it, rng), rng));
}
