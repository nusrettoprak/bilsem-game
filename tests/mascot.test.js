import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { createMascot, parrotSrc } from "../js/mascot.js";

function fakeImg() {
  const set = new Set();
  return {
    src: "",
    classList: { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c) },
  };
}
const flush = () => new Promise((r) => setImmediate(r));

test("parrotSrc points at processed art", () => {
  assert.equal(parrotSrc("idle"), "assets/art/parrot-idle.webp");
});

test("say swaps idle/talk while speaking and ends on idle", async () => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  try {
    let end;
    const img = fakeImg();
    const m = createMascot({ img, hasTalkFrame: true, speak: () => new Promise((r) => (end = r)) });
    assert.equal(img.src, parrotSrc("idle"));
    const p = m.say("Merhaba");
    const seen = new Set();
    for (let i = 0; i < 6; i++) { mock.timers.tick(140); seen.add(img.src); }
    assert.deepEqual([...seen].sort(), [parrotSrc("idle"), parrotSrc("talk")].sort());
    end();
    await p;
    assert.equal(img.src, parrotSrc("idle"));
    mock.timers.tick(1000);
    assert.equal(img.src, parrotSrc("idle"), "no more swapping after speech");
  } finally { mock.timers.reset(); }
});

test("without a talk frame the parrot bobs instead and never shows talk", async () => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  try {
    let end;
    const img = fakeImg();
    const m = createMascot({ img, hasTalkFrame: false, speak: () => new Promise((r) => (end = r)) });
    const p = m.say("Merhaba");
    assert.ok(img.classList.contains("talking"));
    mock.timers.tick(700);
    assert.equal(img.src, parrotSrc("idle"));
    end();
    await p;
    assert.ok(!img.classList.contains("talking"));
  } finally { mock.timers.reset(); }
});

test("speech that never ends stops talking after the timeout", async () => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  try {
    const img = fakeImg();
    const m = createMascot({ img, hasTalkFrame: true, speak: () => new Promise(() => {}) });
    const p = m.say("abc"); // 3*120+2000 ms
    mock.timers.tick(2360);
    await p;
    assert.equal(img.src, parrotSrc("idle"));
    mock.timers.tick(500);
    assert.equal(img.src, parrotSrc("idle"));
  } finally { mock.timers.reset(); }
});

test("speech that resolves at once leaves the parrot idle", async () => {
  const img = fakeImg();
  const m = createMascot({ img, hasTalkFrame: true, speak: () => Promise.resolve() });
  await m.say("Merhaba");
  await flush();
  assert.equal(img.src, parrotSrc("idle"));
  assert.ok(!img.classList.contains("talking"));
  m.destroy();
});

test("react shows the pose for 1.2 s then idle; destroy stops everything", () => {
  mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
  try {
    const img = fakeImg();
    const m = createMascot({ img, hasTalkFrame: true, speak: () => Promise.resolve() });
    m.react("happy");
    assert.equal(img.src, parrotSrc("happy"));
    assert.ok(img.classList.contains("hop"));
    mock.timers.tick(1199);
    assert.equal(img.src, parrotSrc("happy"));
    mock.timers.tick(1);
    assert.equal(img.src, parrotSrc("idle"));
    assert.ok(!img.classList.contains("hop"));
    m.react("oops");
    assert.ok(img.classList.contains("tilt"));
    m.destroy();
    mock.timers.tick(5000);
    assert.equal(img.src, parrotSrc("oops"), "destroy freezes the mascot");
  } finally { mock.timers.reset(); }
});

test("setPose changes the resting pose (e.g. spyglass during memory)", () => {
  const img = fakeImg();
  const m = createMascot({ img, hasTalkFrame: true, speak: () => Promise.resolve() });
  m.setPose("spyglass");
  assert.equal(img.src, parrotSrc("spyglass"));
  m.setPose("idle");
  assert.equal(img.src, parrotSrc("idle"));
});
