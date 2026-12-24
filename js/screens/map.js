// Hazine haritası: adalar (seviyeler), rota, gemi ve altın sayacı.
import { isLevelUnlocked, isLevelComplete } from "../state.js";
import { lockSvg, coinSvg, gearSvg } from "../art.js";
import { currentShip, shipSrc } from "../ships.js";
import { attachLongPress, openParentMenu } from "./parent-menu.js";

const W = 1600;
const H = 900;

function routePath(pts) {
  // Noktalar arasında yumuşak kıvrımlar.
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const bend = i % 2 ? 60 : -60;
    d += ` Q${mx + bend} ${my - bend} ${b.x} ${b.y}`;
  }
  return d;
}

const ISLAND_W = 270;
const ISLAND_H = 223; // ada görselleri yaklaşık 1.2 : 1
const SHIP = 260;

/** Geminin bir adanın yanında duracağı yer (merkez): iki ada sırasının arasındaki açık denizde. */
function shipPos(slots, i) {
  const p = slots[Math.max(0, Math.min(i, slots.length - 1))];
  return { x: Math.min(W - 120, p.x + 95), y: 450 };
}

/** Seçili gemi: yandan görünüm, kutunun ortasında, alt kenara oturur; sola giderken aynalanır. */
function shipInner(ship, flip) {
  const size = SHIP * 0.84 * ship.scale; // en büyük gemi bile üst sıradaki ada adına değmesin
  const off = (SHIP - size) / 2;
  return `<g class="ship-face${flip ? " flip" : ""}"><image class="ship-img" href="${shipSrc(ship.id)}" x="${off.toFixed(1)}" y="${(SHIP - size - 10).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" preserveAspectRatio="xMidYMax meet"/></g>`;
}

function label(name, y) {
  const w = Math.round(name.length * 15 + 44);
  return `<g transform="translate(${ISLAND_W / 2} ${y})">
    <rect x="${-w / 2}" y="-24" width="${w}" height="44" rx="14" fill="#f6e7c1" stroke="#8b5a2b" stroke-width="4"/>
    <text x="0" y="8" text-anchor="middle" class="label">${name}</text></g>`;
}

export function render(root, params, ctx) {
  const { levels, mapSlots, slotNames, audio } = ctx;
  const state = ctx.getState();
  const shipSlot = Math.min(state.unlockedLevel, mapSlots.length - 1);

  const islandsSvg = mapSlots
    .map((p, i) => {
      const hasData = i < levels.length;
      const unlocked = hasData && isLevelUnlocked(state, i);
      const done = hasData && isLevelComplete(state, levels[i].id);
      const current = unlocked && !done;
      const cls = ["island", unlocked ? "open" : "locked", current ? "current" : "", done ? "done" : ""].join(" ");
      const name = hasData ? levels[i].name || slotNames[i] : slotNames[i];
      const badge = done
        ? `<image href="assets/art/chest-open.webp" x="${ISLAND_W - 70}" y="4" width="68" height="64"/>`
        : !hasData
          ? `<text x="${ISLAND_W / 2}" y="${ISLAND_H / 2}" text-anchor="middle" class="label soon">Yakında</text>`
          : !unlocked
            ? `<g transform="translate(${ISLAND_W / 2 - 30} ${ISLAND_H / 2 - 40})">${lockSvg({ size: 60 })}</g>`
            : "";
      return `<g class="${cls}${hasData ? "" : " soon"}" data-i="${i}" transform="translate(${p.x - ISLAND_W / 2} ${p.y - ISLAND_H / 2 - 20})">
        <ellipse class="glow" cx="${ISLAND_W / 2}" cy="${ISLAND_H * 0.62}" rx="${ISLAND_W * 0.58}" ry="${ISLAND_H * 0.45}" fill="url(#island-glow)" opacity="${current ? 1 : 0}"/>
        <image class="island-img" href="assets/art/island-${i + 1}.webp" x="0" y="0" width="${ISLAND_W}" height="${ISLAND_H}"/>
        ${badge}
        ${label(name, ISLAND_H + 4)}
        <rect x="0" y="0" width="${ISLAND_W}" height="${ISLAND_H + 30}" fill="transparent"/>
      </g>`;
    })
    .join("");

  const from = Number.isInteger(params.sailFrom) ? shipPos(mapSlots, params.sailFrom) : null;
  const to = shipPos(mapSlots, shipSlot);
  const start = from || to;

  const el = document.createElement("section");
  el.className = "screen map-screen sea";
  el.innerHTML = `
    <div class="map-frame">
      <svg class="map" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs><radialGradient id="island-glow"><stop offset="0" stop-color="#fff3a0" stop-opacity=".95"/><stop offset=".6" stop-color="#ffd23f" stop-opacity=".55"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient><clipPath id="map-clip"><rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="40"/></clipPath></defs>
        <image href="assets/art/map-sea.webp" x="8" y="8" width="${W - 16}" height="${H - 16}" preserveAspectRatio="xMidYMid slice" clip-path="url(#map-clip)"/>
        <rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="40" fill="none" stroke="#8b5a2b" stroke-width="16"/>
        <path d="${routePath(mapSlots)}" fill="none" stroke="#fff7e0" stroke-width="9" stroke-dasharray="4 22" stroke-linecap="round" opacity=".85"/>
        ${islandsSvg}
        <g class="ship" style="transform: translate(${start.x - SHIP / 2}px, ${start.y - SHIP / 2}px)">
          <g class="ship-inner">${shipInner(currentShip(state), Boolean(from) && to.x < from.x)}</g>
        </g>
      </svg>
      <div class="hud">
        <div class="gold">${coinSvg({ size: 44 })}<span>${state.gold}</span></div>
        <div class="hud-mid">
          <button class="btn yard-btn" type="button">⚓ Tersane</button>
          <button class="btn exam-btn" type="button">🧭 Deneme sınavı</button>
        </div>
        <button class="gear" type="button" aria-label="Ebeveyn menüsü">${gearSvg({ size: 46 })}</button>
      </div>
    </div>`;
  root.appendChild(el);

  if (from) {
    const ship = el.querySelector(".ship");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        ship.style.transform = `translate(${to.x - SHIP / 2}px, ${to.y - SHIP / 2}px)`;
      }),
    );
  }

  el.querySelector("svg.map").addEventListener("click", (e) => {
    const g = e.target.closest(".island");
    if (!g) return;
    const i = Number(g.dataset.i);
    if (i < levels.length && isLevelUnlocked(ctx.getState(), i)) {
      audio.playSfx("tap");
      ctx.navigate("island", { levelIndex: i });
    } else {
      audio.playSfx("tap");
      audio.speak(i < levels.length ? "Bu ada henüz kilitli. Önceki adanın hazinelerini bul!" : "Bu ada yakında açılacak.");
    }
  });

  el.querySelector(".yard-btn").addEventListener("click", () => {
    audio.playSfx("tap");
    ctx.navigate("shipyard");
  });

  el.querySelector(".exam-btn").addEventListener("click", () => {
    audio.playSfx("tap");
    ctx.navigate("exam");
  });

  const detach = attachLongPress(el.querySelector(".gear"), 3000, () => openParentMenu(ctx));

  return () => {
    detach();
    audio.stopSpeaking();
  };
}
