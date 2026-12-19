// Papağan maskot: konuşurken gagasını oynatır, doğru/yanlışta tepki verir.
// Mantık createMascot'ta (sahte zamanlayıcılarla test edilir); DOM'a mountMascot bağlar.
import { speak as defaultSpeak } from "./audio.js";

export const parrotSrc = (pose) => `assets/art/parrot-${pose}.webp`;

const FRAME_MS = 140;
const REACT_MS = 1200;
const REACT_CLASS = { happy: "hop", oops: "tilt" };

/**
 * img: { src, classList } (gerçek <img> ya da test sahtesi).
 * hasTalkFrame: boolean ya da () => boolean (konuşma karesi yüklendi mi).
 */
export function createMascot({ img, speak = defaultSpeak, hasTalkFrame = true }) {
  let pose = "idle";
  let tick = null;
  let reactTimer = null;
  let token = 0;
  let dead = false;
  const talkOk = () => (typeof hasTalkFrame === "function" ? hasTalkFrame() : hasTalkFrame);

  const show = (p) => { if (!dead) img.src = parrotSrc(p); };
  function stopTalk() {
    clearInterval(tick);
    tick = null;
    img.classList.remove("talking");
  }
  function stopReact() {
    clearTimeout(reactTimer);
    reactTimer = null;
    img.classList.remove("hop");
    img.classList.remove("tilt");
  }

  show(pose);

  return {
    setPose(p) {
      pose = p;
      if (!tick && !reactTimer) show(pose);
    },
    say(text) {
      if (dead) return Promise.resolve();
      stopTalk();
      stopReact();
      show(pose);
      const my = ++token;
      if (talkOk() && pose === "idle") {
        let open = false;
        tick = setInterval(() => { open = !open; show(open ? "talk" : "idle"); }, FRAME_MS);
      } else {
        img.classList.add("talking");
      }
      const limit = new Promise((r) => setTimeout(r, (text || "").length * 120 + 2000));
      return Promise.race([Promise.resolve(speak(text)), limit]).then(() => {
        if (my !== token || dead) return;
        stopTalk();
        show(pose);
      });
    },
    react(kind) {
      if (dead) return;
      token++;
      stopTalk();
      stopReact();
      show(kind);
      img.classList.add(REACT_CLASS[kind] || "hop");
      reactTimer = setTimeout(() => {
        reactTimer = null;
        stopReact();
        show(pose);
      }, REACT_MS);
    },
    destroy() {
      stopTalk();
      clearTimeout(reactTimer);
      dead = true;
    },
  };
}

/** Kutuya papağanı ekler. size: CSS uzunluğu. */
export function mountMascot(container, { pose = "idle", className = "", speak } = {}) {
  const wrap = document.createElement("div");
  wrap.className = `mascot ${className}`.trim();
  const img = document.createElement("img");
  img.alt = "";
  img.draggable = false;
  wrap.appendChild(img);
  container.appendChild(wrap);
  // Konuşma karesini önceden yükle; yüklenemezse papağan baş sallayarak konuşur.
  const talk = new Image();
  talk.src = parrotSrc("talk");
  const m = createMascot({ img, speak, hasTalkFrame: () => talk.complete && talk.naturalWidth > 0 });
  m.setPose(pose);
  m.el = wrap;
  return m;
}
