// Uygulama başlangıcı ve ekran yönlendirme.
import { loadState, saveState } from "./state.js";
import * as audio from "./audio.js";
import { levels, mapSlots, slotNames } from "../data/grade1/index.js";
import * as start from "./screens/start.js";

const screens = { start };
const root = document.getElementById("app");
let state = loadState();
let cleanup = null;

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
  cleanup = screen.render(root, params, ctx) || null;
}

audio.setAudioSettings(state.settings);
navigate("start");
