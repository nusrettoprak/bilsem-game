// Parçalı karakterler (Stil D): korsan çocuk, papağan, kedi.
// Her karakterin anahtarları (switch) tek tek açılıp kapanır. `outline: true` olanlar
// siluette görünür (gölge sorularında yalnız bunlar değiştirilir), `bold` olanlar ilk bakışta fark edilir.
import { OUTLINE } from "./draw.js";

const O = OUTLINE;
const ST = `stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
const C = {
  skin: "#f6c9a3", blush: "#f59a8b", hair: "#7a4520", shirt: "#ffffff", shirtShade: "#e9e4da", sash: "#ff5a5f",
  trousers: "#8a5a32", boot: "#5a341a", hat: "#2a2a30", trim: "#ffd23f", skull: "#ffffff", wood: "#d39a5b",
  brass: "#f0b429", feather: "#ff5a5f", feather2: "#ffffff",
};

// ---------- Korsan çocuk (önden) ----------
function p_cuff(x, y) {
  return `<path d="M${x - 1.5} ${y} L${x + 13.5} ${y} L${x + 14.5} ${y + 4.5} L${x - 2.5} ${y + 4.5}Z" fill="#7a4a26" ${ST}/>`;
}
function p_legs(s) {
  let g = "";
  // left leg (viewer's left)
  g += `<path d="M39.5 74 L39 86 L49 86 L49.5 74Z" fill="${C.trousers}" ${ST}/>`;
  g += `<path d="M38 85 L49.5 85 L50 95.5 C50 96.5 49 97 48 97 L34.5 97 C33 97 32.5 95.5 33.5 94.5 L38 91Z" fill="${C.boot}" ${ST}/>`;
  g += `<path d="M37.5 86.5 L50 86.5" fill="none" ${ST}/>`;
  if (s.cuff) g += p_cuff(37.5, 83);
  if (s.legUp) {
    // dizden bükülmüş, ayak yerden kalkık (tek ayak üstünde duruş)
    g += `<path d="M50.5 74 L60.5 74 L71 78.5 L68.5 85 L57 80.5Z" fill="${C.trousers}" ${ST}/>`;
    g += `<path d="M64.5 81 L71.5 78.5 L72.5 86.5 L65.5 87.5Z" fill="${C.trousers}" ${ST}/>`;
    g += `<path d="M64.5 86 L73 85 L77.5 90 L77.5 92 C77.5 93 76.5 93.5 75.5 93.5 L65.5 93.5 C64.5 93.5 64 92.8 64 92Z" fill="${C.boot}" ${ST}/>`;
    g += `<path d="M64.3 87.3 L73.3 86.3" fill="none" ${ST}/>`;
  } else {
    g += `<path d="M50.5 74 L51 86 L61 86 L60.5 74Z" fill="${C.trousers}" ${ST}/>`;
    g += `<path d="M50.5 85 L62 85 L66.5 91 L67 94.5 C67.5 96 66.5 97 65.5 97 L52 97 C51 97 50 96.5 50 95.5Z" fill="${C.boot}" ${ST}/>`;
    g += `<path d="M50 86.5 L62.5 86.5" fill="none" ${ST}/>`;
    if (s.cuff) g += p_cuff(50, 83);
  }
  return g;
}

function p_torso(detail) {
  let g = `<path d="M37 55 C40 51.5 60 51.5 63 55 L62 75 L38 75Z" fill="${C.shirt}" ${ST}/>`;
  if (detail) {
    g += `<path d="M45 53 L50 60 L55 53" fill="none" ${ST}/>`;
    g += `<path d="M48.5 57 L51.5 57.5 M48.8 59 L51.2 58.6" fill="none" stroke="${O}" stroke-width="1"/>`;
  }
  g += `<path d="M37.6 68 L62.4 68 L62.2 75 L37.8 75Z" fill="${C.sash}" ${ST}/>`;
  g += `<path d="M57 74 L61.5 82 L57.5 82.5 L54.5 75Z" fill="${C.sash}" ${ST}/>`;
  return g;
}

function p_leftArm(s) {
  // viewer's left: his right hand, holds the item
  let g = "";
  if (s.item === "sword") {
    if (s.sword === "short") {
      g += `<path d="M28.5 70.5 L25 53 L27 48.5 L30.5 52.5 L32.5 69.5Z" fill="${C.wood}" ${ST}/>`;
    } else {
      g += `<path d="M28.5 70.5 L21.5 41 L23.5 36.5 L27 40.5 L32.5 69.5Z" fill="${C.wood}" ${ST}/>`;
      g += `<path d="M24 44 L28 67" fill="none" stroke="#b07a40" stroke-width="1.2"/>`;
    }
    g += `<rect x="25" y="67" width="12" height="4" rx="2" fill="${C.wood}" ${ST}/>`;
  } else if (s.item === "spyglass") {
    g += `<path d="M30 70 L16 59 L19.5 54.5 L33.5 65.5Z" fill="${C.brass}" ${ST}/>`;
    g += `<path d="M17.5 60 L12 55.5 L15.5 51 L21 55.5Z" fill="${C.brass}" ${ST}/>`;
    g += `<path d="M24.5 63 L27.5 59" fill="none" ${ST}/>`;
  }
  g += `<path d="M38.5 55.5 C34 58 31 63 30 68 L35.5 70 C36.5 66 38.5 63 41 61Z" fill="${C.shirt}" ${ST}/>`;
  g += `<circle cx="32" cy="71" r="4.2" fill="${C.skin}" ${ST}/>`;
  return g;
}

function p_rightArm(s) {
  if (s.armUp) {
    return `<path d="M61 55.5 C65 52 69 46 71 40 L76.5 42 C74.5 49 69.5 57 64 61Z" fill="${C.shirt}" ${ST}/>` +
      (s.fist
        ? `<circle cx="74" cy="38" r="4.6" fill="${C.skin}" ${ST}/>`
        : `<path d="M71 41 L68.5 34.5 C68 33 70 32.3 70.7 33.7 L72 36 L71.5 29.5 C71.4 28 73.4 27.8 73.6 29.3 L74.3 35 L75.6 28.8 C75.9 27.3 77.8 27.6 77.6 29.1 L76.8 35.3 L79.2 31 C79.9 29.7 81.7 30.5 81.1 31.9 L78.3 38.6 C77.5 41 76 42.3 75.5 42.3Z" fill="${C.skin}" ${ST}/>`);
  }
  return `<path d="M61.5 55.5 C66 58 69 63 70 68 L64.5 70 C63.5 66 61.5 63 59 61Z" fill="${C.shirt}" ${ST}/>` +
    `<circle cx="68" cy="71" r="4.2" fill="${C.skin}" ${ST}/>`;
}

function p_head(s, detail) {
  let g = `<rect x="46" y="47" width="8" height="6.5" rx="2" fill="${C.skin}" ${ST}/>`;
  g += `<circle cx="34.8" cy="35" r="3.4" fill="${C.skin}" ${ST}/><circle cx="65.2" cy="35" r="3.4" fill="${C.skin}" ${ST}/>`;
  g += `<ellipse cx="50" cy="34" rx="15.5" ry="15" fill="${C.skin}" ${ST}/>`;
  // hair: fringe with tufts
  g += `<path d="M34.8 33 C34 22 41 17.5 50 17.5 C59 17.5 66 22 65.2 33 C63 28.5 60 26.5 57 26 L55.5 29 L52.5 25.8 L49 29 L46.5 25.8 L42.5 29 L41.5 26.2 C38.5 27.5 36 30 34.8 33Z" fill="${C.hair}" ${ST}/>`;
  if (!detail) return g;
  // brows
  g += `<path d="M41 30.5 C42.5 29.3 45 29.3 46.3 30.3 M53.7 30.3 C55 29.3 57.5 29.3 59 30.5" fill="none" stroke="${O}" stroke-width="1.3"/>`;
  // eyes
  const eye = (x) => `<ellipse cx="${x}" cy="36" rx="3.3" ry="3.8" fill="#fff" ${ST}/><circle cx="${x + 0.4}" cy="36.6" r="2.2" fill="#4a2c16"/><circle cx="${x + 1.1}" cy="35.6" r="0.8" fill="#fff"/>`;
  if (s.patch) {
    g += `<path d="M35.5 29 L64.5 38.5" stroke="${O}" stroke-width="1.4"/>`;
    g += `<path d="M40 33 C40 31.2 47 31.2 47 33 L46.6 38.5 C45 40.5 42 40.5 40.4 38.5Z" fill="${O}"/>`;
  } else g += eye(43.5);
  g += eye(56.5);
  g += `<ellipse cx="39.5" cy="42" rx="2.6" ry="1.6" fill="${C.blush}"/><ellipse cx="60.5" cy="42" rx="2.6" ry="1.6" fill="${C.blush}"/>`;
  g += `<path d="M45.5 42.5 C48 45.5 52 45.5 54.5 42.5 C52 43.6 48 43.6 45.5 42.5Z" fill="#9b3b2b" ${ST}/>`;
  return g;
}

function p_hat(s, detail) {
  let g = "";
  if (s.feather === 2) {
    g += `<path d="M56 15 C55 6 59 1 65 0 C63.5 4.5 62 10 58.5 16.5Z" fill="${C.feather}" ${ST}/>`;
  }
  if (s.feather) {
    g += `<path d="M60 17 C61.5 8 68 2.5 76 2 C73 6.5 70 12 63.5 19Z" fill="${C.feather}" ${ST}/>`;
    if (detail) g += `<path d="M61.5 17.5 C64.5 11 69 6.5 74.5 3.2" fill="none" stroke="${C.feather2}" stroke-width="1.1"/>`;
  }
  // üç köşeli şapka: tepe + yukarı kıvrık yan uçlar
  g += `<path d="M36 22 C36 14 42 9 50 9 C58 9 64 14 64 22Z" fill="${C.hat}" ${ST}/>`;
  g += `<path d="M26 17.5 C30 21 33 22.5 37 22.5 C42 20.8 46 21.5 50 23.5 C54 21.5 58 20.8 63 22.5 C67 22.5 70 21 74 17.5 C73.5 23 70 27.5 64.5 28 C59 27 54.5 26.5 50 28.5 C45.5 26.5 41 27 35.5 28 C30 27.5 26.5 23 26 17.5Z" fill="${C.hat}" ${ST}/>`;
  if (detail) {
    g += `<path d="M28.5 20.5 C31.5 23.5 34 24.8 37 24.8 C42 23 46 23.8 50 25.8 C54 23.8 58 23 63 24.8 C66 24.8 68.5 23.5 71.5 20.5" fill="none" stroke="${C.trim}" stroke-width="1.4"/>`;
    g += `<circle cx="50" cy="15" r="2.9" fill="${C.skull}"/><rect x="48.2" y="16.8" width="3.6" height="2" rx="0.6" fill="${C.skull}"/>`;
    g += `<circle cx="48.9" cy="14.9" r="0.7" fill="${C.hat}"/><circle cx="51.1" cy="14.9" r="0.7" fill="${C.hat}"/>`;
  }
  return g;
}


function drawPirate(s, detail) {
  return p_legs(s) + p_torso(detail) + p_leftArm(s) + p_rightArm(s) + p_head(s, detail) + (s.hat ? p_hat(s, detail) : "");
}

// ---------- Papağan (yandan, sağa bakar) ----------
const PR = { body: "#ff5a5f", wing: "#3a86ff", band: "#ffd23f", beak: "#f4ecd8", leg: "#8a8a99", face: "#ffffff" };

function drawParrot(s, detail) {
  let g = "";
  // kuyruk (gövdenin arkasında, sola-aşağı)
  if (s.tail === "long") {
    g += `<path d="M38 66 L18 96 L25 97 L33 86 L30 98 L37 97 L44 70Z" fill="${PR.body}" ${ST}/>`;
    if (detail) g += `<path d="M37 72 L24 94 M40 74 L33 95" fill="none" stroke="${PR.wing}" stroke-width="2"/>`;
  } else {
    g += `<path d="M38 66 L30 82 L36 83 L38 78 L39 84 L44 82 L45 70Z" fill="${PR.body}" ${ST}/>`;
  }
  // bacaklar
  if (s.oneLeg) {
    g += `<path d="M52 74 L53 86 M53 86 L48 89 M53 86 L58 89 M53 86 L54 90" fill="none" stroke="${PR.leg}" stroke-width="3" stroke-linecap="round"/>`;
  } else {
    g += `<path d="M47 74 L46 86 M46 86 L41 89 M46 86 L51 89 M57 74 L58 86 M58 86 L53 89 M58 86 L63 89" fill="none" stroke="${PR.leg}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // gövde
  g += `<path d="M40 70 C34 58 38 42 50 38 C62 34 70 44 68 58 C66 70 58 78 50 78 C45 78 42 75 40 70Z" fill="${PR.body}" ${ST}/>`;
  // kanat
  if (s.wings === "open") {
    g += `<path d="M48 48 C40 36 30 22 14 14 C20 26 22 30 20 34 C26 36 28 40 26 44 C34 46 38 52 44 58Z" fill="${PR.wing}" ${ST}/>`;
    if (detail) g += `<path d="M44 50 C38 42 30 32 20 24" fill="none" stroke="${PR.band}" stroke-width="3" stroke-linecap="round"/>`;
  } else {
    g += `<path d="M46 46 C38 50 36 62 40 72 C46 72 54 66 58 54 C56 48 52 45 46 46Z" fill="${PR.wing}" ${ST}/>`;
    if (detail) g += `<path d="M44 52 C42 58 42 64 44 68" fill="none" stroke="${PR.band}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // baş + gaga
  g += `<circle cx="60" cy="30" r="13" fill="${PR.body}" ${ST}/>`;
  g += `<path d="M70 24 C80 22 86 30 82 40 C80 36 76 34 72 35Z" fill="${PR.beak}" ${ST}/>`;
  if (detail) {
    g += `<ellipse cx="64" cy="29" rx="6" ry="5" fill="${PR.face}"/>`;
    g += `<circle cx="65" cy="28.5" r="2.4" fill="${O}"/><circle cx="65.8" cy="27.7" r="0.8" fill="#fff"/>`;
  }
  // şapka
  if (s.hat) {
    g += `<path d="M46 21 C48 12 54 9 60 9 C66 9 71 12 73 19 C66 17 54 17 46 21Z" fill="${C.hat}" ${ST}/>`;
    g += `<path d="M42 21 C52 15 66 15 77 19 C72 23 52 24 42 21Z" fill="${C.hat}" ${ST}/>`;
    if (detail) g += `<circle cx="60" cy="14" r="2" fill="${C.skull}"/>`;
  }
  return g;
}

// ---------- Kedi (yandan, sağa bakar) ----------
const CT = { fur: "#ff8c42", stripe: "#c85a1a", nose: "#ff8fab", eye: "#3ccf4e" };

function drawCat(s, detail) {
  let g = "";
  // kuyruk
  const tail = s.tailUp
    ? "M24 62 C16 56 14 40 18 26 C19 21 24 20 25 25 C22 36 24 50 28 56"
    : "M24 64 C12 66 6 76 10 88 C11 92 16 92 16 88 C14 78 18 72 28 70";
  g += `<path d="${tail}" fill="${CT.fur}" ${ST}/>`;
  // arka bacaklar
  g += `<rect x="26" y="70" width="9" height="20" rx="4" fill="${CT.fur}" ${ST}/>`;
  g += `<rect x="36" y="70" width="9" height="20" rx="4" fill="${CT.fur}" ${ST}/>`;
  // ön bacaklar
  g += `<rect x="58" y="70" width="9" height="20" rx="4" fill="${CT.fur}" ${ST}/>`;
  if (s.pawUp) g += `<path d="M66 66 L80 60 C84 58 87 63 83 65 L70 74Z" fill="${CT.fur}" ${ST}/>`;
  else g += `<rect x="67" y="70" width="9" height="20" rx="4" fill="${CT.fur}" ${ST}/>`;
  // gövde
  g += `<path d="M24 64 C24 54 34 50 50 50 C66 50 76 54 76 64 C76 74 66 76 50 76 C34 76 24 74 24 64Z" fill="${CT.fur}" ${ST}/>`;
  if (detail) g += `<path d="M40 52 L42 60 M50 50 L50 59 M60 52 L58 60" fill="none" stroke="${CT.stripe}" stroke-width="2.4" stroke-linecap="round"/>`;
  // kulaklar
  if (s.ears === "up") {
    g += `<path d="M64 30 L66 14 L75 26Z" fill="${CT.fur}" ${ST}/><path d="M78 26 L86 13 L88 30Z" fill="${CT.fur}" ${ST}/>`;
  } else {
    g += `<path d="M63 30 L58 22 L72 25Z" fill="${CT.fur}" ${ST}/><path d="M85 27 L96 22 L91 33Z" fill="${CT.fur}" ${ST}/>`;
  }
  // baş
  g += `<ellipse cx="76" cy="40" rx="15" ry="13" fill="${CT.fur}" ${ST}/>`;
  if (detail) {
    g += `<ellipse cx="80" cy="37" rx="2.6" ry="3.4" fill="${CT.eye}" stroke="${O}" stroke-width="1.2"/><ellipse cx="80.5" cy="37.4" rx="0.9" ry="2.4" fill="${O}"/>`;
    g += `<path d="M88 42 L91 42 L89.5 44Z" fill="${CT.nose}" stroke="${O}" stroke-width="1"/>`;
    g += `<path d="M86 46 L96 47 M86 48 L95 51" fill="none" stroke="${O}" stroke-width="1"/>`;
  }
  return g;
}

// ---------- Ortak ----------
export const CHARACTERS = ["pirate", "parrot", "cat"];

const B = [false, true];
export const SWITCHES = {
  pirate: {
    hat: { values: [true, false], outline: true, bold: true },
    armUp: { values: B, outline: true, bold: true },
    legUp: { values: B, outline: true, bold: true },
    item: { values: ["sword", "spyglass", "none"], outline: true, bold: true },
    feather: { values: [0, 1, 2], outline: true, bold: false, requires: { hat: true } },
    fist: { values: B, outline: true, bold: false, requires: { armUp: true } },
    sword: { values: ["long", "short"], outline: true, bold: false, requires: { item: "sword" } },
    cuff: { values: B, outline: true, bold: false },
    patch: { values: B, outline: false, bold: false },
  },
  parrot: {
    wings: { values: ["closed", "open"], outline: true, bold: true },
    hat: { values: B, outline: true, bold: true },
    oneLeg: { values: B, outline: true, bold: false },
    tail: { values: ["long", "short"], outline: true, bold: false },
  },
  cat: {
    tailUp: { values: B, outline: true, bold: true },
    pawUp: { values: B, outline: true, bold: true },
    ears: { values: ["up", "flat"], outline: true, bold: false },
  },
};

export const DEFAULTS = Object.fromEntries(
  CHARACTERS.map((c) => [c, Object.fromEntries(Object.entries(SWITCHES[c]).map(([k, s]) => [k, s.values[0]]))]),
);

const DRAW = { pirate: drawPirate, parrot: drawParrot, cat: drawCat };
const VIEWBOX = { pirate: "8 0 84 100", parrot: "8 4 84 96", cat: "2 6 98 90" };

function resolve(name, sw) {
  if (!SWITCHES[name]) throw new Error(`Bilinmeyen karakter: ${name}`);
  const s = { ...DEFAULTS[name] };
  for (const [k, v] of Object.entries(sw)) {
    if (!SWITCHES[name][k]) throw new Error(`Bilinmeyen anahtar: ${name}.${k}`);
    if (!SWITCHES[name][k].values.includes(v)) throw new Error(`Bilinmeyen değer: ${name}.${k}=${v}`);
    s[k] = v;
  }
  return s;
}

/** Bu anahtar, verilen pozda çizime etki ediyor mu? (ör. şapka yoksa tüy görünmez) */
export function isVisible(name, sw, key) {
  const s = resolve(name, sw);
  const req = SWITCHES[name][key].requires || {};
  return Object.entries(req).every(([k, v]) => s[k] === v);
}

export function switchKey(name, sw) {
  const s = resolve(name, sw);
  return [name, ...Object.keys(SWITCHES[name]).map((k) => `${k}=${typeof s[k] === "boolean" ? +s[k] : s[k]}`)].join("|");
}

function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
}

export function character(name, sw = {}, { size = 120, flip = false, rotate = 0, silhouette = false } = {}) {
  const s = resolve(name, sw);
  let g = DRAW[name](s, !silhouette);
  const t = [];
  if (rotate) t.push(`rotate(${rotate} 50 50)`);
  if (flip) t.push("translate(100 0) scale(-1 1)");
  if (t.length) g = `<g transform="${t.join(" ")}">${g}</g>`;
  if (silhouette) {
    // Her şeyi #111 yap; parça birleşimlerindeki yarı saydam kenarları tam opak yap (beyaz çizgi kalmasın).
    const id = `sil-${hash(name + g)}`;
    g = `<defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">` +
      `<feColorMatrix type="matrix" values="0 0 0 0 0.067 0 0 0 0 0.067 0 0 0 0 0.067 0 0 0 1 0"/>` +
      `<feComponentTransfer><feFuncA type="table" tableValues="0 1 1 1"/></feComponentTransfer></filter></defs>` +
      `<g filter="url(#${id})">${g}</g>`;
  }
  const vb = rotate ? "0 0 100 100" : VIEWBOX[name];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}">${g}</svg>`;
}
