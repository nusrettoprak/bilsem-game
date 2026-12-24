// 1. sınıf seviye listesi ve harita düzeni.
// Yeni seviye eklemek için: levels/levelN.js dosyasını yazıp aşağıdaki listeye ekleyin.
import level1 from "./levels/level1.js";
import level2 from "./levels/level2.js";
import level3 from "./levels/level3.js";
import level4 from "./levels/level4.js";
import level5 from "./levels/level5.js";
import level6 from "./levels/level6.js";
import level7 from "./levels/level7.js";
import level8 from "./levels/level8.js";

export const levels = [level1, level2, level3, level4, level5, level6, level7, level8];

export const MAP_SLOTS = 8;

// 1600x900 harita üzerinde adaların yerleri (kıvrımlı rota).
export const mapSlots = [
  { x: 175, y: 650 },
  { x: 353, y: 240 },
  { x: 531, y: 650 },
  { x: 709, y: 240 },
  { x: 887, y: 650 },
  { x: 1065, y: 240 },
  { x: 1243, y: 650 },
  { x: 1421, y: 240 },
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
