// Soru görselleri için SVG çizim yardımcıları. Hepsi saf; SVG metni döndürür.

export const COLORS = {
  red: "#ff5a5f",
  blue: "#3a86ff",
  green: "#3ccf4e",
  yellow: "#ffd23f",
  orange: "#ff8c42",
  purple: "#9b5de5",
  pink: "#ff8fab",
  brown: "#a0522d",
  gray: "#b8b8c8",
};

export const OUTLINE = "#3a2a1c";
export const SILHOUETTE = "#111";

// Renk tek fark olduğunda birlikte kullanılabilecek, 6 yaşındaki çocuğun ayırt edebileceği renkler.
export const SAFE_COLORS = ["red", "blue", "green", "yellow"];
export const FORBIDDEN_COLOR_PAIRS = [["red", "pink"], ["yellow", "orange"], ["blue", "purple"]];

export const COLOR_TR = {
  red: "kırmızı", blue: "mavi", green: "yeşil", yellow: "sarı", orange: "turuncu",
  purple: "mor", pink: "pembe", brown: "kahverengi", gray: "gri",
};

export const SHAPE_TR = {
  square: "kare", circle: "daire", triangle: "üçgen", star: "yıldız", heart: "kalp", diamond: "karo",
};

const strokeAttr = (color = OUTLINE) => `stroke="${color}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
let STROKE = strokeAttr();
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
    `<line x1="26" y1="12" x2="26" y2="90" ${STROKE} stroke-width="6"/><polygon points="28,14 82,28 28,44" fill="${f}" ${STROKE}/><circle cx="26" cy="90" r="5" fill="${OUTLINE}"/>`,
  moon: (f) => `<path d="M62 14 A38 38 0 1 0 62 86 A28 28 0 1 1 62 14Z" fill="${f}" ${STROKE}/>`,
  cross: (f) =>
    `<polygon points="38,12 62,12 62,38 88,38 88,62 62,62 62,88 38,88 38,62 12,62 12,38 38,38" fill="${f}" ${STROKE}/>`,
};

export const SHAPE_KINDS = Object.keys(SHAPES);

/** Tek şekil. kind: square|circle|triangle|star|heart|diamond|arrow|flag|moon|cross */
export function shape(kind, { color = COLORS.red, size = 80, rotate = 0, flip = false, silhouette = false } = {}) {
  const draw = SHAPES[kind];
  if (!draw) throw new Error(`Bilinmeyen şekil: ${kind}`);
  const fill = silhouette ? SILHOUETTE : COLORS[color] || color;
  const t = [];
  if (rotate) t.push(`rotate(${rotate} 50 50)`);
  if (flip) t.push("translate(100 0) scale(-1 1)");
  const prev = STROKE;
  if (silhouette) STROKE = strokeAttr(SILHOUETTE);
  const inner = draw(fill);
  STROKE = prev;
  const body = t.length ? `<g transform="${t.join(" ")}">${inner}</g>` : inner;
  return `<svg ${NS} viewBox="0 0 100 100" width="${size}" height="${size}">${body}</svg>`;
}

/** İç SVG'yi verilen kutuya yerleştirir (genişlik/yükseklik niteliklerini değiştirir). */
export function place(svg, x, y, w, h) {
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

/** Polyomino: birim kareler. cells = [[x,y],...]; en küçük x,y 0'a çekilir. */
export function polyomino(cells, { color = "blue", cell = 30 } = {}) {
  const fill = COLORS[color] || color;
  const minX = Math.min(...cells.map((c) => c[0]));
  const minY = Math.min(...cells.map((c) => c[1]));
  const w = Math.max(...cells.map((c) => c[0])) - minX + 1;
  const h = Math.max(...cells.map((c) => c[1])) - minY + 1;
  const pad = 4;
  const rects = cells
    .map(([x, y]) => `<rect x="${pad + (x - minX) * cell}" y="${pad + (y - minY) * cell}" width="${cell}" height="${cell}" fill="${fill}" ${STROKE}/>`)
    .join("");
  // Kare bir kutuya ortala ki döndürülmüş seçenekler aynı boyda görünsün.
  const side = Math.max(w, h) * cell + pad * 2;
  const ox = (side - (w * cell + pad * 2)) / 2;
  const oy = (side - (h * cell + pad * 2)) / 2;
  return wrap(`<g transform="translate(${ox} ${oy})">${rects}</g>`, side, side);
}

/** Renkli karo deseni. null hücreler soru işaretli boşluk olarak çizilir. */
export function patternGrid(cells, { cell = 60 } = {}) {
  const rows = cells.length;
  const cols = cells[0].length;
  let s = "";
  const holes = [];
  cells.forEach((r, y) => r.forEach((c, x) => {
    if (c == null) { holes.push([x, y]); return; }
    s += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="${COLORS[c] || c}" stroke="${OUTLINE}" stroke-width="2"/>`;
  }));
  if (holes.length) {
    const x0 = Math.min(...holes.map((h) => h[0])), x1 = Math.max(...holes.map((h) => h[0])) + 1;
    const y0 = Math.min(...holes.map((h) => h[1])), y1 = Math.max(...holes.map((h) => h[1])) + 1;
    const w = (x1 - x0) * cell, h = (y1 - y0) * cell;
    s += `<rect x="${x0 * cell + 3}" y="${y0 * cell + 3}" width="${w - 6}" height="${h - 6}" fill="#fff8e1" stroke="#8b5a2b" stroke-width="4" stroke-dasharray="10 7"/>`;
    s += `<text x="${x0 * cell + w / 2}" y="${y0 * cell + h / 2 + Math.min(w, h) * 0.18}" text-anchor="middle" font-size="${Math.min(w, h) * 0.5}" font-weight="800" fill="#8b5a2b" font-family="system-ui, sans-serif">?</text>`;
  }
  s += `<rect x="1" y="1" width="${cols * cell - 2}" height="${rows * cell - 2}" fill="none" stroke="${OUTLINE}" stroke-width="3.5"/>`;
  return wrap(s, cols * cell, rows * cell);
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))));
  const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
  return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
}

