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
  const files = ["index.html", "manifest.webmanifest", ...walk("css"), ...walk("js"), ...walk("data"), ...walk("assets/img")].filter((f) => !/(^|\/)(\.|Thumbs\.db$|desktop\.ini$)/i.test(f));
  for (const f of files) assert.ok(assets.has(`./${f}`), `missing from ASSETS: ./${f}`);
  assert.ok(assets.has("./"), "./ must be precached");
});

test("every precached entry exists on disk", () => {
  for (const a of readAssets()) {
    if (a === "./") continue;
    assert.ok(fs.existsSync(path.join(root, a)), `ASSETS entry does not exist: ${a}`);
  }
});

test("precache bypasses the HTTP cache (cache: reload)", () => {
  const src = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  assert.match(src, /cache:\s*"reload"/);
});

test("CACHE_VERSION matches the content hash of precached files (run node tools/update-sw.mjs)", async () => {
  const { computeVersion } = await import("../tools/sw-version.mjs");
  const src = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  const current = src.match(/const CACHE_VERSION = "([^"]+)";/)[1];
  assert.equal(current, computeVersion(root, readAssets()), "sw.js is stale: run `node tools/update-sw.mjs`");
});

test("listAssets skips OS junk files (Thumbs.db, dotfiles)", async () => {
  const { listAssets } = await import("../tools/sw-version.mjs");
  const tmp = fs.mkdtempSync(path.join(import.meta.dirname, ".tmp-"));
  try {
    fs.mkdirSync(path.join(tmp, "assets/img"), { recursive: true });
    for (const f of ["index.html", "manifest.webmanifest", "assets/img/a.png", "assets/img/Thumbs.db", "assets/img/.DS_Store", "assets/img/desktop.ini"]) {
      fs.writeFileSync(path.join(tmp, f), "x");
    }
    assert.deepEqual(listAssets(tmp), ["./", "./assets/img/a.png", "./index.html", "./manifest.webmanifest"]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("dev tools (gallery) are never precached", () => {
  for (const a of readAssets()) assert.ok(!a.startsWith("./tools/"), a);
});
