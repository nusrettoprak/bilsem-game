// sw.js içindeki ASSETS listesini yeniden yazar ve CACHE_VERSION'ı günceller.
// Her yayından önce çalıştırın: node tools/update-sw.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
function walk(dir) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(`${dir}/${d.name}`) : [`${dir}/${d.name}`],
  );
}
const files = ["index.html", "manifest.webmanifest", ...walk("css"), ...walk("js"), ...walk("data"), ...walk("assets/img"), ...walk("assets/sounds"), ...walk("assets/audio"), ...walk("assets/questions")];
const assets = ["./", ...files.sort().map((f) => `./${f}`)];
const version = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 12);

const swPath = path.join(root, "sw.js");
let src = fs.readFileSync(swPath, "utf8");
src = src.replace(/const CACHE_VERSION = "[^"]*";/, `const CACHE_VERSION = "${version}";`);
src = src.replace(/const ASSETS = \[[\s\S]*?\];/, `const ASSETS = ${JSON.stringify(assets, null, 2)};`);
fs.writeFileSync(swPath, src);
console.log(`sw.js: ${assets.length} dosya, sürüm ${version}`);