/** İzometrik küp yığını. Görünen yüzler: üst (+z), sağ (+x), sol-ön (+y). */
export function isoCubes(cubes, { color = "blue", s = 40 } = {}) {
  const base = COLORS[color] || color;
  const top = shade(base, 0.45), right = shade(base, -0.3);
  const k = 0.866 * s, hh = 0.5 * s;
  const P = (x, y, z) => [(x - y) * k, (x + y) * hh - z * s];
  const pts = (arr) => arr.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
  const sorted = [...cubes].sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z) || a.z - b.z);
  const all = [];
  let body = "";
  for (const { x, y, z } of sorted) {
    const v = {
      t1: P(x, y, z + 1), t2: P(x + 1, y, z + 1), t3: P(x + 1, y + 1, z + 1), t4: P(x, y + 1, z + 1),
      b2: P(x + 1, y, z), b3: P(x + 1, y + 1, z), b4: P(x, y + 1, z),
    };
    all.push(...Object.values(v));
    const st = `stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"`;
    body += `<polygon points="${pts([v.t1, v.t2, v.t3, v.t4])}" fill="${top}" ${st}/>`;
    body += `<polygon points="${pts([v.t2, v.t3, v.b3, v.b2])}" fill="${right}" ${st}/>`;
    body += `<polygon points="${pts([v.t4, v.t3, v.b3, v.b4])}" fill="${base}" ${st}/>`;
  }
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const m = 6, minX = Math.min(...xs) - m, minY = Math.min(...ys) - m;
  const w = Math.max(...xs) - minX + m, h = Math.max(...ys) - minY + m;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX.toFixed(1)} ${minY.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}">${body}</svg>`;
}

const ARROW = (x) =>
  `<g class="arrow"><path d="M${x + 6} 50 L${x + 34} 50" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round"/>` +
  `<path d="M${x + 28} 38 L${x + 44} 50 L${x + 28} 62Z" fill="#8b5a2b"/></g>`;

/** Benzeşim: "A → B   C → ?" tek satırda (her öğe 100x100). */
export function analogyRow(a, b, c) {
  const cell = 100, arrow = 50, sep = 50;
  let x = 0;
  const parts = [];
  parts.push(place(a, x, 0, cell, cell)); x += cell;
  parts.push(ARROW(x)); x += arrow;
  parts.push(place(b, x, 0, cell, cell)); x += cell;
  parts.push(`<line x1="${x + sep / 2}" y1="14" x2="${x + sep / 2}" y2="86" stroke="#c9b48a" stroke-width="4" stroke-dasharray="6 8" stroke-linecap="round"/>`); x += sep;
  parts.push(place(c, x, 0, cell, cell)); x += cell;
  parts.push(ARROW(x)); x += arrow;
  parts.push(QMARK(x, 0, cell)); x += cell;
  return wrap(parts.join(""), x, cell);
}

