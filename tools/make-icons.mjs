// Uygulama simgelerini (PNG) bağımlılıksız üretir: node tools/make-icons.mjs
import fs from "node:fs";
import zlib from "node:zlib";

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, pixel) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const SS = 3;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < SS; sy++)
        for (let sx = 0; sx < SS; sx++) {
          const c = pixel((x + (sx + 0.5) / SS) / size, (y + (sy + 0.5) / SS) / size);
          r += c[0]; g += c[1]; b += c[2];
        }
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r / SS / SS; raw[o + 1] = g / SS / SS; raw[o + 2] = b / SS / SS; raw[o + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const SEA = [42, 155, 181], PARCH = [246, 231, 193], INK = [59, 42, 26], RED = [230, 57, 70], GOLD = [255, 210, 63], GOLD_D = [201, 151, 0];
const distSeg = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};
function icon(x, y) {
  // Altın para (sağ alt)
  const dc = Math.hypot(x - 0.74, y - 0.74);
  if (dc < 0.13) return dc > 0.105 ? GOLD_D : GOLD;
  // Kırmızı X
  const dx = Math.min(distSeg(x, y, 0.3, 0.28, 0.62, 0.6), distSeg(x, y, 0.62, 0.28, 0.3, 0.6));
  if (dx < 0.055) return RED;
  // Parşömen
  const inParch = x > 0.13 && x < 0.87 && y > 0.13 && y < 0.87;
  const edge = Math.min(x - 0.13, 0.87 - x, y - 0.13, 0.87 - y);
  if (inParch) return edge < 0.025 ? INK : PARCH;
  return SEA;
}

for (const s of [180, 192, 512]) {
  fs.writeFileSync(new URL(`../assets/img/icon-${s}.png`, import.meta.url), png(s, icon));
  console.log("wrote icon", s);
}
