// Soru görselleri için SVG çizim yardımcıları. Hepsi saf; SVG metni döndürür.

export const COLORS = {
  red: "#e63946",
  blue: "#1d70d6",
  green: "#2a9d3f",
  yellow: "#f4c20d",
  orange: "#f2802e",
  purple: "#8e44ad",
  pink: "#ec5fa6",
  brown: "#8b5a2b",
};

const STROKE = 'stroke="#2b2b2b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const NS = 'xmlns="http://www.w3.org/2000/svg"';

function starPoints(cx, cy, outer, inner, n = 5) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / n) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

const SHAPES = {
  square: (f) => `<rect x="16" y="16" width="68" height="68" rx="6" fill="${f}" ${STROKE}/>`,
  circle: (f) => `<circle cx="50" cy="50" r="36" fill="${f}" ${STROKE}/>`,
  triangle: (f) => `<polygon points="50,12 88,84 12,84" fill="${f}" ${STROKE}/>`,
  star: (f) => `<polygon points="${starPoints(50, 52, 40, 17)}" fill="${f}" ${STROKE}/>`,
  heart: (f) =>
    `<path d="M50 86 C22 64 8 48 14 31 C20 15 42 13 50 31 C58 13 80 15 86 31 C92 48 78 64 50 86Z" fill="${f}" ${STROKE}/>`,
  diamond: (f) => `<polygon points="50,10 88,50 50,90 12,50" fill="${f}" ${STROKE}/>`,
  arrow: (f) => `<polygon points="12,40 56,40 56,20 90,50 56,80 56,60 12,60" fill="${f}" ${STROKE}/>`,
  flag: (f) =>
    `<line x1="26" y1="12" x2="26" y2="90" ${STROKE} stroke-width="6"/><polygon points="28,14 82,28 28,44" fill="${f}" ${STROKE}/><circle cx="26" cy="90" r="5" fill="#2b2b2b"/>`,
  moon: (f) => `<path d="M62 14 A38 38 0 1 0 62 86 A28 28 0 1 1 62 14Z" fill="${f}" ${STROKE}/>`,
  cross: (f) =>
    `<polygon points="38,12 62,12 62,38 88,38 88,62 62,62 62,88 38,88 38,62 12,62 12,38 38,38" fill="${f}" ${STROKE}/>`,
};

export const SHAPE_KINDS = Object.keys(SHAPES);

/** Tek şekil. kind: square|circle|triangle|star|heart|diamond|arrow|flag|moon|cross */
export function shape(kind, { color = COLORS.red, size = 80, rotate = 0, flip = false } = {}) {
  const draw = SHAPES[kind];
  if (!draw) throw new Error(`Bilinmeyen şekil: ${kind}`);
  const fill = COLORS[color] || color;
  const t = [];
  if (rotate) t.push(`rotate(${rotate} 50 50)`);
  if (flip) t.push("translate(100 0) scale(-1 1)");
  const body = t.length ? `<g transform="${t.join(" ")}">${draw(fill)}</g>` : draw(fill);
  return `<svg ${NS} viewBox="0 0 100 100" width="${size}" height="${size}">${body}</svg>`;
}

/** İç SVG'yi verilen kutuya yerleştirir (genişlik/yükseklik niteliklerini değiştirir). */
function place(svg, x, y, w, h) {
  return svg.replace(/^<svg([^>]*)>/, (_, attrs) => {
    const clean = attrs.replace(/\s(width|height|x|y)="[^"]*"/g, "").replace(` ${NS}`, "");
    return `<svg x="${x}" y="${y}" width="${w}" height="${h}"${clean}>`;
  });
}

const QMARK = (x, y, s) =>
  `<rect x="${x + 6}" y="${y + 6}" width="${s - 12}" height="${s - 12}" rx="12" fill="#fff8e1" stroke="#8b5a2b" stroke-width="4" stroke-dasharray="10 7"/>` +
  `<text x="${x + s / 2}" y="${y + s / 2 + 18}" text-anchor="middle" font-size="${s * 0.5}" font-weight="800" fill="#8b5a2b" font-family="system-ui, sans-serif">?</text>`;

/** Öğeleri yan yana dizer. null öğe "?" kutusu olur. */
export function row(items, { gap = 16, cell = 100 } = {}) {
  const w = items.length * cell + (items.length - 1) * gap;
  const parts = items.map((it, i) => {
    const x = i * (cell + gap);
    return it == null ? QMARK(x, 0, cell) : place(it, x, 0, cell, cell);
  });
  return wrap(parts.join(""), w, cell);
}

/** Matris: hücreler soldan sağa, yukarıdan aşağı. null = "?" kutusu. */
export function grid(cells, cols, { gap = 10, cell = 100, frame = true } = {}) {
  const rows = Math.ceil(cells.length / cols);
  const w = cols * cell + (cols - 1) * gap;
  const h = rows * cell + (rows - 1) * gap;
  const parts = cells.map((it, i) => {
    const x = (i % cols) * (cell + gap);
    const y = Math.floor(i / cols) * (cell + gap);
    const bg = frame ? `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="10" fill="#fffdf5" stroke="#c9b48a" stroke-width="2"/>` : "";
    return bg + (it == null ? QMARK(x, y, cell) : place(it, x + 8, y + 8, cell - 16, cell - 16));
  });
  return wrap(parts.join(""), w, h);
}

/** Sayma için n tane top (en fazla 5'li sıralar). */
export function dots(n, { color = COLORS.red, perRow = 5 } = {}) {
  const fill = COLORS[color] || color;
  const r = 34;
  const step = 90;
  const rows = Math.ceil(n / perRow);
  const cols = Math.min(n, perRow);
  let s = "";
  for (let i = 0; i < n; i++) {
    const cx = 45 + (i % perRow) * step;
    const cy = 45 + Math.floor(i / perRow) * step;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${STROKE}/>`;
  }
  return wrap(s, cols * step, rows * step);
}

/** Düz renkli kare karo (parça-bütün soruları için). */
export function tile(color, { size = 80 } = {}) {
  const fill = COLORS[color] || color;
  return `<svg ${NS} viewBox="0 0 100 100" width="${size}" height="${size}"><rect x="4" y="4" width="92" height="92" rx="8" fill="${fill}" ${STROKE}/></svg>`;
}

export function wrap(inner, w, h) {
  return `<svg ${NS} viewBox="0 0 ${w} ${h}">${inner}</svg>`;
}
