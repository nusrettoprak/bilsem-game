// Gölge: renkli resmin tam siyah gölgesini bul.
// D1: yarı yarıya nesne (aynası çeldirici) ya da parçalı karakter (belirgin farklar).
// D2: parçalı karakter, ince farklar (tüy sayısı, yumruk, kısa kılıç...).
import { icon, ASYMMETRIC_ICONS } from "../icons.js";
import { CHARACTERS, SWITCHES, character, switchKey, isVisible } from "../characters.js";
import { pick, sample, requireDifficulty, uniqueIndex } from "./util.js";

const silKey = (name, flip) => `sil|${name}|m${flip ? 1 : 0}`;
const charKey = (name, sw, flip) => `sil|${switchKey(name, sw)}|m${flip ? 1 : 0}`;

/** Gölgede görünen, bu zorluğa uygun ve bu pozda etkili anahtarlar. */
function eligible(name, sw, d) {
  return Object.keys(SWITCHES[name]).filter((k) => {
    const s = SWITCHES[name][k];
    return s.outline && s.bold === (d === 1) && isVisible(name, sw, k);
  });
}

function randomPose(rng, name) {
  return Object.fromEntries(Object.entries(SWITCHES[name]).map(([k, s]) => [k, pick(rng, s.values)]));
}

function makeIcon(rng) {
  const subject = pick(rng, ASYMMETRIC_ICONS);
  const flip = rng() < 0.5;
  const others = sample(rng, ASYMMETRIC_ICONS.filter((n) => n !== subject), 2);
  // Diğer nesnelerin yönü ayrı seçilir: yön tek başına cevabı ele vermesin.
  const opts = [[subject, flip], [subject, !flip], [others[0], rng() < 0.5], [others[1], rng() < 0.5]];
  return {
    stem: { svg: icon(subject, { flip, size: 200 }) },
    options: opts.map(([n, f]) => ({ svg: icon(n, { flip: f, silhouette: true }) })),
    optionKeys: opts.map(([n, f]) => silKey(n, f)),
    meta: { mode: "icon", subject, flip },
  };
}

function makeCharacter(rng, d) {
  // İki farklı anahtar (a, b) seç; seçenekler bir "kare": S, S+a, S+b, S+a+b.
  // Her seçenek diğerlerine eşit uzaklıkta, yani "en çok benzeyen" kestirmesi işe yaramaz.
  for (let tries = 0; tries < 200; tries++) {
    const name = pick(rng, CHARACTERS);
    const sw = randomPose(rng, name);
    const keys = eligible(name, sw, d);
    if (keys.length < 2) continue;
    const [a, b] = sample(rng, keys, 2);
    const alt = (k) => pick(rng, SWITCHES[name][k].values.filter((v) => v !== sw[k]));
    const va = alt(a), vb = alt(b);
    const poses = [sw, { ...sw, [a]: va }, { ...sw, [b]: vb }, { ...sw, [a]: va, [b]: vb }];
    const flip = rng() < 0.5;
    return {
      stem: { svg: character(name, sw, { flip, size: 220 }) },
      options: poses.map((p) => ({ svg: character(name, p, { flip, silhouette: true }) })),
      optionKeys: poses.map((p) => charKey(name, p, flip)),
      meta: { mode: "character", name, switches: sw, flip },
    };
  }
  throw new Error("g1-shadow: uygun poz bulunamadı");
}

const gen = {
  id: "g1-shadow",
  type: "shadow",
  difficulties: [1, 2],
  make(rng, d) {
    requireDifficulty(gen, d);
    const body = d === 1 && rng() < 0.5 ? makeIcon(rng) : makeCharacter(rng, d);
    return { id: gen.id, type: gen.type, prompt: "Bu resmin gölgesi hangisi?", ...body, answer: 0, difficulty: d };
  },
  check(q) {
    const m = q.meta;
    const key = m.mode === "icon" ? silKey(m.subject, m.flip) : charKey(m.name, m.switches, m.flip);
    return uniqueIndex(q.optionKeys, key);
  },
};

export default gen;
