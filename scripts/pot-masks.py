#!/usr/bin/env python3
"""Plantapp: conversión de imágenes del catálogo y máscaras de tiesto.

Qué hace (parte A de v1.2.0, solo imágenes/máscaras; no toca JS/CSS/HTML):
1. Convierte las PNG nuevas de ~/workspace/plantas-app-preview/catalogo50/
   a www/img/<slug>-<fase>.webp (800x800, calidad 88) + .txt en base64,
   el mismo sistema que ya usan las 7 especies existentes
   (scripts/decode-assets.mjs materializa .txt -> .webp).
2. Genera la máscara del tiesto para las 150 imágenes (50 especies x 3 fases)
   en www/img/<slug>-<fase>-mask.webp (800x800, escala de grises,
   blanco = tiesto) + .txt en base64.
3. QA automática por imagen y hojas de contacto recoloreadas en
   /tmp/plantapp-qa/ (fuera del repo) + report.txt.

Método de segmentación (el tiesto es azul esmerilado sobre blanco puro):
- Semilla "azul fuerte": (B-R)>32 y (B-G)>14. Esto separa el tiesto de
  hojas verdes/marrones, tierra marrón (B-R<0), sombra gris del suelo
  (B-R~0-12) y suculentas azul-verdosas tipo echeveria/aloe (B-G pequeño).
- Componentes conexos de la semilla: el principal es el tiesto (mayor
  componente con centroide en la mitad inferior). Se añaden fragmentos
  (plato, partes del tiesto partidas por hojas colgantes) cuyo centroide
  cae en la zona del tiesto; así quedan fuera flores azules/moradas
  (hortensia, violeta, lavanda, orquídea morada) que están arriba.
- Alfa suave dentro de la región (semilla dilatada 7px):
  score = min((B-R)/48, (B-G)/24); alfa = clip((score-lo)/(hi-lo)).
  El borde antialiasado contra el blanco queda parcial (1-2px) y la
  sombra gris queda ~0. La tierra y las hojas sobre el tiesto dan
  score<=0, así que no se tiñen.
- Crecimiento de región desde la semilla por B-R claro (tiestos
  desaturados tipo bonsái decaído, azul fuerte solo en una mitad) +
  fragmentos crecibles en zona de tiesto (arco trasero del borde
  desconectado por la tierra).
- Refuerzo interior por silueta (cierre r=15 + relleno): dentro del
  tiesto, píxel oscuro con B-R claro sube el alfa aunque B-G sea
  pequeño; hojas y tierra tienen B-R<=0 y la sombra clara se excluye
  por luminancia, y verde/marrón dominantes se excluyen siempre.
- Brillos claros y banda gris azulada bajo el borde (B-R~10) dentro
  de la silueta/franja del borde, y componentes azul-pálido del arco
  interior del borde a alfa plena.
- Anillo de borde 2px a alfa>=0.6 (salvo verde/marrón/casi blanco)
  para que no quede halo azul junto a hojas/tallos colgantes.
- Cierre morfológico (disco r=3) + relleno de huecos interiores
  pequeños (<=6000px) solo en píxeles claros o azulados: tapa brillos
  especulares sin rellenar tierra, hojas ni huecos de fondo grandes.
- Suavizado gaussiano sigma=0.7 y recorte de valores <0.06 para que no
  quede velo sobre la sombra ni contorno oscuro sobre el blanco.
- Reintentos adaptativos: si la QA detecta azul de tiesto sin cubrir se
  baja el umbral; si detecta falsos positivos (verde/marrón/gris) se
  sube el umbral y se erosiona 1px. Se conserva el mejor intento.
- OVERRIDES: ajustes por imagen concretos tras revisión visual
  (cut_y = fila sobre la que nada es tiesto, p.ej. hojas azuladas de
  echeveria pegadas al borde).

QA automática por imagen:
- cobertura de máscara plausible (2.5%-30%),
- azul fuerte en zona de tiesto sin cubrir <2%,
- máscara sobre verde (hojas) / marrón (tierra, hojas muertas) <0.6%,
- máscara sobre gris claro (sombra/fondo) <1.2%,
- nada de máscara muy por encima del tiesto,
- recoloreo de prueba (blanco/terracota/rosa/negro, sombreado por
  luminancia): azul residual dentro de la máscara y píxeles fuera
  intactos.
"""
import base64
import io
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "www", "img")
SRC_DIR = os.path.expanduser("~/workspace/plantas-app-preview/catalogo50")
QA_DIR = "/tmp/plantapp-qa"