/** Adım sayma haritası: cols x rows deniz karesi, gemi ve kırmızı X (hazine). Konumlar [sütun, satır]. */
const ROCK = (x, y, c) =>
  `<g class="rock"><path d="M${x + 10} ${y + c - 12} L${x + 16} ${y + 26} L${x + 30} ${y + 12} L${x + 46} ${y + 16} L${x + c - 10} ${y + 34} L${x + c - 8} ${y + c - 12} Z" fill="#8d8a86" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>` +
  `<path d="M${x + 22} ${y + 30} L${x + 32} ${y + 20} L${x + 42} ${y + 24}" fill="none" stroke="#c9c5bf" stroke-width="3" stroke-linecap="round"/></g>`;

export function gridMap(cols, rows, { ship, treasure, shipSvg, rocks = [] }) {
  const c = 70;
  let s = "";
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      s += `<rect x="${k * c}" y="${r * c}" width="${c}" height="${c}" fill="${(r + k) % 2 ? "#cdeaff" : "#b6dfff"}" stroke="#7fb3d9" stroke-width="2"/>`;
    }
  }
  const [tx, ty] = [treasure[0] * c, treasure[1] * c];
  s += `<path d="M${tx + 16} ${ty + 16} L${tx + c - 16} ${ty + c - 16} M${tx + c - 16} ${ty + 16} L${tx + 16} ${ty + c - 16}" stroke="${OUTLINE}" stroke-width="14" stroke-linecap="round"/>`;
  s += `<path d="M${tx + 16} ${ty + 16} L${tx + c - 16} ${ty + c - 16} M${tx + c - 16} ${ty + 16} L${tx + 16} ${ty + c - 16}" stroke="${COLORS.red}" stroke-width="8" stroke-linecap="round"/>`;
  for (const [rx, ry] of rocks) s += ROCK(rx * c, ry * c, c);
  s += place(shipSvg, ship[0] * c + 4, ship[1] * c + 4, c - 8, c - 8);
  return wrap(s, cols * c, rows * c);
}

const DOWN = (x, y) =>
  `<path d="M${x} ${y} L${x} ${y + 22}" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M${x - 9} ${y + 16} L${x} ${y + 28} L${x + 9} ${y + 16}Z" fill="#8b5a2b"/>`;

/** Şifre: üstte anahtar (her sütunda şekil ↓ resim), altta çözülecek şekiller ve "?" kutusu. */
export function cipherStem(pairs, code) {
  const cell = 80, colW = 110, keyH = cell + 40 + cell, gap = 30, step = cell + 10, eqW = 44;
  const keyW = pairs.length * colW;
  // Şekiller yan yana, sonra "=" ve tek "?" kutusu. Satır anahtardan genişse resim satıra göre genişler.
  const rowW = code.length * step - 10 + eqW + cell;
  const W = Math.max(keyW, rowW), kx = (W - keyW) / 2;
  let s = `<rect x="${kx}" y="0" width="${keyW}" height="${keyH + 20}" rx="16" fill="#fff8e1" stroke="#c9a46a" stroke-width="3"/>`;
  pairs.forEach(([a, b], i) => {
    const x = kx + i * colW + (colW - cell) / 2;
    s += place(a, x, 8, cell, cell) + DOWN(kx + i * colW + colW / 2, cell + 12) + place(b, x, cell + 48, cell, cell);
  });
  const y = keyH + 20 + gap;
  const x0 = (W - rowW) / 2;
  code.forEach((c, i) => (s += place(c, x0 + i * step, y, cell, cell)));
  const xe = x0 + code.length * step - 10;
  s += `<text x="${xe + eqW / 2}" y="${y + cell / 2 + 12}" text-anchor="middle" font-size="34" font-weight="800" fill="#8b5a2b" font-family="system-ui, sans-serif">=</text>` + QMARK(xe + eqW, y, cell);
  return wrap(s, W, y + cell);
}

