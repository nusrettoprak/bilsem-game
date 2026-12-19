// Ada ekranı: 4 hazine noktası (4 test).
import { isLevelUnlocked, isTestUnlocked, TESTS_PER_LEVEL } from "../state.js";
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
    const img = done ? "chest-open" : "chest-closed";
    return `<button class="chest-spot ${cls}" type="button" data-t="${t}" aria-label="Hazine ${t + 1}"><img src="assets/art/${img}.webp" alt="" draggable="false"><span class="num">${t + 1}</span></button>`;
  }).join("");

  const el = document.createElement("section");
  el.className = "screen island-screen";
  el.style.backgroundImage = `url("assets/art/scene-${levelIndex + 1}.webp")`;
  el.innerHTML = `
    <div class="island-top">
      <button class="icon-btn back" type="button" aria-label="Haritaya dön">🗺️</button>
      <h2 class="island-title">${level.name}</h2>
      <span style="width:72px"></span>
    </div>
    <div class="chest-row">${spots}</div>
    <img class="island-pirate" src="assets/art/pirate-wave.webp" alt="" draggable="false">`;
  root.appendChild(el);
  const mascot = mountMascot(el, { className: "island-parrot", speak: audio.speak });

  const allDone = passed.length >= TESTS_PER_LEVEL;
  mascot.say(allDone ? `${level.name}. Bütün hazineleri buldun! İstersen tekrar oynayabilirsin.` : `${level.name}. Hangi hazineyi arayalım?`);

  el.querySelector(".chest-row").addEventListener("click", (e) => {
    const b = e.target.closest(".chest-spot");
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
