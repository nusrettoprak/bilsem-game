// Sonuç ekranı: puanı kaydeder, hazine verir ya da tekrar denemeye çağırır.
import { recordTestResult } from "../state.js";
import { chestSvg, coinSvg } from "../art.js";

export function render(root, params, ctx) {
  const { levelIndex, testIndex, results } = params;
  const level = ctx.levels[levelIndex];
  if (!level || !Array.isArray(results)) {
    ctx.navigate("map");
    return;
  }
  const { audio } = ctx;
  const r = recordTestResult(ctx.getState(), { levelId: level.id, levelIndex, testIndex, results });
  ctx.setState(r.state);
  const total = results.length;

  const el = document.createElement("section");
  el.className = "screen result sea";

  if (r.passed) {
    el.innerHTML = `
      <h2>Hazineyi buldun!</h2>
      <div class="chest">${chestSvg({ open: true, size: 220 })}</div>
      <div class="score">${total} sorudan ${r.correctCount} doğru!</div>
      <div class="earned">+${r.goldEarned} ${coinSvg({ size: 48 })}</div>
      <div class="buttons">
        ${r.levelCompleted
          ? `<button class="btn green" data-go="sail" type="button">Yeni adaya yelken aç! ⛵</button>`
          : `<button class="btn green" data-go="island" type="button">Devam et ➜</button>`}
      </div>`;
  } else {
    el.innerHTML = `
      <h2>Az kaldı!</h2>
      <div class="chest">${chestSvg({ open: false, size: 200 })}</div>
      <div class="score">${total} sorudan ${r.correctCount} doğru</div>
      <div class="buttons">
        <button class="btn green" data-go="retry" type="button">Tekrar dene 🔄</button>
        <button class="btn secondary" data-go="map" type="button">Haritaya dön 🗺️</button>
      </div>`;
  }
  root.appendChild(el);

  if (r.passed) {
    audio.playSfx("treasure");
    audio.speak(
      r.levelCompleted
        ? `${total} sorudan ${r.correctCount} doğru! Ada tamamlandı! Gemi yeni adaya yelken açıyor!`
        : `${total} sorudan ${r.correctCount} doğru! Hazineyi buldun!`,
    );
  } else {
    audio.speak(`${total} sorudan ${r.correctCount} doğru. Az kaldı! Bir daha deneyelim mi?`);
  }

  el.querySelector(".buttons").addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]")?.dataset.go;
    if (!go) return;
    audio.playSfx("tap");
    if (go === "sail") ctx.navigate("map", { sailFrom: levelIndex });
    else if (go === "island") ctx.navigate("island", { levelIndex });
    else if (go === "retry") ctx.navigate("question", { levelIndex, testIndex });
    else ctx.navigate("map");
  });

  return () => audio.stopSpeaking();
}
