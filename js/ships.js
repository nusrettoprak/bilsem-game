// Tersane: satın alınabilir gemiler ve saf alma/seçme kuralları.

export const DEFAULT_SHIP = "rowboat"; // herkes küçük kayıkla başlar

// scale: haritada geminin göreli büyüklüğü (büyük gemi biraz daha büyük görünür).
export const SHIPS = [
  { id: "rowboat", name: "Küçük Kayık", price: 0, scale: 0.8 },
  { id: "sloop", name: "Yelkenli", price: 60, scale: 0.88 },
  { id: "sloop-large", name: "Büyük Yelkenli", price: 120, scale: 0.96 },
  { id: "pirate-small", name: "Küçük Korsan Gemisi", price: 180, scale: 0.96 },
  { id: "pirate-medium", name: "Korsan Gemisi", price: 240, scale: 1 },
  { id: "pirate-large", name: "Büyük Kalyon", price: 300, scale: 1.1 },
  { id: "ghost", name: "Hayalet Gemi", price: 500, scale: 1.12 },
];

const BY_ID = new Map(SHIPS.map((s) => [s.id, s]));

export const shipSrc = (id) => `assets/art/ship-${id}.webp`;

/** Kayıttan gelen gemi listesini ve seçili gemiyi temizler. */
export function sanitizeShips(ships, ship) {
  const set = new Set(Array.isArray(ships) ? ships.filter((id) => BY_ID.has(id)) : []);
  set.add(DEFAULT_SHIP);
  const owned = SHIPS.map((s) => s.id).filter((id) => set.has(id));
  return { ships: owned, ship: owned.includes(ship) ? ship : DEFAULT_SHIP };
}

const owns = (state, id) => Array.isArray(state.ships) && state.ships.includes(id);

/** Gemi satın al: yeterli altın varsa öder, gemiyi ekler ve onu seçer. */
export function buyShip(state, id) {
  const s = BY_ID.get(id);
  if (!s) return { state, ok: false, reason: "unknown" };
  if (owns(state, id) || id === DEFAULT_SHIP) return { state, ok: false, reason: "owned" };
  if (!(state.gold >= s.price)) return { state, ok: false, reason: "gold" };
  const { ships } = sanitizeShips([...(state.ships || []), id], id);
  return { state: { ...state, gold: state.gold - s.price, ships, ship: id }, ok: true, reason: null };
}

export function selectShip(state, id) {
  if (!BY_ID.has(id) || !owns(state, id) || state.ship === id) return state;
  return { ...state, ship: id };
}

export function currentShip(state) {
  return BY_ID.get(state.ship) || BY_ID.get(DEFAULT_SHIP);
}
