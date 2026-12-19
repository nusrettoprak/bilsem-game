// Önbelleğe alınacak dosya listesi ve içerik özetinden sürüm numarası.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const DIRS = ["css", "js", "data", "assets/art", "assets/img", "assets/sounds", "assets/audio", "assets/questions"];
const JUNK = /^(\.|Thumbs\.db$|desktop\.ini$)/i;

function walk(root, dir) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((d) => {
    if (JUNK.test(d.name)) return [];
    const rel = `${dir}/${d.name}`;
    return d.isDirectory() ? walk(root, rel) : [rel];
  });
}

export function listAssets(root) {
  const files = ["index.html", "manifest.webmanifest", ...DIRS.flatMap((d) => walk(root, d))];
  return ["./", ...files.sort().map((f) => `./${f}`)];
}

export function computeVersion(root, assets) {
  const h = crypto.createHash("sha256");
  for (const a of [...assets].sort()) {
    if (a === "./") continue;
    h.update(a);
    // Satır sonu farkları (CRLF/LF) sürümü değiştirmesin.
    h.update(fs.readFileSync(path.join(root, a)).toString("binary").replace(/\r\n/g, "\n"));
  }
  return h.digest("hex").slice(0, 12);
}
