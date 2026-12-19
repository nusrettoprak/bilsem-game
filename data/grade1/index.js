// 1. sınıf seviye listesi ve harita düzeni.
// Yeni seviye eklemek için: levels/levelN.js dosyasını yazıp aşağıdaki listeye ekleyin.
import level1 from "./levels/level1.js";
import level2 from "./levels/level2.js";
import level3 from "./levels/level3.js";
import level4 from "./levels/level4.js";

export const levels = [level1, level2, level3, level4];

export const MAP_SLOTS = 8;

// 1600x900 harita üzerinde adaların yerleri (kıvrımlı rota).
export const mapSlots = [
  { x: 190, y: 700 },
  { x: 450, y: 540 },
  { x: 330, y: 270 },
  { x: 660, y: 170 },
  { x: 880, y: 420 },
  { x: 1110, y: 660 },
  { x: 1310, y: 410 },
  { x: 1440, y: 170 },
];

export const slotNames = [
  "Papağan Adası",
  "Kafatası Koyu",
  "Mercan Kayalığı",
  "Ahtapot Adası",
  "Fener Burnu",
  "Yanardağ Adası",
  "Deniz Kızı Lagünü",
  "Altın Hazine Adası",
];