NEW = ("ficus-lyrata ficus-elastica dracaena yuca kentia areca calathea "
       "maranta helecho cinta hiedra filodendro anturio espatifilo "
       "zamioculca cactus echeveria aloe-vera jade kalanchoe "
       "violeta-africana begonia ciclamen azalea gardenia jazmin lavanda "
       "romero albahaca menta aglaonema dieffenbachia croton peperomia "
       "hoya tradescantia pilea senecio-rosario pachira limonero olivo "
       "hortensia geranio").split()
OLD = ("monstera poto sansevieria alocasia orquidea-blanca "
       "orquidea-mini-morada bonsai-ficus").split()
PHASES = ["sana", "decaida", "muerta"]
ALL = NEW + OLD

# Ajustes por imagen tras revisión visual: nombre -> dict(cut_y=..., lo=..., hi=...)
OVERRIDES = {
    # hojas inferiores azuladas pegadas al borde; el borde del tiesto
    # (fila de anchura plena de semilla) está ~y=385
    "echeveria-sana": dict(cut_y=372),
}

TARGETS = {  # colores de prueba para QA / hojas de contacto
    "blanco": (245, 245, 245),
    "terracota": (176, 84, 58),
    "rosa": (232, 150, 170),
    "negro": (35, 35, 38),
}


def write_webp_and_txt(im, path, quality):
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=6)
    data = buf.getvalue()
    with open(path, "wb") as f:
        f.write(data)
    with open(path[:-5] + ".txt", "w") as f:  # .webp -> .txt
        f.write(base64.b64encode(data).decode())
    return len(data)


def convert_new():
    total = 0
    for slug in NEW:
        for ph in PHASES:
            src = os.path.join(SRC_DIR, f"{slug}-{ph}.png")
            im = Image.open(src).convert("RGB")
            assert im.size == (800, 800), (src, im.size)
            dst = os.path.join(IMG_DIR, f"{slug}-{ph}.webp")
            total += write_webp_and_txt(im, dst, quality=88)
    return total


def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return (x * x + y * y) <= r * r


def pot_region(seed, d2):
    """Componentes de semilla que son tiesto/plato (no flores azules)."""
    lab, n = ndimage.label(seed)
    comps = []
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) < 120:
            continue
        comps.append(dict(id=i, area=len(ys), top=ys.min(), bottom=ys.max(),
                          left=xs.min(), right=xs.max(),
                          cy=ys.mean(), cx=xs.mean(),
                          med_d2=float(np.median(d2[lab == i]))))
    if not comps:
        return None, None
    lower = [c for c in comps if c["cy"] >= 400] or comps
    main = max(lower, key=lambda c: c["area"])
    kept = [main]
    changed = True
    while changed:
        changed = False
        top = min(c["top"] for c in kept)
        left = min(c["left"] for c in kept)
        right = max(c["right"] for c in kept)
        for c in comps:
            if c in kept:
                continue
            if (c["cy"] >= top - 35 and c["bottom"] >= top - 10
                    and left - 130 <= c["cx"] <= right + 130
                    and c["med_d2"] > 12):
                kept.append(c)
                changed = True
    region_seed = np.isin(lab, [c["id"] for c in kept])
    info = dict(top=int(min(c["top"] for c in kept)),
                bottom=int(max(c["bottom"] for c in kept)),
                left=int(min(c["left"] for c in kept)),
                right=int(max(c["right"] for c in kept)),
                ncomp=len(kept))
    return region_seed, info