// --- Kâğıt katlama: 4×4 delik ızgarası. Hücre (r,c) merkezi (c*40+20, r*40+20). ---
const PAPER = 160, PC = 40;
const PAPER_FILL = "#fdf3dc", PAPER_LINE = "#eadbb8", FOLD_LINE = "#c0392b";
const holeDots = (cells, ox = 0, oy = 0) =>
  cells.map(([r, c]) => `<circle cx="${ox + c * PC + 20}" cy="${oy + r * PC + 20}" r="10" fill="${OUTLINE}"/>`).join("");
const paperLines = (ox, oy) =>
  [1, 2, 3].map((i) =>
    `<path d="M${ox + i * PC} ${oy} V${oy + PAPER} M${ox} ${oy + i * PC} H${ox + PAPER}" stroke="${PAPER_LINE}" stroke-width="2"/>`).join("");
const FOLD_GEOM = {
  v: { line: [80, 0, 80, 160], kept: "80,0 160,0 160,160 80,160", from: [40, 80], to: [120, 80] },
  h: { line: [0, 80, 160, 80], kept: "0,80 160,80 160,160 0,160", from: [80, 40], to: [80, 120] },
  d: { line: [0, 0, 160, 160], kept: "0,0 160,160 0,160", from: [112, 48], to: [48, 112] },
  a: { line: [160, 0, 0, 160], kept: "160,0 160,160 0,160", from: [48, 48], to: [112, 112] },
};
const shiftPts = (pts, ox, oy) => pts.split(" ").map((p) => p.split(",").map(Number)).map(([x, y]) => `${x + ox},${y + oy}`).join(" ");

/** Açık kâğıt: 4×4 ızgarada delikler. cells = [[r,c],...] */
export function paper(cells) {
  const o = 8;
  return wrap(
    `<rect x="${o}" y="${o}" width="${PAPER}" height="${PAPER}" rx="4" fill="${PAPER_FILL}" ${strokeAttr()}/>` +
      paperLines(o, o) + holeDots(cells, o, o),
    PAPER + 2 * o, PAPER + 2 * o,
  );
}

/** İki kare: katlama çizgili açık kâğıt + kıvrık ok → katlanmış kâğıt ve delikler. */
export function foldStrip(fold, holes) {
  const g = FOLD_GEOM[fold];
  const o = 12, gap = 90, x2 = o + PAPER + gap;
  const [x1, y1, xe, ye] = g.line;
  const [fx, fy] = g.from, [tx, ty] = g.to;
  // Kıvrık ok: katlanan yarıdan kalan yarıya, dikine bükülmüş.
  const mx = (fx + tx) / 2, my = (fy + ty) / 2, dx = tx - fx, dy = ty - fy;
  const cx = mx - dy * 0.6, cy = my + dx * 0.6;
  const ang = Math.atan2(ty - cy, tx - cx), hl = 14;
  const head = [[tx, ty], [tx - hl * Math.cos(ang - 0.5), ty - hl * Math.sin(ang - 0.5)], [tx - hl * Math.cos(ang + 0.5), ty - hl * Math.sin(ang + 0.5)]]
    .map(([x, y]) => `${x + o},${y + o}`).join(" ");
  const open =
    `<rect x="${o}" y="${o}" width="${PAPER}" height="${PAPER}" rx="4" fill="${PAPER_FILL}" ${strokeAttr()}/>` + paperLines(o, o) +
    `<path d="M${x1 + o} ${y1 + o} L${xe + o} ${ye + o}" stroke="${FOLD_LINE}" stroke-width="4" stroke-dasharray="10 7"/>` +
    `<path d="M${fx + o} ${fy + o} Q${cx + o} ${cy + o} ${tx + o} ${ty + o}" fill="none" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/>` +
    `<polygon points="${head}" fill="#8b5a2b"/>`;
  const ay = o + PAPER / 2;
  const arrow = `<path d="M${o + PAPER + 18} ${ay} H${x2 - 26}" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round"/>` +
    `<polygon points="${x2 - 30},${ay - 13} ${x2 - 12},${ay} ${x2 - 30},${ay + 13}" fill="#8b5a2b"/>`;
  const folded =
    `<rect x="${x2}" y="${o}" width="${PAPER}" height="${PAPER}" rx="4" fill="none" stroke="${PAPER_LINE}" stroke-width="3" stroke-dasharray="8 6"/>` +
    `<polygon points="${shiftPts(g.kept, x2, o)}" fill="${PAPER_FILL}" ${strokeAttr()}/>` + holeDots(holes, x2, o);
  return wrap(open + arrow + folded, x2 + PAPER + o, PAPER + 2 * o);
}

