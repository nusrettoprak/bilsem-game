import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { polygon } from "../../js/questions/position.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-position follows the generator rules", () => checkGenerator(gen));

// Bağımsız geometri (üretecin kendi hesabını kullanmaz).
function segDist([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function edgeDist(sh, p) {
  if (sh.kind === "circle") return Math.abs(Math.hypot(p[0] - sh.cx, p[1] - sh.cy) - sh.r);
  const v = polygon(sh);
  return Math.min(...v.map((a, i) => segDist(p, a, v[(i + 1) % v.length])));
}
function inside(sh, p) {
  if (sh.kind === "circle") return Math.hypot(p[0] - sh.cx, p[1] - sh.cy) < sh.r;
  const v = polygon(sh);
  let c = false;
  for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
    const [xi, yi] = v[i], [xj, yj] = v[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

test("g1-position: dot is clearly inside or outside every shape", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 1);
    for (const l of q.meta.layouts) for (const sh of l.shapes) assert.ok(edgeDist(sh, l.dot) >= 10, `seed ${s}: dot touches an outline`);
  }
});

test("g1-position: exactly the answer has the dot in the target; regions cover target/other/outside", () => {
  for (let s = 1; s <= 300; s++) {
    const q = gen.make(makeRng(s), 1);
    const regions = q.meta.layouts.map((l) => {
      const t = l.shapes.find((sh) => sh.kind === q.meta.target);
      const o = l.shapes.find((sh) => sh.kind !== q.meta.target);
      return inside(t, l.dot) ? "target" : inside(o, l.dot) ? "other" : "out";
    });
    assert.equal(regions[q.answer], "target");
    assert.deepEqual([...regions].sort(), ["other", "out", "out", "target"]);
    // Şekiller birbirine değmez.
    for (const l of q.meta.layouts) {
      const [a, b] = l.shapes;
      assert.ok(Math.hypot(a.cx - b.cx, a.cy - b.cy) > a.r + b.r + 4);
    }
  }
});

test("g1-position: oracle survives option shuffling and keys carry no region label", () => {
  for (let s = 1; s <= 100; s++) {
    const q = gen.make(makeRng(s), 1);
    for (const k of q.optionKeys) assert.ok(!/target|other|out/.test(k), k);
    const order = [2, 0, 3, 1];
    const sh = { ...q, options: order.map((i) => q.options[i]), optionKeys: order.map((i) => q.optionKeys[i]) };
    assert.equal(gen.check(sh), order.indexOf(q.answer));
  }
});
test("position is registered", async () => { const { GENERATORS } = await import("../../js/questions/index.js"); assert.equal(GENERATORS[gen.id], gen); });
