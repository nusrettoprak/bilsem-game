// Ada ekranı: 4 hazine noktası (4 test).
import { isLevelUnlocked, isTestUnlocked, TESTS_PER_LEVEL } from "../state.js";
import { chestSvg, xMarkSvg, lockSvg } from "../art.js";
import { mountMascot } from "../mascot.js";

export function render(root, params, ctx) {
  const { levelIndex = 0 } = params;
  const level = ctx.levels[levelIndex];
  const state = ctx.getState();
  if (!level || !isLevelUnlocked(state, levelIndex)) {
    ctx.navigate("map");
    return;
  }
  const { audio } = ctx;
  const passed = state.passedTests[level.id] || [];

  const spots = Array.from({ length: TESTS_PER_LEVEL }, (_, t) => {
    const done = passed.includes(t);
    const open = isTestUnlocked(state, level.id, t);
    const cls = done ? "done" : open ? "next" : "locked";
    const art = done
      ? chestSvg({ open: true, size: 140 })
      : open
        ? xMarkSvg({ size: 120 })
        : `<div style="position:relative">${xMarkSvg({ size: 110, color: "#8a7a66" })}<div style="position:absolute;inset:0;display:grid;place-items:center">${lockSvg({ size: 54 })}</div></div>`;
    return `<button class="spot ${cls}" type="button" data-t="${t}" aria-label="Hazine ${t + 1}">${art}<span class="num">${t + 1}</span></button>`;
  }).join("");

  const el = document.createElement("section");
  el.className = "screen island-screen sea";
  el.innerHTML = `
    <div class="island-top">
      <button class="icon-btn back" type="button" aria-label="Haritaya dön">🗺️</button>
      <h2 class="island-title">${level.name}</h2>
      <span style="width:72px"></span>
    </div>
    <div class="island-board">${spots}</div>
    <div style="height:20px"></div>
    <img class="island-pirate" src="assets/art/pirate-wave.webp" alt="" draggable="false">`;
  root.appendChild(el);
  const mascot = mountMascot(el, { className: "island-parrot", speak: audio.speak });

  const allDone = passed.length >= TESTS_PER_LEVEL;
  mascot.say(allDone ? `${level.name}. Bütün hazineleri buldun! İstersen tekrar oynayabilirsin.` : `${level.name}. Hangi hazineyi arayalım?`);

  el.querySelector(".island-board").addEventListener("click", (e) => {
    const b = e.target.closest(".spot");
    if (!b) return;
    const t = Number(b.dataset.t);
    audio.playSfx("tap");
    if (isTestUnlocked(ctx.getState(), level.id, t)) {
      ctx.navigate("question", { levelIndex, testIndex: t });
    } else {
      mascot.say("Önce önceki hazineyi bulmalısın.");
    }
  });
  el.querySelector(".back").addEventListener("click", () => {
    audio.playSfx("tap");
    ctx.navigate("map");
  });

  return () => {
    mascot.destroy();
    audio.stopSpeaking();
  };
}