// --- Parça–bütün: 4×4 renkli kare, eksik parça kesik çizgili boşluk. ---
const WH = 44;
/** 4×4 kare; hole = [[x,y],...] boş hücreler. */
export function wholeWithHole(hole, color) {
  const fill = COLORS[color] || color;
  const o = 6, isHole = (x, y) => hole.some(([a, b]) => a === x && b === y);
  let s = "";
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const px = o + x * WH, py = o + y * WH;
    s += isHole(x, y)
      ? `<rect x="${px}" y="${py}" width="${WH}" height="${WH}" fill="#fff8e1"/>`
      : `<rect x="${px}" y="${py}" width="${WH}" height="${WH}" fill="${fill}" stroke="${OUTLINE}" stroke-width="2"/>`;
  }
  // Boşluğun dış çizgisi: boş hücrenin dolu komşuya ya da kenara bakan kenarları.
  let edges = "";
  for (const [x, y] of hole) {
    const px = o + x * WH, py = o + y * WH;
    if (!isHole(x, y - 1)) edges += `M${px} ${py} H${px + WH} `;
    if (!isHole(x, y + 1)) edges += `M${px} ${py + WH} H${px + WH} `;
    if (!isHole(x - 1, y)) edges += `M${px} ${py} V${py + WH} `;
    if (!isHole(x + 1, y)) edges += `M${px + WH} ${py} V${py + WH} `;
  }
  s += `<rect x="${o}" y="${o}" width="${4 * WH}" height="${4 * WH}" fill="none" stroke="${OUTLINE}" stroke-width="3.5"/>`;
  s += `<path d="${edges}" stroke="#8b5a2b" stroke-width="4" stroke-dasharray="9 6" fill="none"/>`;
  return wrap(s, 4 * WH + 2 * o, 4 * WH + 2 * o);
}

/** Parça, sabit 5×5 kutuda ortalanmış (seçenekler aynı ölçekte görünsün). */
export function pieceInBox(cells, color) {
  const fill = COLORS[color] || color;
  const minX = Math.min(...cells.map((c) => c[0])), minY = Math.min(...cells.map((c) => c[1]));
  const w = Math.max(...cells.map((c) => c[0])) - minX + 1, h = Math.max(...cells.map((c) => c[1])) - minY + 1;
  const side = 5 * WH + 12, ox = (side - w * WH) / 2, oy = (side - h * WH) / 2;
  const s = cells.map(([x, y]) =>
    `<rect x="${ox + (x - minX) * WH}" y="${oy + (y - minY) * WH}" width="${WH}" height="${WH}" fill="${fill}" ${strokeAttr()}/>`).join("");
  return wrap(s, side, side);
}

