// Hazine haritası: adalar (seviyeler), rota, gemi ve altın sayacı.
import { isLevelUnlocked, isLevelComplete } from "../state.js";
import { shipSvg, islandSvg, chestSvg, lockSvg, coinSvg, gearSvg, compassSvg } from "../art.js";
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

function waves() {
  let s = "";
  const marks = [
    [120, 140], [560, 90], [980, 140], [1240, 90], [760, 560], [560, 800], [1000, 820], [1460, 720], [180, 470], [1440, 560], [80, 860], [1300, 260],
  ];
  for (const [x, y] of marks) {
    s += `<path d="M${x} ${y} q15 -12 30 0 t30 0 t30 0" stroke="#2c8aa3" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>`;
  }
  return s;
}

function cloudSvg() {
  return `<g opacity=".92"><ellipse cx="110" cy="92" rx="90" ry="42" fill="#eef3f5"/><ellipse cx="70" cy="72" rx="48" ry="38" fill="#f6f9fa"/><ellipse cx="140" cy="64" rx="56" ry="44" fill="#f6f9fa"/></g>`;
}

function shipPos(slots, i) {
  const p = slots[Math.max(0, Math.min(i, slots.length - 1))];
  return { x: p.x - 175, y: p.y - 150 };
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
        ? `<g transform="translate(130 -6)">${chestSvg({ open: true, size: 90 })}</g>`
        : !hasData
          ? `<g transform="translate(0 -10)">${cloudSvg()}</g><text x="110" y="70" text-anchor="middle" class="label" style="font-size:26px">Yakında</text>`
          : !unlocked
            ? `<g transform="translate(86 30)">${lockSvg({ size: 52 })}</g>`
            : "";
      return `<g class="${cls}" data-i="${i}" transform="translate(${p.x - 110} ${p.y - 95})">
        <circle class="glow" cx="110" cy="95" r="120" fill="#ffd23f" opacity="${current ? 0.5 : 0}"/>
        ${islandSvg({ size: 220 })}
        ${badge}
        <text x="110" y="200" text-anchor="middle" class="label">${name}</text>
        <rect x="-10" y="-20" width="240" height="240" fill="transparent"/>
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
        <rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="40" fill="#8fd3df" stroke="#8b5a2b" stroke-width="16"/>
        <rect x="30" y="30" width="${W - 60}" height="${H - 60}" rx="28" fill="none" stroke="#c9a46a" stroke-width="4" stroke-dasharray="14 10"/>
        ${waves()}
        <g transform="translate(1420 720)">${compassSvg({ size: 150 })}</g>
        <path d="${routePath(mapSlots)}" fill="none" stroke="#b23a3a" stroke-width="9" stroke-dasharray="4 22" stroke-linecap="round"/>
        ${islandsSvg}
        <g class="ship" style="transform: translate(${start.x}px, ${start.y}px)">
          <g class="ship-inner">${shipSvg({ size: 170 })}<image class="captain" href="assets/art/pirate-idle.webp" x="124" y="44" width="48" height="83"/></g>
        </g>
      </svg>
      <div class="hud">
        <div class="gold">${coinSvg({ size: 44 })}<span>${state.gold}</span></div>
        <button class="gear" type="button" aria-label="Ebeveyn menüsü">${gearSvg({ size: 46 })}</button>
      </div>
    </div>`;
  root.appendChild(el);

  if (from) {
    const ship = el.querySelector(".ship");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        ship.style.transform = `translate(${to.x}px, ${to.y}px)`;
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

  const detach = attachLongPress(el.querySelector(".gear"), 3000, () => openParentMenu(ctx));

  return () => {
    detach();
    audio.stopSpeaking();
  };
}
