#!/usr/bin/env python3
"""Plantapp v1.2.0: especies solo artificiales (limpia / con polvo).

Convierte las PNG aprobadas de
~/workspace/plantas-app-preview/artificiales/<slug>-limpia.png y
<slug>-polvo.png (800x800, fondo blanco) a www/img/<slug>-<estado>.webp
(calidad 88, como el catálogo) + .txt en base64, y genera la máscara del
tiesto/cesto www/img/<slug>-<estado>-mask.webp (calidad 92) + .txt, para
que el selector de color tiña solo el tiesto/cesto. La imagen con polvo
se desplaza unos píxeles (align_dx por especie) para alinearla con la
limpia: los pares aprobados venían corridos y sin alinear la planta
saltaría al cambiar de estado.

El método azul de scripts/pot-masks.py no aplica: aquí hay cestos de fibra
clara (tradescantia, monstera) y un tiesto gris cálido mate (lavanda).

Segmentación (solo zona inferior, cut_y por especie):
- Cesto de fibra: píxel cálido R>G>B con fuerza (semilla R-G>18, G-B>10,
  R-B>40) y crecimiento a píxeles cálidos débiles conectados (brillos de
  la fibra, borde antialiasado). Las hojas son verdes (G>R) o plateadas
  (casi neutras), la sombra del suelo es gris neutra y la tierra oscura
  del borde interior tiene R-G pequeño: todo eso queda fuera.
- Tiesto gris cálido: saturación baja pero no nula con R>G>B (la sombra
  y el fondo son neutros, sat~0), luminancia media, crecimiento a píxeles
  cálidos pálidos conectados (borde contra el blanco). Hojas verdes,
  flores moradas y tierra oscura quedan fuera.
- Se conservan los componentes grandes de la zona inferior (el cesto de
  la tradescantia queda partido por las hojas colgantes), cierre r=2,
  relleno de huecos pequeños claros/cálidos (brillos), suavizado
  gaussiano sigma=0.7 y recorte de valores <0.06, como en pot-masks.py.

QA automática por imagen y por par (sale por pantalla y a
/tmp/plantapp-qa/artificial-report.txt, con hoja de contacto recoloreada
en /tmp/plantapp-qa/artificial-recolor.jpg, fuera del repo):
- cobertura de máscara plausible y bbox en la zona inferior,
- semilla de tiesto/cesto sin cubrir <2%,
- máscara sobre verde (hojas) / morado (flores) / casi blanco / gris
  neutro (sombra) mínima,
- par limpia/polvo: IoU de máscaras y diferencia media dentro de la
  máscara (tiesto/cesto no cambia) frente a fuera (polvo solo en planta).
"""
import base64
import io
import os

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "www", "img")
SRC_DIR = os.path.expanduser("~/workspace/plantas-app-preview/artificiales")
QA_DIR = "/tmp/plantapp-qa"

# slug -> (tipo de tiesto, primera fila que puede ser tiesto/cesto,
#          desplazamiento dx de la imagen con polvo para alinearla con la
#          limpia: los pares aprobados venían corridos unos píxeles y sin
#          alinear la planta saltaría al cambiar de estado; dy=0 en las 3)
ARTIFICIAL = {
    "tradescantia-artificial": ("cesto", 300, -3),
    "monstera-artificial": ("cesto", 535, -10),
    "lavanda-artificial": ("tiesto", 485, 7),
}
STATES = ["limpia", "polvo"]


def write_webp_and_txt(im, path, quality):
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=6)
    data = buf.getvalue()
    with open(path, "wb") as f:
        f.write(data)
    with open(path[:-5] + ".txt", "w") as f:  # .webp -> .txt
        f.write(base64.b64encode(data).decode())
    return len(data)


def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return (x * x + y * y) <= r * r


def seed_and_growable(a, kind, slug=""):
    R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    lum = a.mean(axis=2)
    sat = a.max(axis=2) - a.min(axis=2)
    if kind == "cesto":
        seed = (R - G > 18) & (G - B > 10) & (R - B > 40) & (lum < 245)
        # La tradescantia tiene el cesto a la sombra de las hojas
        # colgantes (fibra menos cálida): crecimiento más débil solo ahí;
        # en la monstera eso teñiría la tierra del borde interior.
        weak = (6, 3, 16) if slug.startswith("tradescantia") else (9, 4, 22)
        growable = ((R - G > weak[0]) & (G - B > weak[1])
                    & (R - B > weak[2]) & (lum < 250))
    else:  # tiesto gris cálido mate
        seed = ((sat >= 7) & (sat <= 32) & (R - G >= 3) & (G - B >= 3)
                & (lum >= 95) & (lum <= 232))
        # sat>=5 y R-B>=8: la sombra cálida del suelo (sat 3-5) fuera
        growable = ((sat >= 5) & (sat <= 40) & (R - G >= 2) & (G - B >= 2)
                    & (R - B >= 8) & (lum >= 80) & (lum < 249)
                    & ~(G > R + 6) & ~(B > R + 6))
    return seed, growable