// --- Simetri: sol yarı renkli hücreler, kesik çizgili ayna, sağ yarı boş. ---
const SC = 40;
const halfCells = (cells, w, h, ox, oy) => {
  let s = "";
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const hit = cells.find((c) => c.x === x && c.y === y);
    s += `<rect x="${ox + x * SC}" y="${oy + y * SC}" width="${SC}" height="${SC}" fill="${hit ? COLORS[hit.c] || hit.c : "#fffdf5"}" stroke="${hit ? OUTLINE : "#d9c9a3"}" stroke-width="2"/>`;
  }
  return s;
};
/** Sol yarı + ayna çizgisi + boş sağ yarı. left = [{x,y,c}], w×h yarım ızgara. */
export function mirrorGrid(left, { w, h, axis = "v" }) {
  const o = 6, mx = o + w * SC;
  if (axis === "h") {
    const my = o + h * SC;
    const below = halfCells([], w, h, o, my) +
      `<text x="${o + (w * SC) / 2}" y="${my + (h * SC) / 2 + 22}" text-anchor="middle" font-size="64" font-weight="800" fill="#8b5a2b" font-family="system-ui, sans-serif">?</text>`;
    return wrap(
      halfCells(left, w, h, o, o) + below +
        `<rect x="${o}" y="${o}" width="${w * SC}" height="${2 * h * SC}" fill="none" stroke="${OUTLINE}" stroke-width="3.5"/>` +
        `<path d="M${o - 4} ${my} H${o + w * SC + 4}" stroke="${FOLD_LINE}" stroke-width="5" stroke-dasharray="10 7"/>`,
      w * SC + 2 * o, 2 * h * SC + 2 * o,
    );
  }
  const right = halfCells([], w, h, mx, o) +
    `<text x="${mx + (w * SC) / 2}" y="${o + (h * SC) / 2 + 22}" text-anchor="middle" font-size="64" font-weight="800" fill="#8b5a2b" font-family="system-ui, sans-serif">?</text>`;
  return wrap(
    halfCells(left, w, h, o, o) + right +
      `<rect x="${o}" y="${o}" width="${2 * w * SC}" height="${h * SC}" fill="none" stroke="${OUTLINE}" stroke-width="3.5"/>` +
      `<path d="M${mx} ${o - 4} V${o + h * SC + 4}" stroke="${FOLD_LINE}" stroke-width="5" stroke-dasharray="10 7"/>`,
    2 * w * SC + 2 * o, h * SC + 2 * o,
  );
}
/** Tek yarı (seçenek). */
export function halfGrid(cells, { w, h }) {
  const o = 6;
  return wrap(halfCells(cells, w, h, o, o) +
    `<rect x="${o}" y="${o}" width="${w * SC}" height="${h * SC}" fill="none" stroke="${OUTLINE}" stroke-width="3.5"/>`,
  w * SC + 2 * o, h * SC + 2 * o);
}

/** Kuşbakışı: sabit cols×rows kareli zemin, cells = [[x,y],...] dolu kareler. */
export function topGrid(cells, { cols = 3, rows = 3, color = "blue" } = {}) {
  const o = 6, fill = COLORS[color] || color;
  let s = "";
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const hit = cells.some(([cx, cy]) => cx === x && cy === y);
    s += `<rect x="${o + x * SC}" y="${o + y * SC}" width="${SC}" height="${SC}" fill="${hit ? fill : "#fffdf5"}" stroke="${hit ? OUTLINE : "#d9c9a3"}" stroke-width="2"/>`;
  }
  s += `<rect x="${o}" y="${o}" width="${cols * SC}" height="${rows * SC}" fill="none" stroke="${OUTLINE}" stroke-width="3.5"/>`;
  return wrap(s, cols * SC + 2 * o, rows * SC + 2 * o);
}

/** Ayna sorusu: şekil | kesik çizgili dikey ayna | "?" kutusu. svg: kare viewBox'lı şekil. */
export function mirrorStem(svg) {
  const s = 140, gap = 50;
  return wrap(
    place(svg, 0, 0, s, s) +
      `<path d="M${s + gap / 2} 4 V${s - 4}" stroke="${FOLD_LINE}" stroke-width="5" stroke-dasharray="10 7"/>` +
      QMARK(s + gap, 0, s),
    2 * s + gap, s,
  );
}

/** Sıra hafızası: n boş çerçeve, altında 1..n; `asked` indekslerinde "?" kutusu. */
export function slotRow(n, asked, { cell = 100, gap = 16 } = {}) {
  const w = n * cell + (n - 1) * gap, h = cell + 40;
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = i * (cell + gap);
    s += asked.includes(i)
      ? QMARK(x, 0, cell)
      : `<rect x="${x + 6}" y="6" width="${cell - 12}" height="${cell - 12}" rx="12" fill="#fffdf5" stroke="#c9b48a" stroke-width="3"/>`;
    s += `<text x="${x + cell / 2}" y="${cell + 32}" text-anchor="middle" font-size="28" font-weight="800" fill="${asked.includes(i) ? "#8b5a2b" : "#9b8a6a"}" font-family="system-ui, sans-serif">${i + 1}</text>`;
  }
  return wrap(s, w, h);
}

