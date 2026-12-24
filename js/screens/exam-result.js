// Deneme sınavı sonucu: puan ve altın; puandan bağımsız kutlama.
import { EXAM_GOLD_MIN } from "../state.js";

const ART = (n) => `assets/art/${n}.webp`;

export function render(root, params, ctx) {
  const { correct, total, goldEarned } = params;
  if (!Number.isInteger(correct) || !Number.isInteger(total)) {
    ctx.navigate("map");
    return;
  }
  const { audio } = ctx;
  const el = document.createElement("section");
  el.className = "screen result exam-result sea passed";
  el.innerHTML = `
    <div class="hud"><span></span><div class="gold"><img class="coin-icon" src="${ART("coin")}" alt=""><span class="gold-n">${ctx.getState().gold}</span></div></div>
    <h2>Sınav bitti!</h2>
    <div class="stage"><div class="glow on"></div><img class="chest-img open" src="${ART("chest-open")}" alt=""></div>
    <div class="score">${total} sorudan ${correct} doğru</div>
    <div class="earned"><img class="coin-icon" src="${ART("coin")}" alt="" width="44" height="44">+${goldEarned}</div>
    ${goldEarned > 0 ? "" : `<div class="gold-rule">Altın için en az ${EXAM_GOLD_MIN} doğru gerekiyor. Bir dahaki sefere!</div>`}
    <div class="buttons"><button class="btn green" data-go="map" type="button">Haritaya dön 🗺️</button></div>`;
  root.appendChild(el);
  audio.playSfx("treasure");
  audio.speak(
    `Aferin, sınavı bitirdin! ${total} sorudan ${correct} doğru yaptın.` +
      (goldEarned > 0 ? "" : ` Altın kazanmak için en az ${EXAM_GOLD_MIN} doğru gerekiyor.`),
  );
  el.querySelector("[data-go]").addEventListener("click", () => {
    audio.playSfx("tap");
    ctx.navigate("map");
  });
  return () => audio.stopSpeaking();
}