def make_mask(a, kind, cut_y, slug=""):
    R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    lum = a.mean(axis=2)
    seed, growable = seed_and_growable(a, kind, slug)
    zone = np.zeros(seed.shape, bool)
    zone[cut_y:, :] = True
    seed &= zone
    growable &= zone
    # Crecimiento: componentes crecibles que tocan la semilla; se quedan
    # los grandes de la zona inferior (cesto partido por hojas colgantes)
    lab, n = ndimage.label(growable)
    if n == 0:
        return np.zeros(seed.shape, np.uint8), {}
    areas = np.bincount(lab.ravel(), minlength=n + 1)
    cents = ndimage.center_of_mass(growable, lab, range(1, n + 1))
    seed_ids = set(np.unique(lab[seed]).tolist()) - {0}
    main = max(seed_ids, key=lambda i: areas[i]) if seed_ids else 0
    main_cy, main_cx = cents[main - 1] if main else (0, 0)
    kept = [i for i in seed_ids
            if areas[i] >= 250 and cents[i - 1][0] >= cut_y
            and abs(cents[i - 1][1] - main_cx) <= 320]
    region = np.isin(lab, kept) if kept else np.zeros(seed.shape, bool)
    # Cierre + relleno de huecos pequeños (brillos de fibra / del tiesto),
    # nunca tierra oscura ni hojas verdes/moradas atrapadas en la silueta
    binary = ndimage.binary_closing(region, disk(2))
    filled = ndimage.binary_fill_holes(binary)
    holes = filled & ~binary
    hlab, hn = ndimage.label(holes)
    green = (G > R + 12) & (G > B)
    purple = (B > R + 8) & (B > G)
    for i in range(1, hn + 1):
        h = hlab == i
        if h.sum() > 2500:
            continue
        fillable = h & (lum > 90) & ~green & ~purple
        binary = binary | fillable
    alpha = binary.astype(float)
    alpha[:cut_y, :] = 0.0
    alpha = ndimage.gaussian_filter(alpha, 0.7)
    alpha = np.clip((alpha - 0.06) / 0.88, 0, 1)
    alpha[:cut_y - 2, :] = 0.0
    mask = (alpha * 255).round().astype(np.uint8)
    ys, xs = np.where(mask > 127)
    info = dict(top=int(ys.min()), bottom=int(ys.max()),
                left=int(xs.min()), right=int(xs.max()),
                ncomp=len(kept), seed=seed)
    return mask, info


def qa(a, mask, info, kind, cut_y):
    R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    lum = a.mean(axis=2)
    sat = a.max(axis=2) - a.min(axis=2)
    m = mask > 127
    seed = info["seed"]
    metrics = dict(
        cov=m.mean(),
        missed=(seed & ~m).sum() / max(seed.sum(), 1),
        green=(m & (G > R + 20) & (G > B + 10)).sum() / max(m.sum(), 1),
        purple=(m & (B > R + 15) & (B > G + 10)).sum() / max(m.sum(), 1),
        white=(m & (lum > 242)).sum() / max(m.sum(), 1),
        grey=(m & (sat < 6) & (lum > 150)).sum() / max(m.sum(), 1),
        above=m[:cut_y].sum() / max(m.sum(), 1),
    )
    reasons = []
    if not (0.03 <= metrics["cov"] <= 0.30):
        reasons.append(f"cobertura {metrics['cov']:.3f}")
    if metrics["missed"] > 0.02:
        reasons.append(f"tiesto/cesto sin cubrir {metrics['missed']:.3f}")
    if metrics["green"] > 0.006:
        reasons.append(f"verde {metrics['green']:.4f}")
    if metrics["purple"] > 0.003:
        reasons.append(f"morado {metrics['purple']:.4f}")
    if metrics["white"] > 0.01:
        reasons.append(f"casi blanco {metrics['white']:.4f}")
    if metrics["grey"] > 0.02:
        reasons.append(f"gris/sombra {metrics['grey']:.4f}")
    if metrics["above"] > 0:
        reasons.append(f"sobre la zona {metrics['above']:.4f}")
    return metrics, reasons


