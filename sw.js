// Çevrimdışı önbellek. Yayından önce: node tools/update-sw.mjs (listeyi ve sürümü günceller).
const CACHE_VERSION = "9d0aa7f99423";
const CACHE = `bilgi-korsani-${CACHE_VERSION}`;
const ASSETS = [
  "./",
  "./assets/art/bg-beach.webp",
  "./assets/art/chest-closed.webp",
  "./assets/art/chest-open.webp",
  "./assets/art/coin.webp",
  "./assets/art/gem.webp",
  "./assets/art/island-1.webp",
  "./assets/art/island-2.webp",
  "./assets/art/island-3.webp",
  "./assets/art/island-4.webp",
  "./assets/art/island-5.webp",
  "./assets/art/island-6.webp",
  "./assets/art/island-7.webp",
  "./assets/art/island-8.webp",
  "./assets/art/map-sea.webp",
  "./assets/art/parrot-fly.webp",
  "./assets/art/parrot-happy.webp",
  "./assets/art/parrot-idle.webp",
  "./assets/art/parrot-oops.webp",
  "./assets/art/parrot-spyglass.webp",
  "./assets/art/parrot-talk.webp",
  "./assets/art/pirate-happy.webp",
  "./assets/art/pirate-idle.webp",
  "./assets/art/pirate-wave.webp",
  "./assets/art/scene-1.webp",
  "./assets/art/scene-2.webp",
  "./assets/art/scene-3.webp",
  "./assets/art/scene-4.webp",
  "./assets/art/scene-5.webp",
  "./assets/art/scene-6.webp",
  "./assets/art/scene-7.webp",
  "./assets/art/scene-8.webp",
  "./assets/art/ship-ghost.webp",
  "./assets/art/ship-pirate-large.webp",
  "./assets/art/ship-pirate-medium.webp",
  "./assets/art/ship-pirate-small.webp",
  "./assets/art/ship-rowboat.webp",
  "./assets/art/ship-sloop-large.webp",
  "./assets/art/ship-sloop.webp",
  "./assets/img/icon-180.png",
  "./assets/img/icon-192.png",
  "./assets/img/icon-512.png",
  "./assets/img/icon.svg",
  "./css/main.css",
  "./data/grade1/index.js",
  "./data/grade1/levels/level1.js",
  "./data/grade1/levels/level2.js",
  "./data/grade1/levels/level3.js",
  "./data/grade1/levels/level4.js",
  "./data/grade1/levels/level5.js",
  "./data/grade1/levels/level6.js",
  "./data/grade1/levels/level7.js",
  "./index.html",
  "./js/app.js",
  "./js/art.js",
  "./js/audio.js",
  "./js/characters.js",
  "./js/draw.js",
  "./js/effects.js",
  "./js/engine/exam-builder.js",
  "./js/engine/rng.js",
  "./js/engine/session.js",
  "./js/engine/test-builder.js",
  "./js/engine/validate.js",
  "./js/icons.js",
  "./js/mascot.js",
  "./js/questions/analogy-obj.js",
  "./js/questions/analogy.js",
  "./js/questions/cipher-num.js",
  "./js/questions/cipher.js",
  "./js/questions/count.js",
  "./js/questions/cubes.js",
  "./js/questions/cubetop.js",
  "./js/questions/fold.js",
  "./js/questions/index.js",
  "./js/questions/matrix.js",
  "./js/questions/memory-detail.js",
  "./js/questions/memory-order.js",
  "./js/questions/memory-pos.js",
  "./js/questions/memory.js",
  "./js/questions/odd.js",
  "./js/questions/partwhole.js",
  "./js/questions/patch.js",
  "./js/questions/position.js",
  "./js/questions/progress.js",
  "./js/questions/puzzle.js",
  "./js/questions/samerule.js",
  "./js/questions/sequence.js",
  "./js/questions/shadow.js",
  "./js/questions/steps.js",
  "./js/questions/symmetry.js",
  "./js/questions/transform.js",
  "./js/questions/util.js",
  "./js/report.js",
  "./js/screens/celebrate.js",
  "./js/screens/exam-result.js",
  "./js/screens/exam.js",
  "./js/screens/island.js",
  "./js/screens/map.js",
  "./js/screens/parent-menu.js",
  "./js/screens/question.js",
  "./js/screens/result.js",
  "./js/screens/start.js",
  "./js/ships.js",
  "./js/state.js",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("bilgi-korsani-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)),
  );
});
