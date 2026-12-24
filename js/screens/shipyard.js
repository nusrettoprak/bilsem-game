// Tersane: altınla gemi al, sahip olunan gemiler arasında seç.
import { SHIPS, shipSrc, buyShip, selectShip } from "../ships.js";
import { coinSvg } from "../art.js";

const CONFIRM_MS = 3000; // "Emin misin?" bu kadar bekler, sonra eski haline döner
const ARM_MS = 400; // çift dokunuşun ikincisi onay sayılmasın

function card(ship, state, pendingId) {
  const owned = state.ships.includes(ship.id);
  const selected = state.ship === ship.id;
  const short = ship.price - state.gold;
  let cls = "locked";
  let action = "";
  let note = "";
  if (selected) {
    cls = "selected";
    action = `<button class="btn secondary" type="button" disabled>Kullanılıyor ✓</button>`;
  } else if (owned) {
    cls = "owned";
    action = `<button class="btn green" type="button" data-act="use">Kullan</button>`;
  } else if (pendingId === ship.id) {
    cls = "confirm";
    action = `<button class="btn green" type="button" data-act="confirm">Emin misin? ✓</button>`;
  } else if (short <= 0) {
    cls = "buyable";
    action = `<button class="btn" type="button" data-act="buy">${coinSvg({ size: 30 })} ${ship.price} Satın al</button>`;
  } else {
    action = `<button class="btn secondary" type="button" disabled>${coinSvg({ size: 30 })} ${ship.price}</button>`;
    note = `<div class="yard-note">${short} altın daha lazım</div>`;
  }
  return `<div class="yard-card ${cls}" data-id="${ship.id}">
    <div class="yard-pic"><img src="${shipSrc(ship.id)}" alt="" draggable="false"></div>
    <div class="yard-name">${ship.name}</div>
    ${action}${note}
  </div>`;
}

export function render(root, _params, ctx) {
  const { audio } = ctx;
  const el = document.createElement("section");
  el.className = "screen shipyard sea";
  el.innerHTML = `
    <div class="island-top">
      <button class="icon-btn back" type="button" aria-label="Haritaya dön">🗺️</button>
      <h2 class="island-title">⚓ Tersane</h2>
      <div class="gold">${coinSvg({ size: 44 })}<span class="gold-n"></span></div>
    </div>
    <div class="yard-grid"></div>`;
  root.appendChild(el);
  const grid = el.querySelector(".yard-grid");
  const goldN = el.querySelector(".gold-n");

  let pendingId = null;
  let armedAt = 0;
  let pendingTimer = null;

  function paint() {
    const state = ctx.getState();
    goldN.textContent = state.gold;
    grid.innerHTML = SHIPS.map((s) => card(s, state, pendingId)).join("");
  }

  function clearPending() {
    clearTimeout(pendingTimer);
    pendingId = null;
  }

  grid.addEventListener("click", (e) => {
    const c = e.target.closest(".yard-card");
    if (!c) return;
    const id = c.dataset.id;
    const ship = SHIPS.find((s) => s.id === id);
    const act = e.target.closest("button[data-act]")?.dataset.act;
    const state = ctx.getState();

    if (act === "use") {
      clearPending();
      audio.playSfx("tap");
      ctx.setState(selectShip(state, id));
      audio.speak(`${ship.name} hazır. Haydi yola!`);
    } else if (act === "buy") {
      audio.playSfx("tap");
      clearPending();
      pendingId = id;
      armedAt = Date.now();
      pendingTimer = setTimeout(() => {
        pendingId = null;
        paint();
      }, CONFIRM_MS);
      audio.speak(`${ship.name} ${ship.price} altın. Almak için tekrar dokun.`);
    } else if (act === "confirm") {
      if (Date.now() - armedAt < ARM_MS) return;
      clearPending();
      const r = buyShip(state, id);
      if (r.ok) {
        ctx.setState(r.state);
        audio.playSfx("treasure");
        audio.speak(`Yeni geminin hayırlı olsun! ${ship.name} artık senin.`);
      }
    } else if (!act && c.classList.contains("locked")) {
      audio.playSfx("tap");
      audio.speak(`${ship.name} için ${ship.price - state.gold} altın daha lazım. Hazineleri bulmaya devam!`);
      return;
    } else {
      return;
    }
    paint();
  });

  el.querySelector(".back").addEventListener("click", () => {
    audio.playSfx("tap");
    ctx.navigate("map");
  });

  paint();
  audio.speak("Tersaneye hoş geldin! Altınlarınla yeni bir gemi alabilirsin.");

  return () => {
    clearTimeout(pendingTimer);
    audio.stopSpeaking();
  };
}
