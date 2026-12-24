// Açılış ekranı: "Başla" dokunuşu iPad'de sesi açar.
import { currentShip, shipSrc } from "../ships.js";
import { mountMascot } from "../mascot.js";

export function render(root, _params, ctx) {
  const el = document.createElement("section");
  el.className = "screen start beach";
  el.innerHTML = `
    <h1>Bilgi Korsanı</h1>
    <div class="ship-wrap"><img class="start-ship" src="${shipSrc(currentShip(ctx.getState()).id)}" alt="" draggable="false"></div>
    <button class="btn" type="button">Başla ⚓</button>
    <img class="start-pirate" src="assets/art/pirate-happy.webp" alt="" draggable="false">
  `;
  root.appendChild(el);
  const mascot = mountMascot(el, { className: "start-parrot" });

  el.querySelector(".btn").addEventListener("click", () => {
    ctx.audio.initAudio();
    ctx.audio.setAudioSettings(ctx.getState().settings);
    ctx.audio.playSfx("tap");
    ctx.audio.speak("Ahoy küçük korsan! Hazineleri bulmaya hazır mısın?");
    ctx.navigate("map");
  });

  return () => mascot.destroy();
}
