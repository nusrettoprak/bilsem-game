import { test } from "node:test";
import assert from "node:assert/strict";
import { icon, ICON_NAMES, ICON_GROUPS, ICON_TR, ASYMMETRIC_ICONS } from "../js/icons.js";

test("27 icons, grouped, all named in Turkish", () => {
  assert.equal(ICON_NAMES.length, 27);
  for (const n of ["bone", "bowl", "lock"]) assert.ok(ICON_GROUPS.extra.includes(n), n);
  assert.deepEqual([...ICON_NAMES].sort(), Object.values(ICON_GROUPS).flat().sort());
  for (const n of ICON_NAMES) assert.ok(ICON_TR[n], n);
  for (const n of ASYMMETRIC_ICONS) assert.ok(ICON_NAMES.includes(n), n);
});

test("every icon renders Style D svg", () => {
  for (const n of ICON_NAMES) {
    const s = icon(n);
    assert.match(s, /^<svg[\s\S]*<\/svg>$/, n);
    assert.ok(s.includes('viewBox="0 0 100 100"'), n);
    assert.ok(s.includes('stroke="#3a2a1c"'), n);
  }
});

test("silhouette uses only #111 or none", () => {
  for (const n of ICON_NAMES) {
    const s = icon(n, { silhouette: true });
    const colours = [...s.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1]);
    for (const c of colours) assert.ok(c === "#111" || c === "none", `${n}: ${c}`);
  }
});

test("flip changes the drawing; unknown name throws", () => {
  assert.notEqual(icon("fish", { flip: true }), icon("fish"));
  assert.throws(() => icon("unicorn"), { message: "Bilinmeyen nesne: unicorn" });
});

test("color overrides the main body colour", () => {
  assert.notEqual(icon("fish", { color: "red" }), icon("fish", { color: "blue" }));
});

test("12 'made from' icons render Style D, are named in Turkish, and stay out of ICON_NAMES", async () => {
  const { MADE_ICONS } = await import("../js/icons.js");
  assert.deepEqual(MADE_ICONS, ["tree", "pencil", "wheat", "bread", "sheep", "sweater", "cow", "milk", "chicken", "egg", "bee", "honey"]);
  for (const n of MADE_ICONS) {
    const s = icon(n);
    assert.ok(s.includes('viewBox="0 0 100 100"'), n);
    assert.ok(s.includes('stroke="#3a2a1c"'), n);
    assert.ok(ICON_TR[n], n);
    assert.ok(!ICON_NAMES.includes(n), `${n} would change older questions`);
  }
});
