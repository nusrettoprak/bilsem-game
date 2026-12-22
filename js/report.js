// Ebeveyn raporu: soru tiplerine göre başarı (state.questionStats'tan).

export const TYPE_NAMES = {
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
export const DIFF_LABELS = { 1: "kolay", 2: "orta", 3: "zor" };

/** Bu sayıdan az görülen tip "az veri" sayılır. */
export const MIN_SEEN = 5;

const pct = (c, s) => Math.round((100 * c) / s);
const band = (p) => (p < 70 ? "weak" : p < 85 ? "mid" : "good");

/** questionStats → tip başına satırlar; en zayıf önce, az veri en sonda. */
export function buildReport(stats) {
  const byId = new Map();
  for (const [key, v] of Object.entries(stats || {})) {
    const m = /^(.+)@(\d+)$/.exec(key);
    const seen = Number(v?.seen) || 0;
    if (!m || seen <= 0) continue;
    const correct = Math.min(seen, Number(v?.correct) || 0);
    const row = byId.get(m[1]) || { id: m[1], name: TYPE_NAMES[m[1]] || m[1], seen: 0, correct: 0, levels: [] };
    const d = Number(m[2]);
    row.seen += seen;
    row.correct += correct;
    row.levels.push({ d, label: DIFF_LABELS[d] || String(d), seen, correct, pct: pct(correct, seen) });
    byId.set(m[1], row);
  }
  const rows = [...byId.values()].map((r) => {
    const p = pct(r.correct, r.seen);
    const fewData = r.seen < MIN_SEEN;
    return { ...r, pct: p, fewData, band: fewData ? "few" : band(p), levels: r.levels.sort((a, b) => a.d - b.d) };
  });
  return rows.sort((a, b) => a.fewData - b.fewData || a.pct - b.pct || b.seen - a.seen);
}
