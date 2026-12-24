// Sonuç ekranı: puanı kaydeder; geçtiyse sandık açılır, altınlar sayaca uçar (≤ 3 sn, dokununca atlanır).
import { recordTestResult, allLevelsComplete } from "../state.js";
import { mountMascot } from "../mascot.js";
import { createSequence, coinArcs, prefersReducedMotion } from "../effects.js";
import { celebrate } from "./celebrate.js";

const ART = (n) => `assets/art/${n}.webp`;

/** Son durumda gösterilecek düğmeler. Ada bittiyse düğme yok: kutlama haritaya götürür. */
export function endButtons({ passed, levelCompleted }) {
  if (passed) return levelCompleted ? [] : ["island"];
  return ["retry", "map"];
}
const BUTTON_HTML = {
  island: `<button class="btn green" data-go="island" type="button">Devam et ➜</button>`,
  retry: `<button class="btn green" data-go="retry" type="button">Tekrar dene 🔄</button>`,
  map: `<button class="btn secondary" data-go="map" type="button">Haritaya dön 🗺️</button>`,
};
const END_LOCK_MS = 400; // son duruma geçince düğmeler hemen dokunulmasın (çift dokunuş)
const CELEBRATE_AFTER_MS = 400; // ada bittiyse ödülden sonra kutlamaya geçiş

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
  const goldAfter = r.state.gold;
  const goldBefore = goldAfter - r.goldEarned;

  const el = document.createElement("section");
  el.className = `screen result sea ${r.passed ? "passed" : "failed"}`;
  el.innerHTML = `
    <div class="hud"><span></span><div class="gold"><img class="coin-icon" src="${ART("coin")}" alt=""><span class="gold-n">${r.passed ? goldBefore : goldAfter}</span></div></div>
    <h2>${r.passed ? "Hazineyi buldun!" : "Az kaldı!"}</h2>
    <div class="stage">
      <div class="glow"></div>
      <img class="chest-img" src="${ART("chest-closed")}" alt="">
      <div class="coins"></div>
    </div>
    <div class="score">${total} sorudan ${r.correctCount} doğru${r.passed ? "!" : ""}</div>
    <div class="buttons" hidden></div>`;
  root.appendChild(el);

  const mascot = mountMascot(el, { className: "result-parrot" });
  const $chest = el.querySelector(".chest-img");
  const $glow = el.querySelector(".glow");
  const $coins = el.querySelector(".coins");
  const $gold = el.querySelector(".gold");
  const $goldN = el.querySelector(".gold-n");
  const $buttons = el.querySelector(".buttons");
  let shown = goldBefore;
  let spoken = false;
  let lockTimer = null;
  let celebrateTimer = null;
  let stopCelebration = () => {};

  const sentence = r.passed
    ? r.levelCompleted
      ? `${total} sorudan ${r.correctCount} doğru! Ada tamamlandı!`
      : `${total} sorudan ${r.correctCount} doğru! Hazineyi buldun!`
    : `${total} sorudan ${r.correctCount} doğru. Az kaldı! Bir daha deneyelim mi?`;

  function speakOnce() {
    if (spoken) return;
    spoken = true;
    // Sevinen ya da teselli eden pozda konuşur (bu pozlarda baş sallayarak).
    mascot.setPose(r.passed ? "happy" : "oops");
    mascot.say(sentence);
  }

  function tickGold() {
    shown = Math.min(goldAfter, shown + 1);
    $goldN.textContent = shown;
    $gold.classList.remove("pulse");
    void $gold.offsetWidth; // animasyonu yeniden başlat
    $gold.classList.add("pulse");
    audio.playSfx("clink");
  }

  function launchCoins() {
    // Konumlar bir kez okunur; sonrası yalnızca transform.
    const c = $chest.getBoundingClientRect();
    const g = $gold.getBoundingClientRect();
    const sx = c.left + c.width / 2, sy = c.top + c.height * 0.4;
    const tx = g.left + 30 - sx, ty = g.top + g.height / 2 - sy;
    const rng = Math.random;
    coinArcs(r.goldEarned, rng).forEach((a) => {
      const coin = document.createElement("img");
      coin.src = ART("coin");
      coin.className = "fly-coin";
      coin.style.left = `${sx - 28}px`;
      coin.style.top = `${sy - 28}px`;
      $coins.appendChild(coin);
      const anim = coin.animate(
        [
          { transform: "translate(0,0) scale(.4) rotateY(0deg)", opacity: 0 },
          { transform: `translate(${a.dx / 2}px,${-a.peak}px) scale(1) rotateY(${a.spin * 180}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${a.dx}px,${-a.peak / 4}px) scale(1) rotateY(${a.spin * 360}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${tx}px,${ty}px) scale(.6) rotateY(${a.spin * 540}deg)`, opacity: 1 },
        ],
        { duration: 1000, delay: a.delay, easing: "ease-in-out", fill: "forwards" },
      );
      anim.onfinish = () => {
        coin.remove();
        if (!seq.done) tickGold();
      };
    });
  }

  function showButtons() {
    const list = endButtons(r);
    if (!list.length) return;
    $buttons.innerHTML = list.map((b) => BUTTON_HTML[b]).join("");
    $buttons.hidden = false;
    $buttons.classList.add("locked");
    lockTimer = setTimeout(() => $buttons.classList.remove("locked"), END_LOCK_MS);
  }

  // Son durum: sandık açık, sayaç tam, altınlar yerinde, düğmeler görünür.
  function endState() {
    $coins.replaceChildren();
    if (r.passed) {
      $chest.src = ART("chest-open");
      $chest.className = "chest-img open";
      $glow.classList.add("on");
      shown = goldAfter;
      $goldN.textContent = goldAfter;
    }
    showButtons();
    if (r.levelCompleted) {
      // Kutlama kendi cümlesini söyler; bitince harita açılır, gemi yeni adaya gider.
      mascot.setPose("happy");
      celebrateTimer = setTimeout(() => {
        stopCelebration = celebrate(el, {
          islandName: level.name,
          final: levelIndex === ctx.levels.length - 1 && allLevelsComplete(r.state, ctx.levels),
          audio,
          onDone: () => ctx.navigate("map", { sailFrom: levelIndex }),
        });
      }, CELEBRATE_AFTER_MS);
    } else {
      speakOnce();
    }
  }

  const steps = r.passed
    ? [
        { at: 0, run: () => { $chest.classList.add("drop"); audio.playSfx("whoosh"); } },
        { at: 500, run: () => $chest.classList.add("shake") },
        {
          at: 1100,
          run: () => {
            $chest.src = ART("chest-open");
            $chest.className = "chest-img open burst";
            $glow.classList.add("on", "burst");
            audio.playSfx("treasure");
          },
        },
        { at: 1400, run: launchCoins },
        { at: 2700, run: () => { if (!r.levelCompleted) speakOnce(); } },
        { at: 3000, run: () => {} },
      ]
    : [{ at: 0, run: () => $chest.classList.add("wobble") }];

  const seq = createSequence(steps, { end: endState });

  // Animasyon sürerken bir dokunuş (parmak kalkınca, "click") sona atlar.
  // Düğmeler ancak son durumda eklenir; bu dokunuşun click'i onlara ulaşmaz.
  const onTap = (e) => {
    if (seq.done) return;
    e.preventDefault();
    e.stopPropagation();
    seq.skip();
  };
  el.addEventListener("click", onTap, true);

  seq.start();
  if (prefersReducedMotion()) seq.skip();

  $buttons.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]")?.dataset.go;
    if (!go || $buttons.classList.contains("locked")) return;
    audio.playSfx("tap");
    if (go === "island") ctx.navigate("island", { levelIndex });
    else if (go === "retry") ctx.navigate("question", { levelIndex, testIndex });
    else ctx.navigate("map");
  });

  return () => {
    seq.cancel();
    clearTimeout(lockTimer);
    clearTimeout(celebrateTimer);
    stopCelebration();
    el.removeEventListener("click", onTap, true);
    for (const a of el.getAnimations?.({ subtree: true }) || []) a.cancel();
    mascot.destroy();
    audio.stopSpeaking();
  };
}
