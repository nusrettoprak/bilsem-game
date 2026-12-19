import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

function walk(dir) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((d) => {
    const rel = `${dir}/${d.name}`;
    return d.isDirectory() ? walk(rel) : [rel];
  });
}

function readAssets() {
  const src = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  const m = src.match(/const ASSETS = (\[[\s\S]*?\]);/);
  assert.ok(m, "sw.js must define const ASSETS = [...]");
  return JSON.parse(m[1].replace(/'/g, '"').replace(/,\s*\]/, "]"));
}

test("sw.js defines a CACHE_VERSION", () => {
  const src = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  assert.match(src, /const CACHE_VERSION = "[^"]+";/);
});

test("every app file is precached", () => {
  const assets = new Set(readAssets());
  const files = ["index.html", "manifest.webmanifest", ...walk("css"), ...walk("js"), ...walk("data"), ...walk("assets/img")];
  for (const f of files) assert.ok(assets.has(`./${f}`), `missing from ASSETS: ./${f}`);
  assert.ok(assets.has("./"), "./ must be precached");
});

test("every precached entry exists on disk", () => {
  for (const a of readAssets()) {
    if (a === "./") continue;
    assert.ok(fs.existsSync(path.join(root, a)), `ASSETS entry does not exist: ${a}`);
  }
});
