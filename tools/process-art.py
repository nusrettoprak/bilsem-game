# Geliştirme aracı: assets/art-raw/ içindeki yapay zekâ görsellerini oyuna hazırlar.
# Çalıştırma:  python tools/process-art.py
#  - Saydam PNG'ler olduğu gibi alınır; düz renkli (eflatun/yeşil) zeminli JPEG'lerde zemin silinir.
#  - Kenar boşlukları kırpılır, kopuk küçük parçalar (ör. havada kalan tünek) atılır.
#  - Birlikte değişen kareler (papağan konuşma, sandık açılma) aynı tuvalde tutulur.
#  - WebP (saydam) olarak assets/art/ altına yazılır; uygulama simgesi assets/img/ altına.
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "art-raw"
OUT = ROOT / "assets" / "art"

# ad -> (hedef yükseklik, grup). Aynı gruptakiler aynı kırpma kutusunu paylaşır.
ITEMS = {
    "parrot-idle": (512, "parrot-talk"),
    "parrot-talk": (512, "parrot-talk"),
    "parrot-happy": (512, None),
    "parrot-oops": (512, None),
    "parrot-fly": (512, None),
    "parrot-spyglass": (512, None),
    "pirate-idle": (512, None),
    "pirate-happy": (512, None),
    "pirate-wave": (512, None),
    "chest-closed": (512, "chest"),
    "chest-open": (512, "chest"),
    "coin": (128, None),
    "gem": (128, None),
    **{f"island-{i}": (480, None) for i in range(1, 9)},
    # Tersane gemileri (js/ships.js). Ham görsel yoksa assets/art'taki geçici resim kalır.
    **{f"ship-{s}": (512, None) for s in ("rowboat", "sloop", "sloop-large", "pirate-small", "pirate-medium", "pirate-large", "ghost")},
}
# Opak görseller (sahne ve arka planlar): çıktı adı -> ham ad. Genişlik OPAQUE_WIDTH'e küçültülür.
OPAQUE = {**{f"scene-{i}": f"island-{i}-scene" for i in range(1, 9)}, "map-sea": "map-sea", "bg-beach": "bg-beach"}
OPAQUE_WIDTH = 1600
# Kopuk parça eşiği (en büyük parçaya oranla). parrot-happy: havada kalan tüneği at.
KEEP_RATIO = {"parrot-happy": 0.3, **{f"island-{i}": 0.0005 for i in range(1, 9)}}  # adalarda martılar kalsın
# Eflatun taşmasını temizle (yarı saydam sis/su eflatun zemine karışmış): yalnızca gemiler; adalarda mor mercan var.
DESPILL = {n for n in ITEMS if n.startswith("ship-")}
TALK_MAX_DIFF = 6.0  # baş dışındaki ortalama piksel farkı (0-255); üstündeyse konuşma karesi yazılmaz


def find_raw(name):
    for ext in (".png", ".jpeg", ".jpg", ".webp", ".png.png"):
        p = RAW / f"{name}{ext}"
        if p.exists():
            return p
    return None


def remove_background(im):
    """RGBA numpy dizisi (float 0-255). Zaten saydamsa dokunmaz, değilse köşe rengini anahtar alır."""
    a = np.asarray(im.convert("RGBA")).astype(np.float32)
    corners = np.concatenate([a[:16, :16].reshape(-1, 4), a[:16, -16:].reshape(-1, 4), a[-16:, :16].reshape(-1, 4), a[-16:, -16:].reshape(-1, 4)])
    if corners[:, 3].mean() < 128:
        return a  # saydam zemin
    key = np.median(corners[:, :3], axis=0)
    rgb = a[..., :3]
    d = np.sqrt(((rgb - key) ** 2).sum(axis=-1))
    alpha = np.clip((d - 60.0) / (140.0 - 60.0), 0.0, 1.0)
    # Yarı saydam kenarlarda zemin rengini geri çıkar (renk taşmasını giderir).
    safe = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.clip((rgb - (1.0 - alpha[..., None]) * key) / safe, 0, 255)
    a[..., :3] = rgb
    a[..., 3] = alpha * 255.0
    return a


def despill(a):
    """R ve B'nin ikisi de G'den büyükse (eflatuna kayma) farkı ikisinden de düş."""
    a = a.copy()
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = np.clip(np.minimum(r, b) - g, 0, None)
    a[..., 0] = r - spill
    a[..., 2] = b - spill
    return a


