// Ada tamamlandı kutlaması (≤ 5 sn, dokununca atlanır): konfeti, mücevherli "Hazine Sandığı" afişi,
// uçan papağan. Bitince onDone() çağrılır. Döndürülen işlev her şeyi durdurur (onDone çağırmadan).
import { mountMascot } from "../mascot.js";
import { createSequence, confetti, prefersReducedMotion, createTapGate } from "../effects.js";

const GEMS = 5;
const TOTAL_MS = 5000;
const FINAL_MS = 7000; // son kutlama biraz daha uzun

/** Kutlama yazıları. final: son ada (bütün hazineler bulundu). */
export function celebrationText({ islandName, final }) {
  return final
    ? { title: "Bütün hazineleri buldun!", name: islandName, line: `İnanılmaz! Bütün hazineleri buldun! Sen gerçek bir Bilgi Korsanısın!` }
    : { title: "Hazine Sandığı", name: islandName, line: `Harika! ${islandName} tamamlandı! Yeni adaya yelken açıyoruz!` };
}

export function celebrate(root, { islandName, audio, onDone, final = false }) {
  const text = celebrationText({ islandName, final });
  const el = document.createElement("div");
  el.className = final ? "celebrate final" : "celebrate";
  const gems = Array.from({ length: GEMS }, (_, i) => `<img class="gem" style="--i:${i}" src="assets/art/gem.webp" alt="">`).join("");
  el.innerHTML = `
    <canvas class="confetti"></canvas>
    <div class="banner">
      <div class="gems">${gems}</div>
      <div class="banner-title"></div>
      <div class="banner-name"></div>
    </div>`;
  el.querySelector(".banner-title").textContent = text.title;
  el.querySelector(".banner-name").textContent = text.name;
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
          mascot.say(text.line);
        },
      },
      { at: final ? FINAL_MS : TOTAL_MS, run: () => {} },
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
