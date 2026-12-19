import { test } from "node:test";
import assert from "node:assert/strict";
import { validateQuestion } from "../js/engine/validate.js";

const valid = () => ({
  id: "v1", type: "t", prompt: "Hangisi farklı?",
  stem: { svg: "<svg></svg>" },
  options: [{ text: "1" }, { img: "a.png" }, { svg: "<svg></svg>" }],
  answer: 1,
});

test("valid question returns []", () => assert.deepEqual(validateQuestion(valid()), []));
test("question without stem is valid when prompt exists? no: stem required", () => {
  assert.ok(validateQuestion({ ...valid(), stem: {} }).length > 0);
});
test("fewer than 3 options is invalid", () => {
  assert.ok(validateQuestion({ ...valid(), options: [{ text: "a" }, { text: "b" }], answer: 0 }).length > 0);
});
test("more than 5 options is invalid", () => {
  assert.ok(validateQuestion({ ...valid(), options: Array(6).fill({ text: "a" }) }).length > 0);
});
test("answer out of range is invalid", () => {
  assert.ok(validateQuestion({ ...valid(), answer: 3 }).length > 0);
  assert.ok(validateQuestion({ ...valid(), answer: -1 }).length > 0);
});
test("empty prompt is invalid", () => assert.ok(validateQuestion({ ...valid(), prompt: "  " }).length > 0));
test("option without svg/img/text is invalid", () => {
  assert.ok(validateQuestion({ ...valid(), options: [{ text: "1" }, {}, { text: "3" }] }).length > 0);
});
test("missing id is invalid", () => assert.ok(validateQuestion({ ...valid(), id: "" }).length > 0));
test("question without stem (options-only, e.g. odd-one-out) is valid", () => {
  const q = valid();
  delete q.stem;
  assert.deepEqual(validateQuestion(q), []);
});
