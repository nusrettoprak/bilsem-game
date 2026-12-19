// Nesne çizimleri (Stil D): düz renk, ince koyu çerçeve, 100x100 kutu.
// Yönü olan nesneler (balık, kuş, gemi...) sağa bakar.
import { COLORS, OUTLINE, SILHOUETTE } from "./draw.js";

const NS = 'xmlns="http://www.w3.org/2000/svg"';
const O = `stroke="${OUTLINE}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const THIN = `stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const WHITE = "#ffffff";
const DARK = OUTLINE;
const LEAF = "#2fa84f";
const WOOD = "#b5763a";

// Her çizim (ana renk) => SVG içeriği.
const DRAW = {
  apple: (c = COLORS.red) =>
    `<path d="M50 30 C38 20 16 24 16 50 C16 74 34 90 50 84 C66 90 84 74 84 50 C84 24 62 20 50 30Z" fill="${c}" ${O}/>` +
    `<path d="M50 30 C50 22 52 14 56 10" fill="none" ${O} stroke-width="5"/>` +
    `<path d="M54 22 C60 10 74 10 78 14 C72 24 62 26 54 22Z" fill="${LEAF}" ${THIN}/>`,
  pear: (c = "#a8d84e") =>
    `<path d="M50 18 C40 18 38 30 38 40 C38 48 22 56 22 72 C22 86 36 92 50 92 C64 92 78 86 78 72 C78 56 62 48 62 40 C62 30 60 18 50 18Z" fill="${c}" ${O}/>` +
    `<path d="M50 18 C50 12 52 8 55 5" fill="none" ${O} stroke-width="5"/>` +
    `<path d="M53 13 C60 4 70 6 72 9 C66 16 58 17 53 13Z" fill="${LEAF}" ${THIN}/>`,
  banana: (c = COLORS.yellow) =>
    `<path d="M18 30 C22 66 52 86 86 74 C88 70 86 66 82 66 C56 72 36 56 30 26 C28 20 18 22 18 30Z" fill="${c}" ${O}/>` +
    `<path d="M18 30 L14 22 L22 18 L26 25" fill="${WOOD}" ${THIN}/>`,
  cherry: (c = COLORS.red) =>
    `<path d="M34 64 C38 40 50 20 66 12 M66 64 C62 44 64 26 66 12" fill="none" stroke="${LEAF}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M66 12 C72 6 82 8 86 12 C80 18 72 18 66 12Z" fill="${LEAF}" ${THIN}/>` +
    `<circle cx="32" cy="72" r="17" fill="${c}" ${O}/><circle cx="68" cy="72" r="17" fill="${c}" ${O}/>`,
  grapes: (c = COLORS.purple) =>
    [[38, 36], [62, 36], [50, 36], [32, 52], [50, 52], [68, 52], [40, 68], [60, 68], [50, 84]]
      .filter((p, i) => i !== 2)
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}" ${O}/>`)
      .join("") +
    `<path d="M50 26 C50 18 52 12 56 8" fill="none" ${O} stroke-width="5"/>` +
    `<path d="M52 20 C42 8 30 10 26 14 C34 24 44 24 52 20Z" fill="${LEAF}" ${THIN}/>`,
  strawberry: (c = COLORS.red) =>
    `<path d="M50 92 C28 78 14 52 20 36 C26 24 40 26 50 30 C60 26 74 24 80 36 C86 52 72 78 50 92Z" fill="${c}" ${O}/>` +
    [[36, 44], [50, 42], [64, 44], [42, 58], [58, 58], [50, 72], [34, 60], [66, 60]]
      .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="3.2" fill="${COLORS.yellow}"/>`)
      .join("") +
    `<path d="M26 32 L38 22 L44 30 L50 16 L56 30 L62 22 L74 32 C64 36 36 36 26 32Z" fill="${LEAF}" ${THIN}/>`,

  fish: (c = COLORS.orange) =>
    `<path d="M30 50 L8 30 L12 50 L8 70Z" fill="${c}" ${O}/>` +
    `<path d="M26 50 C36 28 64 22 88 50 C64 78 36 72 26 50Z" fill="${c}" ${O}/>` +
    `<path d="M46 34 C50 44 50 56 46 66" fill="none" ${THIN}/>` +
    `<circle cx="72" cy="46" r="4.5" fill="${DARK}"/>`,
  cat: (c = COLORS.gray) =>
    `<path d="M24 84 C6 82 4 60 16 56" fill="none" stroke="${OUTLINE}" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="M24 84 C6 82 4 60 16 56" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M22 86 C20 60 32 46 50 46 C64 46 70 60 68 86Z" fill="${c}" ${O}/>` +
    `<path d="M50 30 L52 10 L64 22 L76 22 L86 10 L88 30 C92 44 82 54 70 54 C56 54 46 44 50 30Z" fill="${c}" ${O}/>` +
    `<circle cx="78" cy="34" r="3.5" fill="${DARK}"/>` +
    `<path d="M88 42 L96 40 M88 45 L96 47" ${THIN}/>`,
  dog: (c = WOOD) =>
    `<path d="M16 46 C8 40 8 32 12 28" fill="none" ${O} stroke-width="5"/>` +
    `<rect x="14" y="42" width="54" height="28" rx="14" fill="${c}" ${O}/>` +
    `<rect x="20" y="62" width="10" height="24" rx="4" fill="${c}" ${O}/><rect x="52" y="62" width="10" height="24" rx="4" fill="${c}" ${O}/>` +
    `<path d="M58 44 C56 26 66 16 78 18 C88 20 94 28 94 36 C94 44 86 48 76 48 C68 48 60 50 58 44Z" fill="${c}" ${O}/>` +
    `<path d="M66 20 C58 22 56 38 64 42 C70 36 72 26 66 20Z" fill="#6b3f1d" ${THIN}/>` +
    `<circle cx="80" cy="30" r="3.5" fill="${DARK}"/><circle cx="93" cy="36" r="3.5" fill="${DARK}"/>`,
  bird: (c = COLORS.blue) =>
    `<path d="M28 58 L6 50 L10 66Z" fill="${c}" ${O}/>` +
    `<ellipse cx="44" cy="60" rx="26" ry="20" fill="${c}" ${O}/>` +
    `<circle cx="70" cy="38" r="15" fill="${c}" ${O}/>` +
    `<path d="M83 34 L96 40 L83 45Z" fill="${COLORS.orange}" ${THIN}/>` +
    `<path d="M30 56 C40 48 54 50 58 62 C48 70 36 66 30 56Z" fill="${c}" ${THIN}/>` +
    `<circle cx="73" cy="35" r="3.5" fill="${DARK}"/>` +
    `<path d="M40 80 L38 92 M52 80 L54 92" ${O}/>`,
  turtle: (c = LEAF) =>
    `<ellipse cx="80" cy="64" rx="13" ry="10" fill="#9ccf5a" ${O}/>` +
    `<path d="M12 70 L22 66 L22 74Z" fill="#9ccf5a" ${O}/>` +
    `<rect x="24" y="64" width="12" height="18" rx="5" fill="#9ccf5a" ${O}/><rect x="56" y="64" width="12" height="18" rx="5" fill="#9ccf5a" ${O}/>` +
    `<path d="M16 70 C16 40 34 28 48 28 C62 28 78 40 78 70Z" fill="${c}" ${O}/>` +
    `<path d="M30 70 L36 50 L48 42 L60 50 L66 70 M36 50 L48 58 L60 50 M48 58 L48 70" fill="none" ${THIN}/>` +
    `<circle cx="84" cy="60" r="3" fill="${DARK}"/>`,
  crab: (c = COLORS.red) =>
    `<path d="M26 62 L10 74 M28 70 L14 84 M74 62 L90 74 M72 70 L86 84" ${O} stroke-width="5"/>` +
    `<ellipse cx="50" cy="62" rx="28" ry="18" fill="${c}" ${O}/>` +
    `<path d="M30 52 L20 34 M70 52 L80 34" ${O} stroke-width="5"/>` +
    `<path d="M20 34 C8 30 6 16 14 12 L20 24 L26 14 C32 20 30 32 20 34Z" fill="${c}" ${O}/>` +
    `<path d="M80 34 C92 30 94 16 86 12 L80 24 L74 14 C68 20 70 32 80 34Z" fill="${c}" ${O}/>` +
    `<path d="M42 46 L40 36 M58 46 L60 36" ${O}/><circle cx="40" cy="34" r="4" fill="${DARK}"/><circle cx="60" cy="34" r="4" fill="${DARK}"/>`,

  anchor: (c = COLORS.gray) =>
    `<circle cx="50" cy="16" r="8" fill="none" ${O} stroke-width="5"/>` +
    `<rect x="45" y="24" width="10" height="60" rx="4" fill="${c}" ${O}/>` +
    `<rect x="30" y="32" width="40" height="9" rx="4" fill="${c}" ${O}/>` +
    `<path d="M14 58 C16 80 34 90 50 90 C66 90 84 80 86 58 L78 64 C74 76 64 80 50 80 C36 80 26 76 22 64Z" fill="${c}" ${O}/>`,
  ship: (c = WOOD) =>
    `<rect x="47" y="12" width="5" height="62" fill="${DARK}"/>` +
    `<path d="M53 16 L82 46 L53 46Z" fill="${WHITE}" ${O}/>` +
    `<path d="M46 22 L22 50 L46 50Z" fill="${WHITE}" ${O}/>` +
    `<path d="M52 8 L66 12 L52 16Z" fill="${COLORS.red}" ${THIN}/>` +
    `<path d="M8 58 L92 58 L80 82 L22 82Z" fill="${c}" ${O}/>` +
    `<path d="M88 58 L96 52" ${O}/>` +
    `<circle cx="38" cy="68" r="3.5" fill="${DARK}"/><circle cx="54" cy="68" r="3.5" fill="${DARK}"/><circle cx="70" cy="68" r="3.5" fill="${DARK}"/>`,
  flag: (c = COLORS.red) =>
    `<rect x="20" y="10" width="7" height="82" rx="3" fill="${WOOD}" ${O}/>` +
    `<path d="M27 14 C44 8 56 22 84 14 L84 50 C56 58 44 44 27 50Z" fill="${c}" ${O}/>` +
    `<circle cx="23.5" cy="10" r="5" fill="${COLORS.yellow}" ${THIN}/>`,
  key: (c = COLORS.yellow) =>
    `<circle cx="28" cy="50" r="18" fill="${c}" ${O}/><circle cx="28" cy="50" r="7" fill="${WHITE}" ${THIN}/>` +
    `<path d="M44 45 L90 45 L90 55 L84 55 L84 66 L76 66 L76 55 L68 55 L68 62 L60 62 L60 55 L44 55Z" fill="${c}" ${O}/>`,
  crown: (c = COLORS.yellow) =>
    `<path d="M14 76 L10 30 L32 50 L50 20 L68 50 L90 30 L86 76Z" fill="${c}" ${O}/>` +
    `<rect x="14" y="74" width="72" height="12" rx="3" fill="${c}" ${O}/>` +
    `<circle cx="50" cy="60" r="6" fill="${COLORS.red}" ${THIN}/><circle cx="30" cy="64" r="4.5" fill="${COLORS.blue}" ${THIN}/><circle cx="70" cy="64" r="4.5" fill="${COLORS.blue}" ${THIN}/>`,
  shell: (c = COLORS.pink) =>
    `<path d="M50 86 L12 48 C12 26 30 12 50 12 C70 12 88 26 88 48Z" fill="${c}" ${O}/>` +
    `<path d="M50 86 L28 20 M50 86 L50 13 M50 86 L72 20 M50 86 L16 38 M50 86 L84 38" fill="none" ${THIN}/>` +
    `<path d="M40 78 L50 92 L60 78Z" fill="${c}" ${O}/>`,

  hammer: (c = COLORS.gray) =>
    `<rect x="44" y="30" width="12" height="62" rx="5" fill="${WOOD}" ${O}/>` +
    `<path d="M20 14 L74 14 L74 36 L20 36 C14 36 12 30 12 25 C12 20 14 14 20 14Z" fill="${c}" ${O}/>` +
    `<path d="M74 18 L90 12 L90 38 L74 32Z" fill="${c}" ${O}/>`,
  nail: (c = COLORS.gray) =>
    `<rect x="26" y="10" width="48" height="12" rx="5" fill="${c}" ${O}/>` +
    `<path d="M43 22 L57 22 L56 76 L50 92 L44 76Z" fill="${c}" ${O}/>`,
  ball: (c = WHITE) =>
    `<circle cx="50" cy="50" r="38" fill="${c}" ${O}/>` +
    `<polygon points="50,36 63,45 58,60 42,60 37,45" fill="${DARK}"/>` +
    `<path d="M50 36 L50 13 M63 45 L84 38 M58 60 L72 80 M42 60 L28 80 M37 45 L16 38" ${THIN}/>`,
  goal: (c = WHITE) =>
    `<path d="M22 30 L78 30 L70 44 L30 44Z" fill="#dfe7ee" ${THIN}/>` +
    `<path d="M30 44 L30 86 M40 32 L40 86 M50 32 L50 86 M60 32 L60 86 M70 44 L70 86 M26 56 L74 56 M24 70 L76 70" stroke="#9aa9b6" stroke-width="2"/>` +
    `<path d="M14 88 L14 24 L86 24 L86 88" fill="none" stroke="${OUTLINE}" stroke-width="11" stroke-linejoin="round"/>` +
    `<path d="M14 88 L14 24 L86 24 L86 88" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`,
  nest: (c = WOOD) =>
    `<ellipse cx="36" cy="54" rx="11" ry="14" fill="${WHITE}" ${O}/><ellipse cx="54" cy="50" rx="11" ry="14" fill="#cfe8ff" ${O}/><ellipse cx="68" cy="56" rx="10" ry="13" fill="${WHITE}" ${O}/>` +
    `<path d="M10 58 C14 86 86 86 90 58Z" fill="${c}" ${O}/>` +
    `<path d="M16 66 C36 72 64 72 84 66 M22 76 C40 80 60 80 78 76" fill="none" ${THIN}/>`,
  kennel: (c = COLORS.red) =>
    `<rect x="18" y="46" width="64" height="44" fill="${WOOD}" ${O}/>` +
    `<path d="M10 50 L50 14 L90 50 L82 54 L50 26 L18 54Z" fill="${c}" ${O}/>` +
    `<path d="M38 90 L38 68 C38 58 62 58 62 68 L62 90Z" fill="${DARK}"/>`,
  bone: (c = "#f4ecd8") =>
    `<path d="M28 34 C20 22 6 30 12 40 C4 44 8 58 20 54 L72 70 C76 80 92 78 88 66 C98 62 94 48 82 50 C78 40 64 40 66 50 L32 38Z" fill="${c}" ${O}/>`,
  bowl: (c = "#bfe6ff") =>
    `<path d="M22 30 C8 44 8 74 26 86 L74 86 C92 74 92 44 78 30Z" fill="${c}" ${O}/>` +
    `<path d="M15 52 C30 46 70 46 85 52" fill="none" stroke="#3a86ff" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M44 84 C40 72 46 64 42 56 M54 84 C58 74 52 68 56 60" fill="none" stroke="${LEAF}" stroke-width="4" stroke-linecap="round"/>` +
    `<ellipse cx="50" cy="30" rx="30" ry="6" fill="#e8f6ff" ${THIN}/>`,
  lock: (c = COLORS.yellow) =>
    `<path d="M32 46 L32 32 C32 12 68 12 68 32 L68 46" fill="none" stroke="${OUTLINE}" stroke-width="13" stroke-linecap="round"/>` +
    `<path d="M32 46 L32 32 C32 12 68 12 68 32 L68 46" fill="none" stroke="#b8b8c8" stroke-width="6" stroke-linecap="round"/>` +
    `<rect x="18" y="44" width="64" height="46" rx="8" fill="${c}" ${O}/>` +
    `<circle cx="50" cy="62" r="6" fill="${DARK}"/><path d="M47 64 L45 78 L55 78 L53 64Z" fill="${DARK}"/>`,
  // --- "Neyden yapılır" ilişkileri (yalnız bu sorularda; ICON_NAMES'e girmez) ---
  tree: (c = LEAF) =>
    `<path d="M43 60 L41 92 L59 92 L57 60Z" fill="${WOOD}" ${O}/>` +
    `<path d="M50 8 C64 8 72 18 72 26 C84 28 90 40 86 50 C92 60 84 72 72 70 C66 78 54 78 50 72 C46 78 32 78 28 70 C16 72 8 60 14 50 C10 40 16 28 28 26 C28 18 36 8 50 8Z" fill="${c}" ${O}/>` +
    `<path d="M40 34 C44 30 50 30 54 34 M58 50 C62 46 68 46 70 50 M30 52 C34 48 40 48 42 52" fill="none" stroke="#1f7a3a" stroke-width="3" stroke-linecap="round"/>`,
  pencil: (c = COLORS.yellow) =>
    `<g transform="rotate(-40 50 50)">` +
    `<rect x="24" y="40" width="52" height="20" fill="${c}" ${O}/>` +
    `<path d="M24 46 L76 46 M24 54 L76 54" stroke="#e0a800" stroke-width="2.5"/>` +
    `<rect x="10" y="40" width="14" height="20" rx="4" fill="${COLORS.pink}" ${O}/>` +
    `<path d="M76 40 L94 50 L76 60Z" fill="#f2c48d" ${O}/>` +
    `<path d="M88 46.7 L94 50 L88 53.3Z" fill="${DARK}"/></g>`,
  wheat: (c = "#e8b64a") =>
    [[50, 0], [34, -14], [66, 14]].map(([x, r]) =>
      `<g transform="rotate(${r} ${x} 92)"><path d="M${x} 92 L${x} 38" stroke="${OUTLINE}" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M${x} 92 L${x} 38" stroke="#c9963a" stroke-width="3" stroke-linecap="round"/>` +
      [14, 24, 34, 44].map((y) =>
        `<ellipse cx="${x - 6}" cy="${y + 4}" rx="5" ry="8" transform="rotate(-25 ${x - 6} ${y + 4})" fill="${c}" ${THIN}/>` +
        `<ellipse cx="${x + 6}" cy="${y + 4}" rx="5" ry="8" transform="rotate(25 ${x + 6} ${y + 4})" fill="${c}" ${THIN}/>`).join("") +
      `<ellipse cx="${x}" cy="10" rx="5" ry="8" fill="${c}" ${THIN}/></g>`).join(""),
  bread: (c = "#d9963f") =>
    `<path d="M10 72 C8 48 22 30 50 30 C78 30 92 48 90 72 C90 80 84 84 76 84 L24 84 C16 84 10 80 10 72Z" fill="${c}" ${O}/>` +
    `<path d="M30 44 L38 64 M46 40 L54 62 M62 42 L70 62" stroke="#f6d28e" stroke-width="5" stroke-linecap="round"/>`,
  sheep: (c = WHITE) =>
    `<rect x="30" y="64" width="8" height="24" rx="3" fill="${DARK}"/><rect x="58" y="64" width="8" height="24" rx="3" fill="${DARK}"/>` +
    `<path d="M20 52 C12 50 10 36 22 34 C22 22 36 20 42 26 C46 18 60 18 64 26 C72 22 82 30 78 40 C86 46 80 62 70 60 C66 70 52 70 48 64 C42 72 26 70 26 62 C18 62 14 56 20 52Z" fill="${c}" ${O}/>` +
    `<path d="M74 34 C74 24 90 24 92 36 C94 46 88 54 82 54 C76 54 72 46 74 34Z" fill="#4a3a2c" ${O}/>` +
    `<circle cx="86" cy="38" r="3" fill="${WHITE}"/>` +
    `<path d="M76 30 C70 26 66 30 68 34" fill="${c}" ${THIN}/>`,
  sweater: (c = COLORS.red) =>
    `<path d="M36 12 C40 20 60 20 64 12 L82 18 C90 22 94 32 95 44 L97 84 L81 86 L77 44 L77 90 L23 90 L23 44 L19 86 L3 84 L5 44 C6 32 10 22 18 18Z" fill="${c}" ${O}/>` +
    `<path d="M23 82 L77 82 M4 76 L20 78 M96 76 L80 78 M30 82 L30 90 M40 82 L40 90 M50 82 L50 90 M60 82 L60 90 M70 82 L70 90" fill="none" ${THIN}/>` +
    `<path d="M36 12 C40 20 60 20 64 12" fill="none" ${O}/>` +
    `<path d="M32 46 L41 37 L50 46 L59 37 L68 46" fill="none" stroke="${WHITE}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M32 58 L41 49 L50 58 L59 49 L68 58" fill="none" stroke="${WHITE}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  cow: (c = WHITE) =>
    `<rect x="18" y="66" width="10" height="22" rx="3" fill="${c}" ${O}/><rect x="54" y="66" width="10" height="22" rx="3" fill="${c}" ${O}/>` +
    `<path d="M16 50 C8 52 6 62 8 70" fill="none" ${O}/>` +
    `<rect x="12" y="38" width="60" height="34" rx="12" fill="${c}" ${O}/>` +
    `<path d="M22 40 C30 40 34 50 28 56 C22 60 16 54 16 48Z M46 54 C54 50 62 56 58 64 C54 70 44 66 46 54Z" fill="${DARK}"/>` +
    `<path d="M64 28 L58 18 L66 22 M84 28 L90 18 L82 22" fill="none" ${O}/>` +
    `<rect x="62" y="24" width="28" height="30" rx="10" fill="${c}" ${O}/>` +
    `<rect x="64" y="44" width="28" height="16" rx="8" fill="#ffb3c1" ${O}/>` +
    `<circle cx="72" cy="36" r="3" fill="${DARK}"/><circle cx="84" cy="36" r="3" fill="${DARK}"/>` +
    `<circle cx="73" cy="52" r="2" fill="${DARK}"/><circle cx="83" cy="52" r="2" fill="${DARK}"/>`,
  milk: (c = WHITE) =>
    `<path d="M38 10 L62 10 L62 26 C62 30 74 36 74 48 L74 86 C74 90 70 92 66 92 L34 92 C30 92 26 90 26 86 L26 48 C26 36 38 30 38 26Z" fill="${c}" ${O}/>` +
    `<rect x="36" y="6" width="28" height="10" rx="3" fill="${COLORS.blue}" ${O}/>` +
    `<rect x="26" y="54" width="48" height="22" fill="#cfe3ff" ${THIN}/>` +
    `<path d="M40 66 C44 60 48 60 50 64 C52 60 56 60 60 66" fill="none" stroke="${COLORS.blue}" stroke-width="3.5" stroke-linecap="round"/>`,
  chicken: (c = WHITE) =>
    `<path d="M40 80 L38 92 M54 80 L56 92 M32 92 L44 92 M50 92 L62 92" stroke="#f0a020" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M14 30 L22 50 C18 70 34 84 52 82 C72 80 82 66 78 50 L74 36 C70 30 62 32 60 40 C58 50 48 54 38 50 C30 46 26 34 14 30Z" fill="${c}" ${O}/>` +
    `<path d="M62 24 C62 14 76 10 80 20 L80 34 C80 40 74 44 68 42 C62 40 62 32 62 24Z" fill="${c}" ${O}/>` +
    `<path d="M64 16 C62 8 68 4 70 10 C72 2 78 4 76 12 C80 8 84 12 80 18Z" fill="${COLORS.red}" ${THIN}/>` +
    `<path d="M80 24 L92 28 L80 32Z" fill="#f0a020" ${THIN}/>` +
    `<path d="M74 34 C78 38 76 44 72 42" fill="${COLORS.red}" ${THIN}/>` +
    `<circle cx="72" cy="22" r="3" fill="${DARK}"/>` +
    `<path d="M36 60 C44 70 58 68 62 58" fill="none" ${THIN}/>`,
  egg: (c = "#fbeed6") =>
    `<path d="M50 10 C70 10 82 42 82 60 C82 80 68 92 50 92 C32 92 18 80 18 60 C18 42 30 10 50 10Z" fill="${c}" ${O}/>` +
    `<path d="M36 34 C38 28 42 24 46 22" fill="none" stroke="${WHITE}" stroke-width="5" stroke-linecap="round"/>`,
  bee: (c = COLORS.yellow) =>
    `<ellipse cx="40" cy="28" rx="14" ry="20" transform="rotate(-20 40 28)" fill="#dff2ff" ${O}/>` +
    `<ellipse cx="58" cy="26" rx="12" ry="18" transform="rotate(18 58 26)" fill="#dff2ff" ${O}/>` +
    `<path d="M14 56 L6 58 L14 62Z" fill="${DARK}"/>` +
    `<ellipse cx="46" cy="58" rx="34" ry="22" fill="${c}" ${O}/>` +
    `<path d="M34 37 C28 48 28 68 34 79 M50 36 C44 48 44 68 50 80 M64 40 C60 50 60 66 64 76" fill="none" stroke="${DARK}" stroke-width="7"/>` +
    `<circle cx="82" cy="54" r="12" fill="${DARK}"/>` +
    `<circle cx="86" cy="50" r="3" fill="${WHITE}"/>` +
    `<path d="M84 42 C86 34 90 30 94 30 M78 42 C78 34 80 28 84 26" fill="none" ${THIN}/>`,
  honey: (c = "#f0a020") =>
    `<path d="M24 32 L76 32 C84 44 86 60 82 76 C80 86 72 92 64 92 L36 92 C28 92 20 86 18 76 C14 60 16 44 24 32Z" fill="${c}" ${O}/>` +
    `<rect x="20" y="18" width="60" height="16" rx="4" fill="${WOOD}" ${O}/>` +
    `<path d="M22 34 L78 34 L76 42 C72 42 72 52 68 52 C64 52 64 42 60 42 L40 42 C36 42 36 48 32 48 C28 48 28 42 24 42Z" fill="#ffd36b" ${THIN}/>` +
    `<rect x="34" y="56" width="32" height="20" rx="4" fill="#fff3c4" ${THIN}/>` +
    `<path d="M44 66 L50 60 L56 66 L50 72Z" fill="${c}" ${THIN}/>`,
};

