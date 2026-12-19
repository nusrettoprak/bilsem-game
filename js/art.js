// Oyunun çizimleri (gemi, ada, sandık, altın...). Hepsi SVG metni döndürür.
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const INK = "#3b2a1a";

export function shipSvg({ size = 160 } = {}) {
  return `<svg ${NS} viewBox="0 0 200 200" width="${size}" height="${size}" class="ship-svg">
  <path d="M100 20 L100 150" stroke="${INK}" stroke-width="6"/>
  <path d="M104 28 Q150 60 104 100 Z" fill="#fffaf0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M96 40 Q52 75 96 120 Z" fill="#fffaf0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M100 20 L136 28 L100 38 Z" fill="#e63946" stroke="${INK}" stroke-width="3"/>
  <circle cx="113" cy="28" r="4" fill="#fff"/>
  <path d="M20 140 L180 140 Q168 182 120 184 L80 184 Q32 182 20 140 Z" fill="#8b5a2b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M28 156 L172 156" stroke="#5e3a17" stroke-width="4"/>
  <circle cx="64" cy="166" r="5" fill="#2b2b2b"/><circle cx="100" cy="168" r="5" fill="#2b2b2b"/><circle cx="136" cy="166" r="5" fill="#2b2b2b"/>
</svg>`;
}

export function islandSvg({ size = 200, palm = true } = {}) {
  return `<svg ${NS} viewBox="0 0 240 170" width="${size}" height="${size * 0.71}">
  <ellipse cx="120" cy="128" rx="112" ry="36" fill="#bfe8e0" opacity=".7"/>
  <ellipse cx="120" cy="120" rx="96" ry="30" fill="#f3d9a4" stroke="${INK}" stroke-width="4"/>
  <path d="M50 116 Q90 70 130 104 Q160 80 196 114 Z" fill="#6bbf59" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  ${palm ? `<path d="M150 104 Q146 70 156 40" stroke="#8b5a2b" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M156 40 Q130 30 116 46 M156 40 Q176 22 196 34 M156 40 Q150 16 132 14 M156 40 Q182 46 190 64 M156 40 Q134 50 128 70" stroke="#2a9d3f" stroke-width="8" fill="none" stroke-linecap="round"/>` : ""}
</svg>`;
}

export function chestSvg({ open = false, size = 120 } = {}) {
  const lid = open
    ? `<path d="M14 44 L30 10 L106 10 L90 44 Z" fill="#a0522d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
       <ellipse cx="60" cy="48" rx="40" ry="10" fill="#ffd23f" stroke="#c99700" stroke-width="3"/>
       <circle cx="44" cy="42" r="7" fill="#ffd23f" stroke="#c99700" stroke-width="2"/><circle cx="66" cy="38" r="7" fill="#ffd23f" stroke="#c99700" stroke-width="2"/><circle cx="80" cy="44" r="6" fill="#ffd23f" stroke="#c99700" stroke-width="2"/>`
    : `<path d="M14 48 Q14 18 60 18 Q106 18 106 48 Z" fill="#a0522d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  return `<svg ${NS} viewBox="0 0 120 100" width="${size}" height="${size * 0.83}">
  ${lid}
  <rect x="14" y="48" width="92" height="44" rx="4" fill="#8b4513" stroke="${INK}" stroke-width="4"/>
  <rect x="14" y="58" width="92" height="8" fill="#c99700"/>
  <rect x="52" y="54" width="16" height="18" rx="3" fill="#ffd23f" stroke="${INK}" stroke-width="3"/>
</svg>`;
}

export function coinSvg({ size = 40 } = {}) {
  return `<svg ${NS} viewBox="0 0 40 40" width="${size}" height="${size}"><circle cx="20" cy="20" r="17" fill="#ffd23f" stroke="#c99700" stroke-width="4"/><text x="20" y="27" text-anchor="middle" font-size="18" font-weight="900" fill="#c99700" font-family="system-ui">$</text></svg>`;
}

export function xMarkSvg({ size = 90, color = "#e63946" } = {}) {
  return `<svg ${NS} viewBox="0 0 100 100" width="${size}" height="${size}"><path d="M22 22 L78 78 M78 22 L22 78" stroke="${color}" stroke-width="16" stroke-linecap="round"/></svg>`;
}

export function lockSvg({ size = 48 } = {}) {
  return `<svg ${NS} viewBox="0 0 50 50" width="${size}" height="${size}"><path d="M15 22 V15 a10 10 0 0 1 20 0 V22" stroke="#555" stroke-width="5" fill="none"/><rect x="9" y="22" width="32" height="24" rx="5" fill="#777" stroke="#444" stroke-width="3"/></svg>`;
}

export function gearSvg({ size = 44 } = {}) {
  return `<svg ${NS} viewBox="0 0 24 24" width="${size}" height="${size}"><path fill="#5e3a17" d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.5 7.5 0 0 0-1.7-1L15 3h-4l-.4 2.9a7.5 7.5 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.5 7.5 0 0 0 1.7 1L11 21h4l.4-2.9a7.5 7.5 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5A3.5 3.5 0 1 1 13 8.5a3.5 3.5 0 0 1 0 7z"/></svg>`;
}

export function compassSvg({ size = 140 } = {}) {
  return `<svg ${NS} viewBox="0 0 100 100" width="${size}" height="${size}" opacity=".75">
  <circle cx="50" cy="50" r="44" fill="none" stroke="${INK}" stroke-width="2"/>
  <circle cx="50" cy="50" r="36" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/>
  <polygon points="50,8 57,50 50,92 43,50" fill="#e63946" stroke="${INK}" stroke-width="1.5"/>
  <polygon points="8,50 50,43 92,50 50,57" fill="#fffaf0" stroke="${INK}" stroke-width="1.5"/>
  <text x="50" y="6" text-anchor="middle" font-size="9" font-weight="800" fill="${INK}" font-family="system-ui">K</text>
</svg>`;
}