def make_mask(a, lo=0.22, hi=0.75, dilate=7, erode=0, cut_y=None):
    R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    d1, d2 = B - R, B - G
    seed = (d1 > 32) & (d2 > 14)
    region_seed, info = pot_region(seed, d2)
    if region_seed is None:
        return np.zeros(a.shape[:2], np.uint8), {}
    # Crecimiento de región: algunos tiestos son azul fuerte solo en una
    # parte (bonsái decaído: mitad derecha gris azulada, B-G~4). Se crece
    # desde la semilla por píxeles con B-R claro, no verdes/marrones ni
    # claros (sombra/fondo); flores azules separadas no se alcanzan.
    lum0 = a.mean(axis=2)
    green_dom = (G > R + 15) & (G > B)
    brown_dom = R > B + 15
    growable = (d1 > 16) & (d2 > -2) & (lum0 < 205) & ~green_dom & ~brown_dom
    glab, gn = ndimage.label(growable)
    grown_ids = np.unique(glab[region_seed])
    grown = np.isin(glab, grown_ids[grown_ids > 0]) | region_seed
    # Fragmentos crecibles desconectados por la tierra (arco trasero del
    # borde) cuya semilla no entró en region_seed: se añaden si caen en
    # la zona del tiesto; flores azules quedan muy por encima.
    areas = np.bincount(glab.ravel(), minlength=gn + 1)
    cents = ndimage.center_of_mass(growable, glab, range(1, gn + 1))
    slices = ndimage.find_objects(glab)
    for i in range(1, gn + 1):
        if i in grown_ids or areas[i] <= 200:
            continue
        cy, cx = cents[i - 1]
        if (cy >= info["top"] - 90
                and slices[i - 1][0].stop - 1 >= info["top"] - 10
                and info["left"] - 130 <= cx <= info["right"] + 130):
            grown |= glab == i
    region = ndimage.distance_transform_edt(~grown) <= dilate
    score = np.minimum(d1 / 48.0, d2 / 24.0)
    alpha = np.clip((score - lo) / (hi - lo), 0, 1)
    alpha = np.where(region, alpha, 0.0)
    # Refuerzo interior: tiestos desaturados (bonsái decaído, B-G~4) dan
    # alfa parcial con el score doble. Dentro de la silueta cerrada del
    # tiesto, un píxel oscuro con B>R claro es tiesto aunque B-G sea
    # pequeño; hojas/tierra tienen B-R<=0 y la sombra clara se excluye
    # por luminancia/saturación, y verde/marrón dominantes se excluyen
    # (cuentas de senecio entre la silueta, hojas colgantes).
    silhouette = ndimage.binary_fill_holes(
        ndimage.binary_closing(grown, disk(15)))
    sat0 = a.max(axis=2) - a.min(axis=2)
    interior = (silhouette & ~((lum0 > 165) & (sat0 < 30))
                & ~green_dom & ~brown_dom)
    boost = np.clip((d1 - 8) / 25.0, 0, 1)
    alpha = np.where(interior, np.maximum(alpha, boost), alpha)
    # Brillos claros del tiesto (banda bajo el borde, reflejo lateral):
    # dentro de la silueta y con B-R claro son tiesto aunque sean casi
    # blancos; fondo/sombra dentro de la silueta tienen B-R~0-8.
    highlight = silhouette & (d1 > 10) & ~green_dom & ~brown_dom
    alpha = np.where(highlight,
                     np.maximum(alpha, np.clip((d1 - 6) / 22.0, 0, 1)),
                     alpha)
    # Banda gris azulada desaturada dentro del tiesto (senecio muerta,
    # B-R~10 bajo el borde): dentro de la silueta, no verde/marrón y
    # sin dominancia roja, un B-R pequeño ya es tiesto en sombra/brillo.
    grey_in = (silhouette & (lum0 < 205) & ~green_dom & ~brown_dom
               & (R <= B + 8))
    alpha = np.where(grey_in,
                     np.maximum(alpha, np.clip((d1 + 4) / 16.0, 0, 1)),
                     alpha)
    # Arco interior del borde: azul pálido desaturado (B-R 20-35,
    # B-G 8-15), a menudo desconectado del tiesto por la tierra.
    # Componentes azul-pálido en la zona del borde (centroide entre
    # top-70 y top+60, dentro del ancho del tiesto) pasan a alfa plena;
    # flores azules quedan muy por encima de esa zona.
    pale = (d1 > 14) & (d2 > 3) & (lum0 < 215) & ~green_dom & ~brown_dom
    plab, pn = ndimage.label(pale)
    pareas = np.bincount(plab.ravel(), minlength=pn + 1)
    pcents = ndimage.center_of_mass(pale, plab, range(1, pn + 1))
    pd1_mean = (np.bincount(plab.ravel(), weights=d1.ravel(),
                            minlength=pn + 1) / np.maximum(pareas, 1))
    for i in range(1, pn + 1):
        if pareas[i] <= 150:
            continue
        cy, cx = pcents[i - 1]
        comp = plab == i
        if (info["top"] - 70 <= cy <= info["top"] + 60
                and info["left"] - 40 <= cx <= info["right"] + 40
                and pd1_mean[i] > 18):
            alpha = np.where(comp, 1.0, alpha)
        elif (comp & grown).sum() > 0.2 * pareas[i]:
            # el componente es el cuerpo del tiesto: alfa plena en la
            # franja del borde (banda superior pálida)
            strip = np.zeros_like(comp)
            strip[:info["top"] + 120,
                  max(0, info["left"] - 40):info["right"] + 40] = True
            alpha = np.where(comp & strip, 1.0, alpha)
    # Banda gris azulada en la franja del borde aunque quede fuera de la
    # silueta (pared frontal bajo el borde, B-R~10): tierra y cuentas
    # secas tienen dominancia roja clara y quedan fuera.
    strip = np.zeros_like(grey_in)
    strip[max(0, info["top"] - 20):info["top"] + 120,
          max(0, info["left"] - 20):info["right"] + 20] = True
    grey_strip = (strip & (lum0 < 205) & (d1 > -2) & ~green_dom
                  & ~brown_dom & (R <= B + 8))
    alpha = np.where(grey_strip,
                     np.maximum(alpha, np.clip((d1 + 4) / 16.0, 0, 1)),
                     alpha)
    # Anillo de borde 2px: píxeles antialiasados entre tiesto y hojas/
    # tallos colgantes quedan azul-grisáceos si el alfa es bajo (halo).
    # Se sube a 0.6 salvo verde/marrón dominantes o casi blanco
    # (borde contra fondo blanco, donde teñiría el contorno).
    ring = (ndimage.distance_transform_edt(~(alpha > 0.5)) <= 2) & (alpha <= 0.5)
    ring_ok = ring & (lum0 < 205) & (d1 > 4) & ~green_dom & ~brown_dom
    alpha = np.where(ring_ok, np.maximum(alpha, 0.6), alpha)
    if erode:
        alpha = np.where(ndimage.binary_erosion(alpha > 0.5, disk(erode)),
                         alpha, np.minimum(alpha, 0.35))
    # cierre + relleno de brillos interiores
    binary = ndimage.binary_closing(alpha > 0.5, disk(3))
    filled = ndimage.binary_fill_holes(binary)
    holes = filled & ~binary
    lab, n = ndimage.label(holes)
    lum = a.mean(axis=2)
    for i in range(1, n + 1):
        h = lab == i
        if h.sum() > 6000:
            continue
        fillable = h & ((lum > 165) | (d1 > 8)) & ~(R > B + 15)
        alpha = np.where(fillable, 1.0, alpha)
    if cut_y:
        alpha[:cut_y, :] = 0.0
    alpha = ndimage.gaussian_filter(alpha, 0.7)
    alpha = np.clip((alpha - 0.06) / 0.88, 0, 1)
    if cut_y:
        alpha[:cut_y - 2, :] = 0.0
    return (alpha * 255).round().astype(np.uint8), info