def drop_islands(a, keep_ratio=0.02):
    mask = a[..., 3] > 32
    labels, n = ndimage.label(mask)
    if n <= 1:
        return a
    sizes = ndimage.sum(mask, labels, range(1, n + 1))
    keep = np.isin(labels, 1 + np.nonzero(sizes >= keep_ratio * sizes.max())[0])
    # Kenardaki yumuşak pikselleri de koru: tutulan bölgeyi biraz genişlet.
    keep = ndimage.binary_dilation(keep, iterations=3)
    a = a.copy()
    a[..., 3] = np.where(keep, a[..., 3], 0)
    return a


def bbox(a):
    ys, xs = np.nonzero(a[..., 3] > 8)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def union(boxes):
    return min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)


def to_image(a, box, height):
    x0, y0, x1, y1 = box
    pad = 6
    crop = a[max(0, y0 - pad): y1 + pad, max(0, x0 - pad): x1 + pad]
    im = Image.fromarray(crop.round().astype(np.uint8), "RGBA").convert("RGBa")  # önceden çarpılmış: kenarlar kararmasın
    w = round(im.width * height / im.height)
    return im.resize((w, height), Image.LANCZOS).convert("RGBA")


def save(im, name):
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / f"{name}.webp"
    im.save(p, "WEBP", quality=85, method=6)
    print(f"  {p.relative_to(ROOT)}  {im.width}x{im.height}  {p.stat().st_size // 1024} KB")


def talk_aligned(idle, talk):
    """Baş bölgesi (üst %45) dışında iki kare ne kadar farklı?"""
    h = idle.shape[0]
    lo = int(h * 0.45)
    diff = np.abs(idle[lo:] - talk[lo:]).mean()
    print(f"  papağan konuşma karesi farkı (baş dışı): {diff:.2f}")
    return diff <= TALK_MAX_DIFF


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    arrays = {}
    for name in ITEMS:
        src = find_raw(name)
        if not src:
            print(f"  ! {name}: ham görsel yok, atlandı")
            continue
        a = remove_background(Image.open(src))
        if name in DESPILL:
            a = despill(a)
        arrays[name] = drop_islands(a, KEEP_RATIO.get(name, 0.02))

    boxes = {n: bbox(a) for n, a in arrays.items()}
    groups = {}
    for n, (_, g) in ITEMS.items():
        if g and n in arrays:
            groups.setdefault(g, []).append(n)
    for members in groups.values():
        u = union([boxes[m] for m in members])
        for m in members:
            boxes[m] = u

    skip_talk = False
    if "parrot-idle" in arrays and "parrot-talk" in arrays:
        x0, y0, x1, y1 = boxes["parrot-idle"]
        skip_talk = not talk_aligned(arrays["parrot-idle"][y0:y1, x0:x1], arrays["parrot-talk"][y0:y1, x0:x1])
        if skip_talk:
            print("  ! konuşma karesi ana kareyle örtüşmüyor: yazılmadı (papağan baş sallayarak konuşacak)")
            stale = OUT / "parrot-talk.webp"
            if stale.exists():
                stale.unlink()

    for name, a in arrays.items():
        if name == "parrot-talk" and skip_talk:
            continue
        save(to_image(a, boxes[name], ITEMS[name][0]), name)

    for name, raw in OPAQUE.items():
        src = find_raw(raw)
        if not src:
            print(f"  ! {name}: ham görsel yok, atlandı")
            continue
        im = Image.open(src).convert("RGB")
        h = round(im.height * OPAQUE_WIDTH / im.width)
        im = im.resize((OPAQUE_WIDTH, h), Image.LANCZOS) if im.width > OPAQUE_WIDTH else im
        p = OUT / f"{name}.webp"
        im.save(p, "WEBP", quality=78, method=6)
        print(f"  {p.relative_to(ROOT)}  {im.width}x{im.height}  {p.stat().st_size // 1024} KB")

    icon = find_raw("app-icon")
    if icon:
        im = Image.open(icon).convert("RGB")
        s = min(im.size)
        im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2))
        for size in (180, 192, 512):
            p = ROOT / "assets" / "img" / f"icon-{size}.png"
            im.resize((size, size), Image.LANCZOS).save(p, optimize=True)
            print(f"  {p.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