export const ICON_GROUPS = {
  fruit: ["apple", "pear", "banana", "cherry", "grapes", "strawberry"],
  animals: ["fish", "cat", "dog", "bird", "turtle", "crab"],
  pirate: ["anchor", "ship", "flag", "key", "crown", "shell"],
  things: ["hammer", "nail", "ball", "goal", "nest", "kennel"],
  extra: ["bone", "bowl", "lock"],
};

export const ICON_NAMES = Object.values(ICON_GROUPS).flat();

export const ICON_TR = {
  apple: "elma", pear: "armut", banana: "muz", cherry: "kiraz", grapes: "üzüm", strawberry: "çilek",
  fish: "balık", cat: "kedi", dog: "köpek", bird: "kuş", turtle: "kaplumbağa", crab: "yengeç",
  anchor: "çapa", ship: "gemi", flag: "bayrak", key: "anahtar", crown: "taç", shell: "deniz kabuğu",
  hammer: "çekiç", nail: "çivi", ball: "top", goal: "kale", nest: "yuva", kennel: "kulübe",
  bone: "kemik", bowl: "akvaryum", lock: "kilit",
  tree: "ağaç", pencil: "kalem", wheat: "buğday", bread: "ekmek", sheep: "koyun", sweater: "kazak",
  cow: "inek", milk: "süt", chicken: "tavuk", egg: "yumurta", bee: "arı", honey: "bal",
};

