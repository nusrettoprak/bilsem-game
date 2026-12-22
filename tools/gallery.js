// Geliştirme aracı: her üreteç × zorluk × tohum 1..3 için soruları gösterir. Önbelleğe alınmaz.
import { GENERATORS } from "../js/questions/index.js";
import { icon, ICON_TR, MADE_ICONS } from "../js/icons.js";
import { levels } from "../data/grade1/index.js";
import { makeRng } from "../js/engine/rng.js";

const NAMES = {
  "g1-sequence": "Örüntü", "g1-odd": "Farklı olan", "g1-count": "Sayma",
  "g1-patch": "Desen tamamlama", "g1-shadow": "Gölge", "g1-transform": "Döndürme",
  "g1-matrix": "Matris", "g1-memory": "Görsel hafıza", "g1-cubes": "Küpler",
  "g1-analogy": "Şekil benzeşimi", "g1-analogy-obj": "Nesne ilişkisi", "g1-samerule": "Aynı kural",
  "g1-steps": "Adım sayma", "g1-position": "Konum",
  "g1-cipher": "Şifre", "g1-fold": "Kâğıt katlama", "g1-partwhole": "Parça–bütün",
  "g1-symmetry": "Simetri", "g1-memory-pos": "Konum hafızası",
  "g1-cubetop": "Küpe yukarıdan bakış", "g1-memory-detail": "Ayrıntı hafızası",
  "g1-progress": "Değişen örüntü",
};
const DIFF = { 1: "kolay", 2: "orta", 3: "zor" };

const visual = (v) => (v?.svg ? v.svg : v?.text !== undefined ? String(v.text) : "");
const islandOf = (id) => levels.filter((l) => l.pool.some((e) => e.generator.id === id && !e.review)).map((l) => l.name).join(", ");

const out = document.getElementById("out");
let html = "";

// Birbirinin aynısı görünen örnekleri atla; türü (meta.kind) olan üreteçlerde önce farklı türleri göster.
function pickSeeds(gen, d) {
  const seen = new Set(), kinds = new Set(), out = [];
  // İçerik karşılaştırılır (renk farkı "farklı soru" sayılmaz): meta + seçenek anahtarları.
  // Küp yapıları çapraz çevrilmiş halleriyle aynı sayılır.
  const cubesKey = (cs) => [cs, cs.map(({ x, y, z }) => ({ x: y, y: x, z }))]
    .map((c) => c.map(({ x, y, z }) => `${x}${y}${z}`).sort().join(" ")).sort()[0];
  const look = (q) => (q.meta?.cubes ? cubesKey(q.meta.cubes) : JSON.stringify(q.meta ?? q.stem) + [...q.optionKeys].sort().join("/"));
  for (const strict of [true, false]) {
    for (let seed = 1; seed <= 60 && out.length < 4; seed++) {
      if (out.includes(seed)) continue;
      let q;
      try { q = gen.make(makeRng(seed), d); } catch { out.push(seed); continue; }
      const kind = q.meta?.kind ?? q.meta?.name; // tür ya da karakter
      if (seen.has(look(q)) || (strict && kind && kinds.has(kind))) continue;
      seen.add(look(q)); if (kind) kinds.add(kind); out.push(seed);
    }
  }
  return out;
}

function cards(gen, d, title) {
  let h = `<h2>${title} <span class="meta">(${gen.id})</span></h2><div class="cards">`;
  for (const seed of pickSeeds(gen, d)) {
    try {
      const q = gen.make(makeRng(seed), d);
      const ok = gen.check(q) === q.answer;
      h += `<div class="card"><div class="meta">örnek ${seed}${ok ? "" : ' · <span class="err">kontrol tutmadı!</span>'}</div>`;
      if (q.memory) {
        h += `<div class="memory">Hafıza: ${q.memory.ms / 1000} sn gösterilir — “${q.memory.prompt}”</div><div class="stem">${visual(q.memory.stimulus)}</div>`;
      }
      h += `<div class="prompt">🔊 ${q.prompt}</div>`;
      if (q.stem) h += `<div class="stem">${visual(q.stem)}</div>`;
      h += `<div class="opts">${q.options.map((o, i) => `<div class="opt${i === q.answer ? " ok" : ""}">${visual(o)}</div>`).join("")}</div></div>`;
    } catch (e) {
      h += `<div class="card err">${gen.id} D${d} örnek ${seed}: ${e.message}</div>`;
    }
  }
  return h + "</div>";
}

// ?ada=N : yalnız N. adanın soru grubu (sandıklara göre).
const ada = Number(new URLSearchParams(location.search).get("ada"));
const level = levels[ada - 1];
if (level) {
  const label = (e) => e.review ? "Tekrar (önceki adalardan)" : !e.tests ? "Bütün sandıklar" : e.tests.includes(0) ? "1.–2. sandık" : "3.–4. sandık";
  html += `<h1>${ada}. ada — ${level.name}</h1>`;
  const seen = new Set();
  for (const group of ["Bütün sandıklar", "1.–2. sandık", "3.–4. sandık", "Tekrar (önceki adalardan)"]) {
    const entries = level.pool.filter((e) => label(e) === group && !seen.has(`${group}|${e.generator.id}@${e.difficulty}`));
    if (!entries.length) continue;
    html += `<h1 style="margin-top:28px">${group}</h1>`;
    for (const e of entries) {
      seen.add(`${group}|${e.generator.id}@${e.difficulty}`);
      html += cards(e.generator, e.difficulty, `${NAMES[e.generator.id] || e.generator.id} — ${DIFF[e.difficulty]}`);
    }
  }
} else {
  for (const gen of Object.values(GENERATORS)) {
    for (const d of gen.difficulties) html += cards(gen, d, `${NAMES[gen.id] || gen.id} — ${DIFF[d]} <span class="meta">(${islandOf(gen.id)})</span>`);
  }
  html += `<h2>"Neyden yapılır" çizimleri <span class="meta">(12 yeni nesne)</span></h2><div class="cards">` +
  MADE_ICONS.map((n) => `<div class="card"><div class="opt">${icon(n)}</div><div class="meta">${ICON_TR[n]}</div></div>`).join("") + "</div>";
}
out.innerHTML = html;