/** Büyük rakam (şifre anahtarı için). */
export function digit(n, { color = "#3a2a1c" } = {}) {
  return `<svg ${NS} viewBox="0 0 100 100" width="80" height="80"><text x="50" y="76" text-anchor="middle" font-size="78" font-weight="900" fill="${color}" font-family="system-ui, sans-serif">${n}</text></svg>`;
}

// --- Yapboz: parçalar ve bütünler aynı kare boyutunda çizilir (ölçek ipucu vermesin). ---
const PZ = 30;
/** Kareler (x,y) 4×4'lük sabit bir kutunun ortasında. */
export function pieceBox(cells, color, { frame = 4 } = {}) {
  const fill = COLORS[color] || color;
  const minX = Math.min(...cells.map((c) => c[0])), minY = Math.min(...cells.map((c) => c[1]));
  const w = Math.max(...cells.map((c) => c[0])) - minX + 1, h = Math.max(...cells.map((c) => c[1])) - minY + 1;
  const side = frame * PZ + 8, ox = (side - w * PZ) / 2, oy = (side - h * PZ) / 2;
  const rects = cells.map(([x, y]) =>
    `<rect x="${ox + (x - minX) * PZ}" y="${oy + (y - minY) * PZ}" width="${PZ}" height="${PZ}" fill="${fill}" ${STROKE}/>`).join("");
  return wrap(rects, side, side);
}

/** Yapboz sorusu: parça + parça = ? */
export function puzzleStem(a, b) {
  const box = 4 * PZ + 8, sign = 50, cell = box;
  const txt = (x, t) => `<text x="${x + sign / 2}" y="${box / 2 + 14}" text-anchor="middle" font-size="40" font-weight="800" fill="#8b5a2b" font-family="system-ui, sans-serif">${t}</text>`;
  let x = 0, s = "";
  s += place(pieceBox(a, "blue"), x, 0, box, box); x += box;
  s += txt(x, "+"); x += sign;
  s += place(pieceBox(b, "orange"), x, 0, box, box); x += box;
  s += txt(x, "="); x += sign;
  s += QMARK(x, 0, cell); x += cell;
  return wrap(s, x, box);
}

/**
 * Çizgi takibi resmi. slots[j][line] = j. sütunda çizginin sırası (0 üstte).
 * Solda karakterler, sağda işaretli sandıklar; sorulan karakterin arkası sarı.
 * Döner: { svg, ys } — ys[j] = j. sütunda her çizginin y'si.
 */
export function linesStem(slots, startSvgs, endSvgs, asked) {
  const W = 640;
  const ROW = 92;
  const TOP = 56;
  const H = TOP * 2 + ROW * 3;
  const X0 = 104;
  const X1 = W - 104;
  const yOf = (s) => TOP + s * ROW;
  const cols = slots.length;
  const xOf = (j) => X0 + (j * (X1 - X0)) / (cols - 1);
  const ys = slots.map((col) => col.map(yOf));
  const trails = [0, 1, 2, 3]
    .map((line) => {
      let d = `M${X0 - 24} ${ys[0][line]} L${X0} ${ys[0][line]}`;
      for (let j = 1; j < cols; j++) {
        const xa = xOf(j - 1);
        const xb = xOf(j);
        const m = (xb - xa) / 2;
        d += ` C${xa + m} ${ys[j - 1][line]} ${xb - m} ${ys[j][line]} ${xb} ${ys[j][line]}`;
      }
      d += ` L${X1 + 24} ${ys[cols - 1][line]}`;
      return `<path class="trail" d="${d}" fill="none" stroke="#3a2a1c" stroke-width="7" stroke-linecap="round"/>`;
    })
    .join("");
  const starts = startSvgs
    .map((s, i) => {
      const y = yOf(i);
      const hi = i === asked ? `<circle cx="44" cy="${y}" r="40" fill="#ffd23f" stroke="#8b5a2b" stroke-width="4"/>` : "";
      return hi + place(s, 8, y - 36, 72, 72);
    })
    .join("");
  const ends = endSvgs
    .map((s, i) => {
      const y = yOf(i);
      return `<rect x="${W - 84}" y="${y - 38}" width="76" height="76" rx="14" fill="#f6e7c1" stroke="#8b5a2b" stroke-width="5"/>` + place(s, W - 74, y - 28, 56, 56);
    })
    .join("");
  return { svg: wrap(trails + starts + ends, W, H), ys };
}