// "Neyden yapılır" nesneleri: yalnız bu sorularda kullanılır, ICON_NAMES'e (dolayısıyla eski
// soruların tohumlarına) girmez.
export const MADE_ICONS = ["tree", "pencil", "wheat", "bread", "sheep", "sweater", "cow", "milk", "chicken", "egg", "bee", "honey"];

// Aynada (sağ-sol) görüntüsü belirgin şekilde farklı olanlar.
export const ASYMMETRIC_ICONS = ["fish", "bird", "ship", "hammer", "key", "flag", "cat", "dog", "turtle"];

function toSilhouette(svg) {
  // Çizgiler kalınlaşınca parçalar arasındaki ince boşluklar kapanır.
  return svg
    .replace(/(fill|stroke)="(?!none)[^"]*"/g, `$1="${SILHOUETTE}"`)
    .replace(/stroke-width="(2\.5|3\.5)"/g, 'stroke-width="5"');
}

/** Nesne çizimi. color: ana gövde rengi (renk adı ya da #hex). */
export function icon(name, { size = 80, color, flip = false, rotate = 0, silhouette = false } = {}) {
  const draw = DRAW[name];
  if (!draw) throw new Error(`Bilinmeyen nesne: ${name}`);
  let inner = draw(color ? COLORS[color] || color : undefined);
  if (silhouette) inner = toSilhouette(inner);
  const t = [];
  if (rotate) t.push(`rotate(${rotate} 50 50)`);
  if (flip) t.push("translate(100 0) scale(-1 1)");
  const body = t.length ? `<g transform="${t.join(" ")}">${inner}</g>` : inner;
  return `<svg ${NS} viewBox="0 0 100 100" width="${size}" height="${size}">${body}</svg>`;
}
