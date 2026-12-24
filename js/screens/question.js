// Soru ekranı: 10 soruluk testi oynatır.
import { buildTest } from "../engine/test-builder.js";
import { createSession } from "../engine/session.js";
import { mountMascot } from "../mascot.js";

const ADVANCE_MS = 1500;

export function renderVisual(v, cls) {
  if (!v) return "";
  if (v.svg) return v.svg;
  if (v.img) return `<img src="${v.img}" alt="" draggable="false">`;
  if (v.text !== undefined) return `<span class="${cls}">${String(v.text)}</span>`;
  return "";
}

export function render(root, params, ctx) {
  const { levelIndex = 0, testIndex = 0 } = params;
  const level = ctx.levels[levelIndex];
  if (!level) {
    ctx.navigate("map");
    return;
  }
  const { audio } = ctx;
  const questions = buildTest(level, ctx.getState().questionStats, { testIndex });
  // Süreli ada (sınav provası): soru başına süre; bitince yanlış sayılır, doğru cevap gösterilir.
  const seconds = params.seconds > 0 ? params.seconds : level.secondsPerQuestion || 0;
  let qTimer = null;
  const session = createSession(questions);
  const marks = [];
  let timer = null;
  let memoryTimer = null;
  let inMemory = false;

  const el = document.createElement("section");
  el.className = "screen question-screen";
  el.innerHTML = `
    <div class="q-top">
      <button class="icon-btn home" type="button" aria-label="Haritaya dön">🗺️</button>
      <div class="progress">${questions.map(() => "<span></span>").join("")}</div>
      <button class="icon-btn replay" type="button" aria-label="Tekrar dinle">🔊</button>
    </div>
    <p class="prompt"></p>
    ${seconds ? '<div class="time-bar" hidden><span></span></div>' : ""}
    <div class="stem"></div>
    <div class="memory-bar" hidden><span></span></div>
    <div class="options"></div>
  `;
  root.appendChild(el);

  const $prompt = el.querySelector(".prompt");
  const $stem = el.querySelector(".stem");
  const $options = el.querySelector(".options");
  const $dots = [...el.querySelectorAll(".progress span")];
  const $bar = el.querySelector(".memory-bar");
  const $time = el.querySelector(".time-bar");

  function stopClock() {
    if (qTimer) clearTimeout(qTimer);
    qTimer = null;
    if ($time) $time.firstElementChild.style.animationPlayState = "paused";
  }
  // Papağan soruyu okur; doğru/yanlışta tepki verir.
  const mascot = mountMascot(el, { className: "q-parrot", speak: audio.speak });

  function speakPrompt() {
    const q = session.current();
    if (!q) return;
    if (q.audio) audio.playFile(q.audio);
    else mascot.say(q.prompt);
  }

  function showMemory(q) {
    inMemory = true;
    if ($time) $time.hidden = true;
    $prompt.textContent = q.memory.prompt;
    $stem.style.display = "";
    $stem.innerHTML = renderVisual(q.memory.stimulus, "stem-text");
    $options.innerHTML = "";
    $bar.hidden = false;
    const fill = $bar.firstElementChild;
    fill.style.animation = "none";
    void fill.offsetWidth; // animasyonu baştan başlat
    fill.style.animation = `memory-countdown ${q.memory.ms}ms linear forwards`;
    mascot.setPose("spyglass");
    mascot.say(q.memory.prompt);
    memoryTimer = setTimeout(() => {
      mascot.setPose("idle");
      memoryTimer = null;
      inMemory = false;
      $bar.hidden = true;
      audio.stopSpeaking();
      showQuestion(q);
    }, q.memory.ms);
  }

  function show() {
    const q = session.current();
    const i = session.index();
    $dots.forEach((d, k) => {
      d.className = k < i ? marks[k] : k === i ? "cur" : "";
    });
    const showBig = !ctx.getState().settings.sound || !audio.hasTurkishVoice();
    $prompt.classList.toggle("big", showBig);
    if (q.memory) showMemory(q);
    else showQuestion(q);
  }

  function showQuestion(q) {
    $prompt.textContent = q.prompt;

    const hasStem = !!q.stem;
    $stem.style.display = hasStem ? "" : "none";
    $stem.innerHTML = hasStem ? renderVisual(q.stem, "stem-text") : "";
    $options.classList.toggle("only", !hasStem);
    $options.classList.toggle("wide", q.optionShape === "wide");
    $options.classList.remove("locked");
    $options.innerHTML = q.options
      .map((o, k) => `<button class="option" type="button" data-i="${k}">${renderVisual(o, "opt-text")}</button>`)
      .join("");
    if ($time) {
      $time.hidden = false;
      const fill = $time.firstElementChild;
      fill.style.animation = "none";
      void fill.offsetWidth;
      fill.style.animation = `memory-countdown ${seconds * 1000}ms linear forwards`;
      qTimer = setTimeout(() => {
        qTimer = null;
        onAnswer(-1);
      }, seconds * 1000);
    }
    speakPrompt();
  }

  function onAnswer(i) {
    if (inMemory) return;
    const r = session.answer(i);
    if (!r) return;
    stopClock();
    const timedOut = i < 0;
    $options.classList.add("locked");
    const buttons = [...$options.querySelectorAll(".option")];
    marks[session.index()] = r.correct ? "ok" : "no";
    if (r.correct) {
      buttons[i].classList.add("correct");
      audio.playSfx("correct");
      mascot.react("happy");
      audio.speak("Harika!");
    } else {
      if (!timedOut) buttons[i].classList.add("wrong");
      buttons[r.correctIndex].classList.add("correct");
      audio.playSfx("wrong");
      mascot.react("oops");
      if (timedOut) $prompt.textContent = "Süre doldu!";
      audio.speak(timedOut ? "Süre doldu! Doğru cevap bu." : "Olsun, devam!");
    }
    timer = setTimeout(() => {
      timer = null;
      if (session.next()) {
        show();
      } else {
        ctx.navigate("result", { levelIndex, testIndex, results: session.results() });
      }
    }, ADVANCE_MS);
  }

  $options.addEventListener("click", (e) => {
    const btn = e.target.closest(".option");
    if (btn) onAnswer(Number(btn.dataset.i));
  });
  el.querySelector(".replay").addEventListener("click", () => {
    if (inMemory) return;
    audio.playSfx("tap");
    speakPrompt();
  });
  el.querySelector(".home").addEventListener("click", () => {
    if (memoryTimer) clearTimeout(memoryTimer);
    memoryTimer = null;
    stopClock();
    audio.playSfx("tap");
    ctx.navigate("island", { levelIndex });
  });

  show();

  return () => {
    if (timer) clearTimeout(timer);
    if (memoryTimer) clearTimeout(memoryTimer);
    stopClock();
    mascot.destroy();
    audio.stopSpeaking();
  };
}
