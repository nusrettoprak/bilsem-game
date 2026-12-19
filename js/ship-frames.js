// tools/render-ship.mjs tarafından üretildi: Kenney korsan gemisinin 16 yönlü kareleri.
// Kare k, ekranda k * 22.5° yönüne giden gemiyi gösterir (0 = sağ, 4 = aşağı, 8 = sol, 12 = yukarı).
export const SHIP_SIZE = 320;
export const SHIP_FRAMES = [
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
  { deck: { x: 160, y: 198 } },
];
export const REST_FRAME = 2;

export const shipFrameSrc = (k) => `assets/art/ship-${String(k).padStart(2, "0")}.webp`;

/** Ekrandaki hareket yönüne (dx, dy; y aşağı) en yakın kare. Hareket yoksa duruş karesi. */
export function shipFrameFor(dx, dy) {
  if (dx === 0 && dy === 0) return REST_FRAME;
  const a = Math.atan2(dy, dx);
  return ((Math.round(a / (Math.PI / 8)) % 16) + 16) % 16;
}
