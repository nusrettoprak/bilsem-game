// Ada tamamlandı kutlaması (≤ 5 sn, dokununca atlanır): konfeti, mücevherli "Hazine Sandığı" afişi,
// uçan papağan. Bitince onDone() çağrılır. Döndürülen işlev her şeyi durdurur (onDone çağırmadan).
import { mountMascot } from "../mascot.js";
import { createSequence, confetti, prefersReducedMotion } from "../effects.js";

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

  const onTap = (e) => {
    e.preventDefault();
    e.stopPropagation();
    seq.skip();
  };
  el.addEventListener("pointerdown", onTap);
  seq.start();

  return () => {
    seq.cancel();
    stopConfetti();
    mascot.destroy();
    el.removeEventListener("pointerdown", onTap);
    el.remove();
  };
}