def recolor(a, mask, target):
    lum = (0.299 * a[:, :, 0] + 0.587 * a[:, :, 1] + 0.114 * a[:, :, 2])
    t = np.array(target, float)
    shaded = np.clip(t[None, None, :] * (lum[:, :, None] / 170.0), 0, 255)
    m = (mask.astype(float) / 255.0)[:, :, None]
    return (a * (1 - m) + shaded * m).round().astype(np.uint8)


def main():
    os.makedirs(QA_DIR, exist_ok=True)
    lines, fails, results = [], [], {}
    img_bytes = mask_bytes = 0
    for slug, (kind, cut_y, align_dx) in ARTIFICIAL.items():
        pair = {}
        for st in STATES:
            name = f"{slug}-{st}"
            src = os.path.join(SRC_DIR, name + ".png")
            im = Image.open(src).convert("RGB")
            assert im.size == (800, 800), (src, im.size)
            if st == "polvo" and align_dx:
                shifted = Image.new("RGB", im.size, (255, 255, 255))
                shifted.paste(im, (align_dx, 0))
                im = shifted
            img_bytes += write_webp_and_txt(
                im, os.path.join(IMG_DIR, name + ".webp"), quality=88)
            a = np.asarray(im).astype(int)
            mask, info = make_mask(a, kind, cut_y, slug)
            mask_bytes += write_webp_and_txt(
                Image.fromarray(mask, "L"),
                os.path.join(IMG_DIR, name + "-mask.webp"), quality=92)
            metrics, reasons = qa(a, mask, info, kind, cut_y)
            status = "OK" if not reasons else "REVISAR: " + "; ".join(reasons)
            if reasons:
                fails.append(name)
            lines.append(
                f"{name:36s} {status:44s} cov={metrics['cov']:.3f} "
                f"missed={metrics['missed']:.4f} green={metrics['green']:.4f} "
                f"purple={metrics['purple']:.4f} white={metrics['white']:.4f} "
                f"grey={metrics['grey']:.4f} bbox=x{info['left']}-{info['right']} "
                f"y{info['top']}-{info['bottom']} ncomp={info['ncomp']}")
            print(lines[-1])
            results[name] = (a, mask)
            pair[st] = (a, mask)
        # Par limpia/polvo: mismo tiesto/cesto, polvo solo en la planta
        (a1, m1), (a2, m2) = pair["limpia"], pair["polvo"]
        both = (m1 > 127) & (m2 > 127)
        either = (m1 > 127) | (m2 > 127)
        diff = np.abs(a1 - a2).mean(axis=2)
        plant = (~either) & (a1.min(axis=2) < 235)  # planta/fondo no blanco
        lines.append(
            f"PAR {slug:32s} IoU mascaras={both.sum() / max(either.sum(), 1):.3f} "
            f"dif. media dentro tiesto/cesto={diff[both].mean():.2f} "
            f"fuera (planta)={diff[plant].mean():.2f}")
        print(lines[-1])
    # Hoja de contacto recoloreada para revisión visual (fuera del repo)
    targets = {"terracota": (176, 84, 58), "rosa": (232, 150, 170),
               "negro": (35, 35, 38)}
    cell, names = 200, list(results)
    sheet = Image.new("RGB", ((len(targets) + 2) * cell,
                              len(names) * (cell + 18)), "white")
    d = ImageDraw.Draw(sheet)
    for row, name in enumerate(names):
        a, mask = results[name]
        imgs = [a, np.dstack([mask] * 3)] + \
            [recolor(a, mask, t) for t in targets.values()]
        for col, arr in enumerate(imgs):
            im = Image.fromarray(arr.astype(np.uint8)).resize((cell, cell))
            sheet.paste(im, (col * cell, row * (cell + 18)))
        d.text((4, row * (cell + 18) + cell + 2), name, fill="black")
    sheet.save(os.path.join(QA_DIR, "artificial-recolor.jpg"), quality=87)
    with open(os.path.join(QA_DIR, "artificial-report.txt"), "w") as f:
        f.write("\n".join(lines) + "\n")
    print("img webp bytes:", img_bytes, "mask webp bytes:", mask_bytes)
    print("OK", len(results) - len(fails), "/", len(results), "fails:", fails)


if __name__ == "__main__":
    main()
