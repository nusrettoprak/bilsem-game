// Deneme sınavı: 30 karışık soru, soru başına süre, geri bildirim yok.
import { buildExam, EXAM_LENGTH } from "../engine/exam-builder.js";
import { createSession } from "../engine/session.js";
import { recordExamResult } from "../state.js";
import { renderVisual } from "./question.js";

export const EXAM_SECONDS = 45;
const NEXT_MS = 250; // seçim görünsün diye kısa bekleme, sonra sonraki soru
const INPUT_LOCK_MS = 400; // yeni soru çizilince çift dokunuşun ikinci yarısı yeni soruyu cevaplamasın

export function render(root, params, ctx) {
  const seconds = params.seconds > 0 ? params.seconds : EXAM_SECONDS;
  const { audio } = ctx;
  const questions = buildExam(ctx.levels, ctx.getState().unlockedLevel);
  const session = createSession(questions);
  const blanks = [];
  const startedAt = Date.now();
  let qTimer = null, memoryTimer = null, nextTimer = null, lockTimer = null;
  let inMemory = false, finished = false;

  const el = document.createElement("section");
  el.className = "screen question-screen exam-screen";
  el.innerHTML = `
    <div class="q-top">
      <button class="icon-btn home" type="button" aria-label="Sınavdan çık">✖</button>
      <div class="exam-count"><b class="n">1</b> / ${questions.length}</div>
      <button class="icon-btn replay" type="button" aria-label="Tekrar dinle">🔊</button>
    </div>
    <div class="time-bar"><span></span></div>
    <p class="prompt"></p>
    <div class="stem"></div>
    <div class="memory-bar" hidden><span></span></div>
    <div class="options"></div>`;
  root.appendChild(el);

  const $n = el.querySelector(".exam-count .n");
  const $time = el.querySelector(".time-bar");
  const $prompt = el.querySelector(".prompt");
  const $stem = el.querySelector(".stem");
  const $options = el.querySelector(".options");
  const $mem = el.querySelector(".memory-bar");

  const clearTimers = () => {
    for (const t of [qTimer, memoryTimer, nextTimer, lockTimer]) if (t) clearTimeout(t);
    qTimer = memoryTimer = nextTimer = lockTimer = null;
  };

  function restartBar(bar, ms, name) {
    const fill = bar.firstElementChild;
    fill.style.animation = "none";
    void fill.offsetWidth; // animasyonu baştan başlat
    fill.style.animation = `${name} ${ms}ms linear forwards`;
  }

  function speakPrompt(q) {
    if (q.audio) audio.playFile(q.audio);
    else audio.speak(q.prompt);
  }

  function show() {
    const q = session.current();
    $n.textContent = session.index() + 1;
    $prompt.classList.toggle("big", !ctx.getState().settings.sound || !audio.hasTurkishVoice());
    if (q.memory) showMemory(q);
    else showQuestion(q);
  }

  function showMemory(q) {
    inMemory = true;
    $time.hidden = true;
    $prompt.textContent = q.memory.prompt;
    $stem.style.display = "";
    $stem.innerHTML = renderVisual(q.memory.stimulus, "stem-text");
    $options.innerHTML = "";
    $mem.hidden = false;
    restartBar($mem, q.memory.ms, "memory-countdown");
    audio.speak(q.memory.prompt);
    memoryTimer = setTimeout(() => {
      memoryTimer = null;
      inMemory = false;
      $mem.hidden = true;
      audio.stopSpeaking();
      showQuestion(q);
    }, q.memory.ms);
  }

  function showQuestion(q) {
    $prompt.textContent = q.prompt;
    const hasStem = !!q.stem;
    $stem.style.display = hasStem ? "" : "none";
    $stem.innerHTML = hasStem ? renderVisual(q.stem, "stem-text") : "";
    $options.classList.toggle("only", !hasStem);
    $options.classList.toggle("wide", q.optionShape === "wide");
    $options.classList.add("locked");
    if (lockTimer) clearTimeout(lockTimer);
    lockTimer = setTimeout(() => {
      lockTimer = null;
      if (!session.isDone() && !finished) $options.classList.remove("locked");
    }, INPUT_LOCK_MS);
    $options.innerHTML = q.options
      .map((o, k) => `<button class="option" type="button" data-i="${k}">${renderVisual(o, "opt-text")}</button>`)
      .join("");
    $time.hidden = false;
    restartBar($time, seconds * 1000, "memory-countdown");
    qTimer = setTimeout(() => {
      qTimer = null;
      answer(-1);
    }, seconds * 1000);
    speakPrompt(q);
  }

  function answer(i) {
    if (inMemory || finished) return;
    const r = session.answer(i);
    if (!r) return;
    if (qTimer) clearTimeout(qTimer);
    qTimer = null;
    blanks[session.index()] = i < 0;
    $options.classList.add("locked");
    if (i >= 0) $options.querySelector(`[data-i="${i}"]`)?.classList.add("picked");
    $time.firstElementChild.style.animationPlayState = "paused";
    nextTimer = setTimeout(() => {
      nextTimer = null;
      if (session.next()) show();
      else finish();
    }, NEXT_MS);
  }

  function finish() {
    if (finished) return;
    finished = true;
    const results = session.results().map((r, k) => ({ ...r, blank: !!blanks[k] }));
    const rec = recordExamResult(ctx.getState(), { results, durationMs: Date.now() - startedAt, date: new Date().toISOString() });
    ctx.setState(rec.state);
    ctx.navigate("exam-result", { correct: rec.correctCount, total: results.length, goldEarned: rec.goldEarned });
  }

  $options.addEventListener("click", (e) => {
    const btn = e.target.closest(".option");
    if (btn && !$options.classList.contains("locked")) answer(Number(btn.dataset.i));
  });
  el.querySelector(".replay").addEventListener("click", () => {
    const q = session.current();
    if (!inMemory && q) speakPrompt(q);
  });
  el.querySelector(".home").addEventListener("click", () => {
    if (!window.confirm("Sınavdan çıkılsın mı? Bu sınav kaydedilmez.")) return;
    clearTimers();
    ctx.navigate("map");
  });

  if (questions.length !== EXAM_LENGTH) console.warn("Sınav uzunluğu beklenenden farklı");
  show();

  return () => {
    clearTimers();
    audio.stopSpeaking();
  };
}
