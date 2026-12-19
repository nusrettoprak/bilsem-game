// Ada tamamlandı kutlaması (≤ 5 sn, dokununca atlanır): konfeti, mücevherli "Hazine Sandığı" afişi,
// uçan papağan. Bitince onDone() çağrılır. Döndürülen işlev her şeyi durdurur (onDone çağırmadan).
import { mountMascot } from "../mascot.js";
import { createSequence, confetti, prefersReducedMotion, createTapGate } from "../effects.js";

const GEMS = 5;
const TOTAL_MS = 5000;

export function celebrate(root, { islandName, audio, onDone }) {
  const el = document.createElement("div");
  el.className = "celebrate";
  const gems = Array.from({ length: GEMS }, (_, i) => `<img class="gem" style="--i:${i}" src="assets/art/gem.webp" alt="">`).join("");
  el.innerHTML = `
    <canvas class="confetti"></canvas>
    <div class="banner">
      <div class="gems">${gems}</div>
      <div class="banner-title">Hazine Sandığı</div>
      <div class="banner-name"></div>
    </div>`;
  el.querySelector(".banner-name").textContent = islandName;
  root.appendChild(el);

  const reduced = prefersReducedMotion();
  const mascot = mountMascot(el, { pose: "fly", className: "celebrate-parrot", speak: audio.speak });
  let stopConfetti = () => {};

  const seq = createSequence(
    [
      {
        at: 0,
        run: () => {
          el.classList.add("on");
          audio.playSfx("treasure");
          if (!reduced) stopConfetti = confetti(el.querySelector(".confetti"));
        },
      },
      {
        at: 500,
        run: () => {
          audio.playSfx("whoosh");
          mascot.say(`Harika! ${islandName} tamamlandı! Yeni adaya yelken açıyoruz!`);
        },
      },
      { at: TOTAL_MS, run: () => {} },
    ],
    { end: () => { stopConfetti(); onDone(); } },
  );

  // Parmak kalkınca (click) atla; ilk 600 ms önceki ekrandan kalan dokunuşlar yok sayılır.
  // click bu katmanda tüketilir, alttaki haritaya geçmez.
  const gate = createTapGate({ armMs: 600 });
  const onTap = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (gate.allow()) seq.skip();
  };
  el.addEventListener("click", onTap);
  seq.start();

  return () => {
    seq.cancel();
    stopConfetti();
    mascot.destroy();
    el.removeEventListener("click", onTap);
    el.remove();
  };
}
