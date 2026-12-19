import { test } from "node:test";
import assert from "node:assert/strict";
import { CHARACTERS, SWITCHES, DEFAULTS, character, switchKey, isVisible } from "../js/characters.js";

test("three characters, each switch has values and tags", () => {
  assert.deepEqual(CHARACTERS, ["pirate", "parrot", "cat"]);
  for (const c of CHARACTERS) {
    assert.ok(Object.keys(SWITCHES[c]).length >= 3, c);
    for (const [k, s] of Object.entries(SWITCHES[c])) {
      assert.ok(Array.isArray(s.values) && s.values.length >= 2, `${c}.${k}`);
      assert.equal(typeof s.outline, "boolean", `${c}.${k}`);
      assert.equal(typeof s.bold, "boolean", `${c}.${k}`);
      assert.ok(s.values.includes(DEFAULTS[c][k]), `${c}.${k} default`);
    }
    assert.ok(Object.values(SWITCHES[c]).some((s) => s.outline && s.bold), `${c} bold`);
    assert.ok(Object.values(SWITCHES[c]).some((s) => s.outline && !s.bold), `${c} fine`);
  }
  assert.equal(SWITCHES.pirate.patch.outline, false);
});

test("every single-switch change renders a different svg", () => {
  for (const c of CHARACTERS) {
    const base = character(c, {});
    assert.match(base, /^<svg[\s\S]*<\/svg>$/);
    for (const [k, s] of Object.entries(SWITCHES[c])) {
      for (const v of s.values) {
        if (v === DEFAULTS[c][k]) continue;
        const sw = { ...SWITCHES[c][k].requires, [k]: v };
        const other = character(c, sw);
        assert.notEqual(other, character(c, { ...SWITCHES[c][k].requires }), `${c}.${k}=${v}`);
        assert.notEqual(other, base, `${c}.${k}=${v}`);
      }
    }
  }
});

test("switchKey is canonical and complete", () => {
  assert.equal(switchKey("pirate", {}), switchKey("pirate", { ...DEFAULTS.pirate }));
  assert.equal(switchKey("pirate", { hat: false, armUp: true }), switchKey("pirate", { armUp: true, hat: false }));
  assert.notEqual(switchKey("pirate", { feather: 1 }), switchKey("pirate", { feather: 2 }));
  assert.ok(switchKey("cat", {}).startsWith("cat|"));
  for (const k of Object.keys(SWITCHES.parrot)) assert.ok(switchKey("parrot", {}).includes(`${k}=`), k);
});

test("isVisible: dependent switches only count when their parent allows", () => {
  assert.equal(isVisible("pirate", { hat: false }, "feather"), false);
  assert.equal(isVisible("pirate", { hat: true }, "feather"), true);
  assert.equal(isVisible("pirate", { armUp: false }, "fist"), false);
  assert.equal(isVisible("pirate", { item: "none" }, "sword"), false);
  assert.equal(isVisible("pirate", {}, "armUp"), true);
});

test("silhouette has its own content-hashed filter, all black", () => {
  const a = character("pirate", { armUp: true }, { silhouette: true });
  const ids = [...a.matchAll(/<filter id="(sil-[0-9a-z]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, 1);
  assert.ok(a.includes(`filter="url(#${ids[0]})"`));
  assert.equal(a, character("pirate", { armUp: true }, { silhouette: true }), "deterministic");
  const b = character("pirate", { legUp: true }, { silhouette: true });
  assert.notEqual(b.match(/sil-[0-9a-z]+/)[0], ids[0]);
  assert.ok(a.includes("0.067"), "filter floods to #111");
});

test("flip changes drawing; unknown name or value throws", () => {
  assert.notEqual(character("cat", {}, { flip: true }), character("cat", {}));
  assert.throws(() => character("dragon", {}), /Bilinmeyen karakter: dragon/);
  assert.throws(() => character("pirate", { hat: "maybe" }), /Bilinmeyen/);
  assert.throws(() => character("pirate", { wings: "open" }), /Bilinmeyen/);
});
