// Sesli yönerge (iPad'in Türkçe sesi) ve kısa efekt sesleri.

const settings = { sound: true, rate: 0.9 };
let ctx = null;
let trVoice = null;
let voicesLoaded = false;

const synth = () => (typeof window !== "undefined" ? window.speechSynthesis : undefined);

function pickVoice() {
  const s = synth();
  if (!s) return;
  const voices = s.getVoices() || [];
  if (voices.length) voicesLoaded = true;
  const tr = voices.filter((v) => (v.lang || "").toLowerCase().replace("_", "-").startsWith("tr"));
  trVoice = tr.find((v) => /yelda/i.test(v.name)) || tr.find((v) => v.localService) || tr[0] || null;
}

export function setAudioSettings({ sound, rate } = {}) {
  if (typeof sound === "boolean") settings.sound = sound;
  if (typeof rate === "number") settings.rate = rate;
  if (!settings.sound) stopSpeaking();
}

/** Bir dokunma olayının içinde çağrılmalı (iPad ses kilidi). */
export function initAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC && !ctx) ctx = new AC();
    if (ctx && ctx.state !== "running") ctx.resume();
  } catch {
    ctx = null;
  }
  const s = synth();
  if (s) {
    pickVoice();
    s.addEventListener?.("voiceschanged", pickVoice);
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      s.speak(u);
    } catch {
      /* yoksay */
    }
  }
}

// iOS uykudan/aramadan sonra sesi "interrupted" bırakabilir: geri dönünce yeniden başlat.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    try {
      if (ctx && ctx.state !== "running") ctx.resume();
      synth()?.resume?.();
    } catch {
      /* yoksay */
    }
  });
}

export function hasTurkishVoice() {
  if (!trVoice) pickVoice();
  return !!trVoice;
}

export function stopSpeaking() {
  try {
    synth()?.cancel();
  } catch {
    /* yoksay */
  }
}

/** Metni okur. Bittiğinde (ya da okunamıyorsa hemen) çözülür. */
export function speak(text, { rate } = {}) {
  return new Promise((resolve) => {
    const s = synth();
    if (!settings.sound || !s || !text) return resolve();
    if (!trVoice) pickVoice();
    // Sesler yüklendi ama Türkçe yok: okumayı atla, metin ekranda gösterilir.
    if (voicesLoaded && !trVoice) return resolve();

    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve();
      }
    };
    const timer = setTimeout(finish, text.length * 120 + 2000);

    try {
      s.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "tr-TR";
      if (trVoice) u.voice = trVoice;
      u.rate = rate ?? settings.rate;
      u.onend = finish;
      u.onerror = finish;
      s.speak(u);
    } catch {
      finish();
    }
  });
}

/** Ses dosyası çalar (hazır kayıtlı yönergeler için). */
export function playFile(path) {
  return new Promise((resolve) => {
    if (!settings.sound) return resolve();
    try {
      stopSpeaking();
      const a = new Audio(path);
      a.onended = resolve;
      a.onerror = resolve;
      a.play().catch(resolve);
    } catch {
      resolve();
    }
  });
}

function tone(freq, start, dur, type = "sine", gain = 0.18) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = ctx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

const SFX = {
  correct: () => { tone(660, 0, 0.15, "triangle"); tone(880, 0.12, 0.25, "triangle"); },
  wrong: () => { tone(300, 0, 0.18, "sine", 0.12); tone(240, 0.15, 0.3, "sine", 0.12); },
  treasure: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, "triangle")),
  tap: () => tone(520, 0, 0.08, "square", 0.05),
  // Altın sayaca düşerken kısa metalik şıngırtı.
  clink: () => { tone(1568, 0, 0.09, "triangle", 0.1); tone(2093, 0.04, 0.12, "sine", 0.07); },
  // Papağan/mücevher uçarken yumuşak hışırtı.
  whoosh: () => { tone(220, 0, 0.25, "sawtooth", 0.03); tone(330, 0.08, 0.22, "sine", 0.05); },
};

export function playSfx(name) {
  if (!settings.sound || !ctx || !SFX[name]) return;
  try {
    if (ctx.state !== "running") ctx.resume();
    SFX[name]();
  } catch {
    /* yoksay */
  }
}
