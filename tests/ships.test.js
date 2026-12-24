import { test } from "node:test";
import assert from "node:assert/strict";
import { SHIPS, DEFAULT_SHIP, shipSrc, sanitizeShips, buyShip, selectShip, currentShip } from "../js/ships.js";
import { createInitialState } from "../js/state.js";

const withGold = (gold, extra = {}) => ({ ...createInitialState(), gold, ...extra });

test("catalog: seven ships in price order, the starting ship is free", () => {
  assert.deepEqual(SHIPS.map((s) => s.id), ["rowboat", "sloop", "sloop-large", "pirate-small", "pirate-medium", "pirate-large", "ghost"]);
  assert.deepEqual(SHIPS.map((s) => s.price), [20, 60, 120, 180, 0, 300, 500]);
  assert.equal(DEFAULT_SHIP, "pirate-medium");
  for (const s of SHIPS) {
    assert.ok(s.name && s.scale > 0.5 && s.scale < 1.3, s.id);
  }
  assert.equal(shipSrc("ghost"), "assets/art/ship-ghost.webp");
});

test("new state owns and sails the starting ship", () => {
  const s = createInitialState();
  assert.deepEqual(s.ships, ["pirate-medium"]);
  assert.equal(s.ship, "pirate-medium");
  assert.equal(currentShip(s).id, "pirate-medium");
});

test("buying with enough gold spends it, owns the ship and sails it", () => {
  const r = buyShip(withGold(70), "sloop");
  assert.equal(r.ok, true);
  assert.equal(r.reason, null);
  assert.equal(r.state.gold, 10);
  assert.deepEqual(r.state.ships, ["sloop", "pirate-medium"]);
  assert.equal(r.state.ship, "sloop");
});

test("buying with too little gold changes nothing", () => {
  const s = withGold(59);
  const r = buyShip(s, "sloop");
  assert.equal(r.ok, false);
  assert.equal(r.reason, "gold");
  assert.equal(r.state, s);
});

test("buying an owned or unknown ship changes nothing", () => {
  const s = withGold(1000, { ships: ["pirate-medium", "sloop"] });
  assert.equal(buyShip(s, "sloop").reason, "owned");
  assert.equal(buyShip(s, "sloop").state, s);
  assert.equal(buyShip(s, "pirate-medium").reason, "owned");
  assert.equal(buyShip(s, "submarine").reason, "unknown");
  assert.equal(buyShip(s, "submarine").state, s);
});

test("only an owned ship can be selected", () => {
  const s = withGold(0, { ships: ["pirate-medium", "rowboat"] });
  assert.equal(selectShip(s, "rowboat").ship, "rowboat");
  assert.equal(selectShip(s, "ghost"), s);
  assert.equal(selectShip(s, "nope"), s);
});

test("sanitize drops junk, keeps order of the catalog, always owns the starting ship", () => {
  assert.deepEqual(sanitizeShips(undefined, undefined), { ships: ["pirate-medium"], ship: "pirate-medium" });
  assert.deepEqual(sanitizeShips(["ghost", "x", 5, "ghost", "rowboat"], "ghost"), { ships: ["rowboat", "pirate-medium", "ghost"], ship: "ghost" });
  assert.deepEqual(sanitizeShips(["rowboat"], "ghost"), { ships: ["rowboat", "pirate-medium"], ship: "pirate-medium" });
  assert.deepEqual(sanitizeShips("junk", 7), { ships: ["pirate-medium"], ship: "pirate-medium" });
});
