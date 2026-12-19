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
  if (q.optionKeys !== undefined) {
    if (!Array.isArray(q.optionKeys) || !Array.isArray(q.options) || q.optionKeys.length !== q.options.length) {
      errors.push(`${where}: optionKeys seçeneklerle aynı uzunlukta olmalı`);
    }
    if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(`${where}: üretilen soruda 4 seçenek olmalı`);
  }
  if (q.memory !== undefined) {
    const m = q.memory;
    if (!m || typeof m !== "object") errors.push(`${where}: memory nesne olmalı`);
    else {
      if (!isVisual(m.stimulus)) errors.push(`${where}: memory.stimulus svg/img/text içermeli`);
      if (!Number.isInteger(m.ms) || m.ms < 1000 || m.ms > 10000) errors.push(`${where}: memory.ms 1000-10000 olmalı`);
      if (typeof m.prompt !== "string" || !m.prompt.trim()) errors.push(`${where}: memory.prompt boş`);
    }
  }
  return errors;
}