def recolor(a, mask, target):
    """Recoloreo de prueba: color destino escalado por luminancia."""
    lum = (0.299 * a[:, :, 0] + 0.587 * a[:, :, 1] + 0.114 * a[:, :, 2])
    t = np.array(target, float)
    shaded = np.clip(t[None, None, :] * (lum[:, :, None] / 170.0), 0, 255)
    m = (mask.astype(float) / 255.0)[:, :, None]
    return (a * (1 - m) + shaded * m).round().astype(np.uint8)


def qa(a, mask, info, cut_y=None):
    R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    m = mask > 127
    cov = m.mean()
    seed = ((B - R) > 32) & ((B - G) > 14)
    zone = np.zeros_like(seed)
    zone_top = max(info["top"], cut_y or 0)
    zone[max(0, zone_top - 20):, max(0, info["left"] - 40):info["right"] + 40] = True
    seed_zone = seed & zone
    missed = (seed_zone & ~m).sum() / max(seed_zone.sum(), 1)
    green = (G > R + 20) & (G > B + 10)
    brown = (R > B + 30) & (R > G + 10)
    sat = a.max(axis=2) - a.min(axis=2)
    # gris neutro = sombra/fondo; el brillo del tiesto es azul-grisáceo
    # (B-R 12-15) y no debe contar como sombra comida
    grey = (sat < 18) & (a.mean(axis=2) > 150) & ((B - R) < 8)
    f_green = (m & green).sum() / max(m.sum(), 1)
    f_brown = (m & brown).sum() / max(m.sum(), 1)
    f_grey = (m & grey).sum() / max(m.sum(), 1)
    # 80px sobre la semilla: el arco trasero del borde puede estar
    # ~50px por encima de la semilla azul fuerte (borde pálido) y es
    # tiesto legítimo; una fuga a flores azules estaría mucho más arriba.
    above = m[:max(0, info["top"] - 80)].sum() / max(m.sum(), 1)
    # recoloreo de prueba: azul residual dentro, fuera intacto
    resid = 0.0
    for t in TARGETS.values():
        rc = recolor(a, mask, t).astype(int)
        blue_res = (rc[:, :, 2] > rc[:, :, 0] + 25) & (mask > 230)
        resid = max(resid, blue_res.sum() / max((mask > 230).sum(), 1))
        outside = mask == 0
        assert (rc[outside] == a[outside]).all()
    reasons = []
    if not (0.025 <= cov <= 0.30):
        reasons.append(f"cobertura {cov:.3f}")
    if missed > 0.02:
        reasons.append(f"azul sin cubrir {missed:.3f}")
    if f_green > 0.006:
        reasons.append(f"verde {f_green:.4f}")
    if f_brown > 0.006:
        reasons.append(f"marrón {f_brown:.4f}")
    if f_grey > 0.012:
        reasons.append(f"gris/sombra {f_grey:.4f}")
    if above > 0.002:
        reasons.append(f"sobre tiesto {above:.4f}")
    if resid > 0.01:
        reasons.append(f"azul residual {resid:.4f}")
    metrics = dict(cov=cov, missed=missed, green=f_green, brown=f_brown,
                   grey=f_grey, above=above, resid=resid)
    return metrics, reasons


