import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SHIP_FRAMES, SHIP_SIZE, shipFrameFor, shipFrameSrc } from "../js/ship-frames.js";

const root = path.resolve(import.meta.dirname, "..");

test("there are 16 heading frames, each with a deck point inside the frame", () => {
  assert.equal(SHIP_FRAMES.length, 16);
  for (const f of SHIP_FRAMES) {
    assert.ok(f.deck.x > 0 && f.deck.x < SHIP_SIZE && f.deck.y > 0 && f.deck.y < SHIP_SIZE, JSON.stringify(f));
  }
});

test("frame files exist", () => {
  for (let i = 0; i < 16; i++) assert.ok(fs.existsSync(path.join(root, shipFrameSrc(i))), shipFrameSrc(i));
});

test("heading picks the frame for that screen direction (0 = right, 4 = down)", () => {
  assert.equal(shipFrameFor(1, 0), 0);
  assert.equal(shipFrameFor(0, 1), 4);
  assert.equal(shipFrameFor(-1, 0), 8);
  assert.equal(shipFrameFor(0, -1), 12);
  assert.equal(shipFrameFor(1, -0.05), 0);
  assert.equal(shipFrameFor(1, 1), 2);
});

test("no movement keeps the resting frame", () => {
  assert.equal(shipFrameFor(0, 0), 2);
});
