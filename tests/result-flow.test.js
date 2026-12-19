import { test } from "node:test";
import assert from "node:assert/strict";
import { endButtons } from "../js/screens/result.js";

test("an island-completing result shows no button: the celebration leads to the map", () => {
  assert.deepEqual(endButtons({ passed: true, levelCompleted: true }), []);
});

test("other results keep their buttons", () => {
  assert.deepEqual(endButtons({ passed: true, levelCompleted: false }), ["island"]);
  assert.deepEqual(endButtons({ passed: false, levelCompleted: false }), ["retry", "map"]);
});