def best_mask(a, name):
    ov = OVERRIDES.get(name, {})
    attempts = [
        dict(lo=ov.get("lo", 0.22), hi=ov.get("hi", 0.75)),
        dict(lo=0.14, hi=0.62),                    # cubrir más azul
        dict(lo=0.32, hi=0.85, erode=1),           # menos falsos positivos
        dict(lo=0.18, hi=0.68, dilate=10),
    ]
    best = None
    for params in attempts:
        mask, info = make_mask(a, cut_y=ov.get("cut_y"), **params)
        metrics, reasons = qa(a, mask, info, cut_y=ov.get("cut_y"))
        penalty = (len(reasons) * 10 + metrics["missed"] * 3
                   + metrics["green"] * 5 + metrics["brown"] * 5
                   + metrics["grey"] * 2 + metrics["above"] * 5)
        if best is None or penalty < best[0]:
            best = (penalty, mask, info, metrics, reasons, params)
        if not reasons:
            break
    return best[1], best[2], best[3], best[4], best[5]


def contact_sheets(results):
    os.makedirs(QA_DIR, exist_ok=True)
    cell = 200
    cols = ["original"] + list(TARGETS)
    for ph in PHASES:
        for start in range(0, len(ALL), 10):
            group = ALL[start:start + 10]
            sheet = Image.new("RGB", (len(cols) * cell,
                                      len(group) * (cell + 18)), "white")
            d = ImageDraw.Draw(sheet)
            for row, slug in enumerate(group):
                a, mask = results[f"{slug}-{ph}"]
                imgs = [a] + [recolor(a, mask, t) for t in TARGETS.values()]
                for col, arr in enumerate(imgs):
                    im = Image.fromarray(arr.astype(np.uint8)).resize((cell, cell))
                    sheet.paste(im, (col * cell, row * (cell + 18)))
                d.text((4, row * (cell + 18) + cell + 2),
                       f"{slug}-{ph}", fill="black")
            sheet.save(os.path.join(
                QA_DIR, f"recolor-{ph}-{start // 10 + 1}.jpg"), quality=87)


def main():
    os.makedirs(QA_DIR, exist_ok=True)
    if "--no-convert" not in sys.argv:
        print("webp nuevas bytes:", convert_new())
    results, lines, fails = {}, [], []
    mask_bytes = 0
    for slug in ALL:
        for ph in PHASES:
            name = f"{slug}-{ph}"
            a = np.asarray(Image.open(
                os.path.join(IMG_DIR, name + ".webp")).convert("RGB")).astype(int)
            mask, info, metrics, reasons, params = best_mask(a, name)
            mask_bytes += write_webp_and_txt(
                Image.fromarray(mask, "L"),
                os.path.join(IMG_DIR, name + "-mask.webp"), quality=92)
            results[name] = (a, mask)
            status = "OK" if not reasons else "REVISAR: " + "; ".join(reasons)
            if reasons:
                fails.append(name)
            lines.append(
                f"{name:32s} {status:40s} cov={metrics['cov']:.3f} "
                f"missed={metrics['missed']:.4f} green={metrics['green']:.4f} "
                f"brown={metrics['brown']:.4f} grey={metrics['grey']:.4f} "
                f"above={metrics['above']:.4f} resid={metrics['resid']:.4f} "
                f"top={info['top']} ncomp={info['ncomp']} params={params}")
            print(lines[-1])
    contact_sheets(results)
    with open(os.path.join(QA_DIR, "report.txt"), "w") as f:
        f.write(f"mascaras: {len(results)}  OK: {len(results) - len(fails)}  "
                f"excepciones: {len(fails)}\n")
        f.write("excepciones: " + (", ".join(fails) or "ninguna") + "\n\n")
        f.write("\n".join(lines) + "\n")
    print("mask webp bytes:", mask_bytes)
    print("OK", len(results) - len(fails), "/", len(results), "fails:", fails)


if __name__ == "__main__":
    main()
