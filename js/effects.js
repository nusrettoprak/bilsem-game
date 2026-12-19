// Görsel efektler: zamanlanmış adım dizisi (atlanabilir), altın yayları, konfeti.

/**
 * Adımları zamanında çalıştırır. end() bir kez çağrılır: son adımdan sonra ya da skip() ile.
 * cancel() her şeyi durdurur, end() çağrılmaz (ekrandan çıkarken).
 */
export function createSequence(steps, { end = () => {} } = {}) {
  const timers = [];
  let started = false;
  const seq = {
    done: false,
    start() {
      if (started) return seq;
      started = true;
      const last = Math.max(0, ...steps.map((s) => s.at));
      for (const s of steps) timers.push(setTimeout(() => { if (!seq.done) s.run(); }, s.at));
      timers.push(setTimeout(() => seq.skip(), last));
      return seq;
    },
    skip() {
      if (seq.done) return;
      seq.done = true;
      timers.forEach(clearTimeout);
      end();
    },
    cancel() {
      seq.done = true;
      timers.forEach(clearTimeout);
    },
  };
  return seq;
}

/** Sandıktan fırlayan altınların yayları (en fazla 10). */
export function coinArcs(n, rng) {
  const count = Math.max(0, Math.min(10, n));
  return Array.from({ length: count }, (_, i) => ({
    dx: Math.round(-260 + rng() * 520),
    peak: Math.round(120 + rng() * 140),
    spin: 2 + Math.floor(rng() * 3),
    delay: Math.round((i / Math.max(1, count)) * 520 + rng() * 80),
  }));
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

const CONFETTI_COLORS = ["#ff5a5f", "#ffd23f", "#3a86ff", "#3ccf4e", "#ff8c42", "#ffffff"];

/** Tam ekran konfeti (canvas). Durdurma işlevi döndürür. */
export function confetti(canvas, { pieces = 150, ms = 2500 } = {}) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = (canvas.width = Math.round(canvas.clientWidth * dpr));
  const h = (canvas.height = Math.round(canvas.clientHeight * dpr));
  const g = canvas.getContext("2d");
  const ps = Array.from({ length: pieces }, () => ({
    x: w * (0.2 + Math.random() * 0.6),
    y: h * (0.35 + Math.random() * 0.1),
    vx: (Math.random() - 0.5) * 16 * dpr,
    vy: (-10 - Math.random() * 14) * dpr,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.4,
    s: (6 + Math.random() * 8) * dpr,
    c: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
  }));
  const t0 = performance.now();
  let raf = 0;
  function frame(t) {
    const k = (t - t0) / ms;
    g.clearRect(0, 0, w, h);
    if (k >= 1) return;
    g.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    for (const p of ps) {
      p.vy += 0.45 * dpr;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.r);
      g.fillStyle = p.c;
      g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      g.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    g.clearRect(0, 0, w, h);
  };
}

/** Yeni açılan katmanda, önceki ekrandan kalan dokunuşları armMs boyunca yok sayar. */
export function createTapGate({ armMs = 600, now = () => performance.now() } = {}) {
  const t0 = now();
  return { allow: () => now() - t0 >= armMs };
}
