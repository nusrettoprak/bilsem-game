// Geliştirme aracı: Kenney gemisini 16 yön için assets/art/ship-XX.webp olarak çizer, js/ship-frames.js'i yazar.
// Gerekli: Chrome, `npm i` (three), Python+Pillow, depo kökünü http://localhost:PORT/ olarak sunan bir sunucu.
// Çalıştırma: node tools/render-ship.mjs [port=8090] [forwardSign=1]
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const port = process.argv[2] || "8090";
const forwardSign = Number(process.argv[3] || 1);
const MODEL = "/assets/kenney-raw/Models/GLB%20format/ship-pirate-medium.glb";
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const proc = spawn(chrome, ["--headless=new", "--remote-debugging-port=9334", `--user-data-dir=${process.env.TEMP}/ship-render-${Date.now()}`, "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "about:blank"], { stdio: "ignore" });
let page;
for (let i = 0; i < 50 && !page; i++) {
  try { page = (await (await fetch("http://127.0.0.1:9334/json")).json()).find((t) => t.type === "page"); } catch {}
  await sleep(200);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable");
await send("Page.navigate", { url: `http://localhost:${port}/tools/render-ship.html` });
await sleep(2500);
const r = await send("Runtime.evaluate", { expression: `renderShip(${JSON.stringify(MODEL)}, ${forwardSign})`, awaitPromise: true, returnByValue: true });
ws.close();
proc.kill();
const frames = r.result?.result?.value;
if (!frames) { console.error(JSON.stringify(r.result).slice(0, 800)); process.exit(1); }

const tmp = fs.mkdtempSync(path.join(process.env.TEMP, "ship-"));
frames.forEach((f, k) => fs.writeFileSync(path.join(tmp, `ship-${String(k).padStart(2, "0")}.png`), Buffer.from(f.data.split(",")[1], "base64")));
execFileSync("python", ["-c", `
import sys, glob, os
from PIL import Image
for p in sorted(glob.glob(os.path.join(sys.argv[1], 'ship-*.png'))):
    Image.open(p).save(os.path.join(sys.argv[2], os.path.basename(p)[:-4] + '.webp'), 'WEBP', quality=88, method=6)
`, tmp, path.join(root, "assets/art")]);

const deck = frames.map((f) => `  { deck: { x: ${f.deck.x}, y: ${f.deck.y} } },`).join("\n");
fs.writeFileSync(path.join(root, "js/ship-frames.js"), `// tools/render-ship.mjs tarafından üretildi: Kenney korsan gemisinin 16 yönlü kareleri.
// Kare k, ekranda k * 22.5° yönüne giden gemiyi gösterir (0 = sağ, 4 = aşağı, 8 = sol, 12 = yukarı).
export const SHIP_SIZE = 320;
export const SHIP_FRAMES = [
${deck}
];
export const REST_FRAME = 2;

export const shipFrameSrc = (k) => \`assets/art/ship-\${String(k).padStart(2, "0")}.webp\`;

/** Ekrandaki hareket yönüne (dx, dy; y aşağı) en yakın kare. Hareket yoksa duruş karesi. */
export function shipFrameFor(dx, dy) {
  if (dx === 0 && dy === 0) return REST_FRAME;
  const a = Math.atan2(dy, dx);
  return ((Math.round(a / (Math.PI / 8)) % 16) + 16) % 16;
}
`);
console.log("frames:", frames.length, "deck[0]:", JSON.stringify(frames[0].deck));
