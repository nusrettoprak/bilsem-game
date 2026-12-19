// Soru verisini kontrol eder. Boş dizi = geçerli.
function isVisual(v) {
  return !!v && typeof v === "object" &&
    ((typeof v.svg === "string" && v.svg) || (typeof v.img === "string" && v.img) ||
      (typeof v.text === "string" && v.text.trim() !== "") || typeof v.text === "number");
}

export function validateQuestion(q) {
  const errors = [];
  const where = q?.id || "(id yok)";
  if (!q || typeof q !== "object") return ["soru nesne değil"];
  if (typeof q.id !== "string" || !q.id) errors.push(`${where}: id eksik`);
  if (typeof q.prompt !== "string" || !q.prompt.trim()) errors.push(`${where}: prompt boş`);
  if (q.stem !== undefined && q.stem !== null && !isVisual(q.stem)) errors.push(`${where}: stem svg/img/text içermeli`);
  if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 5) {
    errors.push(`${where}: 3-5 seçenek olmalı`);
  } else {
    q.options.forEach((o, i) => { if (!isVisual(o)) errors.push(`${where}: seçenek ${i} svg/img/text içermeli`); });
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) {
      errors.push(`${where}: answer aralık dışında`);
    }
  }
  return errors;
}
