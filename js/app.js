// Uygulama başlangıcı ve ekran yönlendirme.
import { loadState, saveState } from "./state.js";
import * as audio from "./audio.js";
import { levels, mapSlots, slotNames } from "../data/grade1/index.js";
import * as start from "./screens/start.js";
import * as question from "./screens/question.js";
import * as result from "./screens/result.js";
import * as map from "./screens/map.js";
import * as island from "./screens/island.js";
import * as exam from "./screens/exam.js";
import * as examResult from "./screens/exam-result.js";
import * as shipyard from "./screens/shipyard.js";

const screens = { start, map, island, question, result, exam, "exam-result": examResult, shipyard };
const root = document.getElementById("app");
let state = loadState();
let cleanup = null;
let navLockTimer = null;
const NAV_LOCK_MS = 350;

export function registerScreen(name, mod) {
  screens[name] = mod;
}

const ctx = {
  getState: () => state,
  setState(next) {
    state = next;
    saveState(state);
    audio.setAudioSettings(state.settings);
  },
  navigate,
  levels,
  mapSlots,
  slotNames,
  audio,
};

export function navigate(name, params = {}) {
  const screen = screens[name];
  if (!screen) throw new Error(`Ekran yok: ${name}`);
  if (typeof cleanup === "function") {
    try { cleanup(); } catch (e) { console.error(e); }
  }
  cleanup = null;
  root.innerHTML = "";
  // Çift dokunuşun ikincisi yeni ekranda bir şeye basmasın.
  root.classList.add("nav-lock");
  clearTimeout(navLockTimer);
  navLockTimer = setTimeout(() => root.classList.remove("nav-lock"), NAV_LOCK_MS);
  cleanup = screen.render(root, params, ctx) || null;
}

audio.setAudioSettings(state.settings);
navigate("start");

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((e) => console.warn("SW kaydı başarısız", e));
  });
}
