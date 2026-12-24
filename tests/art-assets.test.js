import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { listAssets } from "../tools/sw-version.mjs";
import { SHIPS, shipSrc } from "../js/ships.js";

const root = path.resolve(import.meta.dirname, "..");
const ART = path.join(root, "assets/art");
const REQUIRED = [
  "parrot-idle", "parrot-happy", "parrot-oops", "parrot-fly", "parrot-spyglass",
  "pirate-idle", "pirate-happy", "pirate-wave", "chest-closed", "chest-open", "coin", "gem",
];

/** WebP başlığından {w, h, alpha}. */
function webpInfo(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString("ascii", 0, 4), "RIFF", file);
  assert.equal(b.toString("ascii", 8, 12), "WEBP", file);
  const chunk = b.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    return { alpha: (b[20] & 0x10) !== 0, w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  }
  if (chunk === "VP8L") {
    const bits = b.readUInt32LE(21);
    return { alpha: true, w: 1 + (bits & 0x3fff), h: 1 + ((bits >> 14) & 0x3fff) };
  }
  if (chunk === "VP8 ") {
    return { alpha: false, w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  }
  return { alpha: false, w: 0, h: 0 };
}

const file = (n) => path.join(ART, `${n}.webp`);

test("every required art file is a WebP with alpha, within its size", () => {
  for (const n of REQUIRED) {
    assert.ok(fs.existsSync(file(n)), `${n}.webp missing`);
    const i = webpInfo(file(n));
    assert.ok(i.alpha, `${n} has no alpha`);
    const max = n === "coin" || n === "gem" ? 128 : 512;
    assert.ok(i.h <= max && i.w <= max * 1.6 && i.h >= max / 2, `${n}: ${i.w}x${i.h}`);
  }
});

test("frames that are swapped share one canvas size", () => {
  const same = (a, b) => assert.deepEqual(webpInfo(file(a)), webpInfo(file(b)), `${a} vs ${b}`);
  same("chest-closed", "chest-open");
  if (fs.existsSync(file("parrot-talk"))) same("parrot-idle", "parrot-talk");
});

test("art stays small and is precached", () => {
  const total = fs.readdirSync(ART).reduce((s, f) => s + fs.statSync(path.join(ART, f)).size, 0);
  assert.ok(total <= 4.5 * 1024 * 1024, `assets/art is ${total} bytes`);
  assert.ok(listAssets(root).includes("./assets/art/parrot-idle.webp"));
});

test("app icons are square PNGs of the right size", () => {
  for (const s of [180, 192, 512]) {
    const b = fs.readFileSync(path.join(root, `assets/img/icon-${s}.png`));
    assert.equal(b.readUInt32BE(16), s);
    assert.equal(b.readUInt32BE(20), s);
  }
});

const ISLANDS = Array.from({ length: 8 }, (_, i) => `island-${i + 1}`);
const OPAQUE = [...Array.from({ length: 8 }, (_, i) => `scene-${i + 1}`), "map-sea", "bg-beach"];

test("map islands are transparent WebPs no taller than 640 (480 used)", () => {
  for (const n of ISLANDS) {
    assert.ok(fs.existsSync(file(n)), `${n}.webp missing`);
    const i = webpInfo(file(n));
    assert.ok(i.alpha, `${n} has no alpha`);
    assert.ok(i.h <= 640 && i.h >= 300 && i.w <= 800, `${n}: ${i.w}x${i.h}`);
  }
});

test("scenes and backgrounds are opaque WebPs at most 1600 wide", () => {
  for (const n of OPAQUE) {
    assert.ok(fs.existsSync(file(n)), `${n}.webp missing`);
    const i = webpInfo(file(n));
    assert.equal(i.alpha, false, `${n} should be opaque`);
    assert.ok(i.w <= 1600 && i.w >= 1000 && i.h >= 800, `${n}: ${i.w}x${i.h}`);
  }
});

test("every shipyard ship has a transparent WebP no taller than 512", () => {
  for (const { id } of SHIPS) {
    const f = path.join(root, shipSrc(id));
    assert.ok(fs.existsSync(f), `${shipSrc(id)} missing`);
    const i = webpInfo(f);
    assert.ok(i.alpha, `${id} has no alpha`);
    assert.ok(i.h <= 512 && i.h >= 200 && i.w <= 820, `${id}: ${i.w}x${i.h}`);
  }
});
