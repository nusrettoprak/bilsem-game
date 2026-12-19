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
};
const DIFF = { 1: "kolay", 2: "orta", 3: "zor" };

const visual = (v) => (v?.svg ? v.svg : v?.text !== undefined ? String(v.text) : "");
const islandOf = (id) => levels.filter((l) => l.pool.some((e) => e.generator.id === id && !e.review)).map((l) => l.name).join(", ");

const out = document.getElementById("out");
let html = "";
for (const gen of Object.values(GENERATORS)) {
  for (const d of gen.difficulties) {
    html += `<h2>${NAMES[gen.id] || gen.id} — ${DIFF[d]} <span class="meta">(${gen.id}, ${islandOf(gen.id)})</span></h2><div class="cards">`;
    for (let seed = 1; seed <= 4; seed++) {
      try {
        const q = gen.make(makeRng(seed), d);
        const ok = gen.check(q) === q.answer;
        html += `<div class="card"><div class="meta">örnek ${seed}${ok ? "" : ' · <span class="err">kontrol tutmadı!</span>'}</div>`;
        if (q.memory) {
          html += `<div class="memory">Hafıza: ${q.memory.ms / 1000} sn gösterilir — “${q.memory.prompt}”</div><div class="stem">${visual(q.memory.stimulus)}</div>`;
        }
        html += `<div class="prompt">🔊 ${q.prompt}</div>`;
        if (q.stem) html += `<div class="stem">${visual(q.stem)}</div>`;
        html += `<div class="opts">${q.options.map((o, i) => `<div class="opt${i === q.answer ? " ok" : ""}">${visual(o)}</div>`).join("")}</div></div>`;
      } catch (e) {
        html += `<div class="card err">${gen.id} D${d} örnek ${seed}: ${e.message}</div>`;
      }
    }
    html += "</div>";
  }
}
html += `<h2>"Neyden yapılır" çizimleri <span class="meta">(12 yeni nesne)</span></h2><div class="cards">` +
  MADE_ICONS.map((n) => `<div class="card"><div class="opt">${icon(n)}</div><div class="meta">${ICON_TR[n]}</div></div>`).join("") + "</div>";
out.innerHTML = html;
