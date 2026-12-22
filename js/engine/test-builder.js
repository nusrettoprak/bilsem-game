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

export function shuffleQuestionOptions(q, rng) {
  if (q.shuffleOptions === false) return q;
  const order = shuffle(q.options.map((_, i) => i), rng);
  const out = { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
  if (Array.isArray(q.optionKeys)) out.optionKeys = order.map((i) => q.optionKeys[i]);
  return out;
}

// --- Havuz yolu: { generator, difficulty, weight } öğeleri ---
const statKeyOf = (e) => `${e.generator.id}@${e.difficulty}`;

// En büyük kalan yöntemiyle her öğeye düşen soru sayısı.
function allocate(pool, stats, rng) {
  const total = pool.reduce((s, e) => s + (e.weight ?? 1), 0);
  const rows = pool.map((e) => {
    const quota = ((e.weight ?? 1) * TEST_LENGTH) / total;
    return { e, n: Math.floor(quota), frac: quota - Math.floor(quota), seen: stats[statKeyOf(e)]?.seen || 0, r: rng() };
  });
  let left = TEST_LENGTH - rows.reduce((s, x) => s + x.n, 0);
  // Artan yerler kesir paylarıyla orantılı rastgele dağıtılır (beklenen sayı = kota).
  // Kesirler eşitse daha az görülen öğe önce gelir.
  const open = rows.filter((x) => x.frac > 1e-9);
  while (left > 0 && open.length > 0) {
    const tie = open.every((x) => Math.abs(x.frac - open[0].frac) < 1e-9);
    let i;
    if (tie) {
      i = open.reduce((best, x, k) => (x.seen < open[best].seen || (x.seen === open[best].seen && x.r < open[best].r) ? k : best), 0);
    } else {
      let t = rng() * open.reduce((s, x) => s + x.frac, 0);
      i = open.findIndex((x) => (t -= x.frac) < 0);
      if (i < 0) i = open.length - 1;
    }
    open[i].n++;
    open.splice(i, 1);
    left--;
  }
  for (let i = 0; left > 0; i = (i + 1) % rows.length, left--) rows[i].n++;
  // Art arda gelmeme kuralı uygulanabilsin: birden çok öğe varken biri en fazla yarıyı alır.
  if (rows.length > 1) {
    const cap = Math.ceil(TEST_LENGTH / 2);
    let excess = 0;
    for (const x of rows) if (x.n > cap) { excess += x.n - cap; x.n = cap; }
    const others = [...rows].sort((a, b) => a.seen - b.seen || a.r - b.r);
    for (let i = 0; excess > 0; i = (i + 1) % others.length) {
      if (others[i].n < cap) { others[i].n++; excess--; }
    }
  }
  return rows.filter((x) => x.n > 0).map((x) => ({ e: x.e, key: statKeyOf(x.e), left: x.n }));
}

// Aynı anahtar art arda gelmeyecek şekilde sıralar.
function arrange(rows, rng) {
  const out = [];
  let prev = null;
  for (let slotsLeft = TEST_LENGTH; slotsLeft > 0; slotsLeft--) {
    const live = rows.filter((x) => x.left > 0);
    const cands = live.filter((x) => x.key !== prev);
    let pick;
    if (cands.length === 0) pick = live[0];
    else {
      const most = cands.reduce((a, b) => (b.left > a.left ? b : a));
      if (most.left > slotsLeft - most.left) pick = most;
      else {
        let t = rng() * cands.reduce((s, x) => s + x.left, 0);
        pick = cands.find((x) => (t -= x.left) < 0) || cands[cands.length - 1];
      }
    }
    pick.left--;
    prev = pick.key;
    out.push(pick.e);
  }
  return out;
}

export function instantiatePool(e, rng) {
  const seed = Math.floor(rng() * 1e9);
  const q = e.generator.make(makeRng(seed), e.difficulty);
  const key = statKeyOf(e);
  return { ...q, id: `${key}#${seed}`, statKey: key, difficulty: e.difficulty };
}

function fillTo(list, n) {
  const out = [];
  for (let i = 0; out.length < n; i++) out.push(list[i % list.length]);
  return out;
}

export function buildTest(level, questionStats = {}, { rng = Math.random, testIndex = 0 } = {}) {
  // Havuz öğesi `tests` taşıyorsa yalnızca o testlerde kullanılır (ör. 3.-4. sandıkta zor sürüm).
  const pool = Array.isArray(level.pool) ? level.pool.filter((e) => !e.tests || e.tests.includes(testIndex)) : [];
  if (pool.length > 0) {
    const entries = arrange(allocate(pool, questionStats, rng), rng);
    return entries.map((e) => shuffleQuestionOptions(instantiatePool(e, rng), rng));
  }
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
