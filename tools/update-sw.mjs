// sw.js içindeki ASSETS listesini ve CACHE_VERSION'ı (içerik özeti) günceller.
// Her yayından önce çalıştırın: node tools/update-sw.mjs  (unutulursa npm test hata verir)
import fs from "node:fs";
import path from "node:path";
import { listAssets, computeVersion } from "./sw-version.mjs";

const root = path.resolve(import.meta.dirname, "..");
const assets = listAssets(root);
const version = computeVersion(root, assets);

const swPath = path.join(root, "sw.js");
let src = fs.readFileSync(swPath, "utf8");
src = src.replace(/const CACHE_VERSION = "[^"]*";/, `const CACHE_VERSION = "${version}";`);
src = src.replace(/const ASSETS = \[[\s\S]*?\];/, `const ASSETS = ${JSON.stringify(assets, null, 2)};`);
fs.writeFileSync(swPath, src);
console.log(`sw.js: ${assets.length} dosya, sürüm ${version}`);
