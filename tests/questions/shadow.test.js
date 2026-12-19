import { test } from "node:test";
import assert from "node:assert/strict";
import gen from "../../js/questions/shadow.js";
import { GENERATORS } from "../../js/questions/index.js";
import { ASYMMETRIC_ICONS } from "../../js/icons.js";
import { checkGenerator } from "../helpers/check-generator.js";
import { makeRng } from "../../js/engine/rng.js";

test("g1-shadow follows the generator rules", () => checkGenerator(gen));
test("g1-shadow is registered", () => assert.equal(GENERATORS["g1-shadow"], gen));
test("g1-shadow: options are all-black silhouettes, subject is asymmetric", () => {
  for (let s = 1; s <= 50; s++) {
    const q = gen.make(makeRng(s), 1);
    assert.ok(ASYMMETRIC_ICONS.includes(q.meta.subject));
    for (const o of q.options) {
      const cols = [...o.svg.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1]);
      assert.ok(cols.every((c) => c === "#111" || c === "none"), cols.join());
    }
  }
});
