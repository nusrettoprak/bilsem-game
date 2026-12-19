import { test } from "node:test";
import assert from "node:assert/strict";
import gen, { FIGURES, orientations } from "../../js/questions/transform.js";
import { GENERATORS } from "../../js/questions/index.js";
import { checkGenerator } from "../helpers/check-generator.js";

test("g1-transform follows the generator rules", () => checkGenerator(gen));
test("g1-transform is registered", () => assert.equal(GENERATORS["g1-transform"], gen));
test("every figure is chiral with no symmetry (8 distinct orientations)", () => {
  for (const [name, cells] of Object.entries(FIGURES)) assert.equal(new Set(orientations(cells)).size, 8, name);
});
