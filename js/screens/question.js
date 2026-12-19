// Soru ekranı: 10 soruluk testi oynatır.
import { buildTest } from "../engine/test-builder.js";
import { createSession } from "../engine/session.js";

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
  const session = createSession(questions);
  const marks = [];
  let timer = null;

  const el = document.createElement("section");
  el.className = "screen question-screen";
  el.innerHTML = `
    <div class="q-top">
      <button class="icon-btn home" type="button" aria-label="Haritaya dön">🗺️</button>
      <div class="progress">${questions.map(() => "<span></span>").join("")}</div>
      <button class="icon-btn replay" type="button" aria-label="Tekrar dinle">🔊</button>
    </div>
    <p class="prompt"></p>
    <div class="stem"></div>
    <div class="options"></div>
  `;
  root.appendChild(el);

  const $prompt = el.querySelector(".prompt");
  const $stem = el.querySelector(".stem");
  const $options = el.querySelector(".options");
  const $dots = [...el.querySelectorAll(".progress span")];

  function speakPrompt() {
    const q = session.current();
    if (!q) return;
    if (q.audio) audio.playFile(q.audio);
    else audio.speak(q.prompt);
  }

  function show() {
    const q = session.current();
    const i = session.index();
    $dots.forEach((d, k) => {
      d.className = k < i ? marks[k] : k === i ? "cur" : "";
    });
    const showBig = !ctx.getState().settings.sound || !audio.hasTurkishVoice();
    $prompt.textContent = q.prompt;
    $prompt.classList.toggle("big", showBig);

    const hasStem = !!q.stem;
    $stem.style.display = hasStem ? "" : "none";
    $stem.innerHTML = hasStem ? renderVisual(q.stem, "stem-text") : "";
    $options.classList.toggle("only", !hasStem);
    $options.classList.remove("locked");
    $options.innerHTML = q.options
      .map((o, k) => `<button class="option" type="button" data-i="${k}">${renderVisual(o, "opt-text")}</button>`)
      .join("");
    speakPrompt();
  }

  function onAnswer(i) {
    const r = session.answer(i);
    if (!r) return;
    $options.classList.add("locked");
    const buttons = [...$options.querySelectorAll(".option")];
    marks[session.index()] = r.correct ? "ok" : "no";
    if (r.correct) {
      buttons[i].classList.add("correct");
      audio.playSfx("correct");
      audio.speak("Harika!");
    } else {
      buttons[i].classList.add("wrong");
      buttons[r.correctIndex].classList.add("correct");
      audio.playSfx("wrong");
      audio.speak("Olsun, devam!");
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
    audio.playSfx("tap");
    speakPrompt();
  });
  el.querySelector(".home").addEventListener("click", () => {
    audio.playSfx("tap");
    ctx.navigate("island", { levelIndex });
  });

  show();

  return () => {
    if (timer) clearTimeout(timer);
    audio.stopSpeaking();
  };
}
