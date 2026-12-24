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
  "g1-progress": "Değişen örüntü", "g1-memory-order": "Sıra hafızası", "g1-cipher-num": "Sayı şifresi", "g1-puzzle": "Yapboz",
  "g1-lines": "Çizgi takibi",
};
export const DIFF_LABELS = { 1: "kolay", 2: "orta", 3: "zor" };

/** Bu sayıdan az görülen tip "az veri" sayılır. */
export const MIN_SEEN = 5;

const pct = (c, s) => Math.round((100 * c) / s);
const band = (p) => (p < 70 ? "weak" : p < 85 ? "mid" : "good");
const count = (v) => Math.max(0, Math.floor(Number(v) || 0));

/**
 * questionStats → tip başına satırlar. Renk ve sıra, yeterli verisi olan en zayıf
 * zorluk düzeyine göre belirlenir (kolaydaki başarı ortadaki zorluğu gizlemesin).
 * Az veri olan tipler en sonda.
 */
export function buildReport(stats) {
  const byId = new Map();
  for (const [key, v] of Object.entries(stats || {})) {
    const m = /^(.+)@(\d+)$/.exec(key);
    const seen = count(v?.seen);
    if (!m || seen <= 0) continue;
    const correct = Math.min(seen, count(v?.correct));
    const id = m[1];
    const name = Object.hasOwn(TYPE_NAMES, id) ? TYPE_NAMES[id] : id;
    const row = byId.get(id) || { id, name, seen: 0, correct: 0, levels: [] };
    const d = Number(m[2]);
    row.seen += seen;
    row.correct += correct;
    row.levels.push({ d, label: Object.hasOwn(DIFF_LABELS, d) ? DIFF_LABELS[d] : String(d), seen, correct, pct: pct(correct, seen) });
    byId.set(id, row);
  }
  const rows = [...byId.values()].map((r) => {
    const p = pct(r.correct, r.seen);
    const fewData = r.seen < MIN_SEEN;
    const enough = r.levels.filter((l) => l.seen >= MIN_SEEN).map((l) => l.pct);
    const score = enough.length ? Math.min(...enough) : p;
    return { ...r, pct: p, score, fewData, band: fewData ? "few" : band(score), levels: r.levels.sort((a, b) => a.d - b.d) };
  });
  return rows.sort((a, b) => a.fewData - b.fewData || a.score - b.score || a.pct - b.pct || b.seen - a.seen);
}

/** Çalışılması önerilen en fazla 3 "tip (düzey)": yeterli veri ve %70 altı. */
export function focusList(rows) {
  return rows
    .flatMap((r) => r.levels.filter((l) => l.seen >= MIN_SEEN && l.pct < 70).map((l) => ({ text: `${r.name} (${l.label})`, pct: l.pct })))
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3)
    .map((x) => x.text);
}

const two = (n) => String(n).padStart(2, "0");

/** Deneme sınavı geçmişi → tablo satırları, en yeni önce. Bozuk kayıtlar atlanır. */
export function examRows(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((h) => h && Number.isInteger(h.total) && Number.isInteger(h.correct) && !Number.isNaN(Date.parse(h.date)))
    .map((h) => {
      const d = new Date(h.date);
      return {
        when: d.getTime(),
        date: `${two(d.getDate())}.${two(d.getMonth() + 1)}`,
        score: `${h.correct}/${h.total}`,
        minutes: Math.round((Number(h.ms) || 0) / 60000),
        blank: Number.isInteger(h.blank) ? h.blank : 0,
        stats: h.stats && typeof h.stats === "object" ? h.stats : {},
      };
    })
    .sort((a, b) => b.when - a.when);
}
