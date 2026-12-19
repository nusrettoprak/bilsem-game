// "Seçenekleri birbiriyle karşılaştırarak bulma" kestirmesi için parmak izi.
// rows: her seçenek bir dizi (ör. ["fish","key","ship"]). Bir seçeneğin izi: diğer seçeneklerle
// aynı yerdeki öğe sayıları + başka hiçbir seçenekte olmayan öğe sayısı.
export function fingerprints(rows) {
  return rows.map((row, i) => {
    const same = rows.filter((_, j) => j !== i).map((r) => r.filter((x, p) => x === row[p]).length).sort().join(",");
    const lonely = row.filter((x) => rows.every((r, j) => j === i || !r.includes(x))).length;
    return `${same}/${lonely}`;
  });
}

/** Doğru cevabın izi başka bir seçenekte de varsa true. */
export function answerBlendsIn(rows, answer) {
  const p = fingerprints(rows);
  return p.filter((x) => x === p[answer]).length >= 2;
}
