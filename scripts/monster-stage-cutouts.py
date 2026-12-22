#!/usr/bin/env python3
"""
Monster Stage: clean transparent cutouts from the portrait illustrations.

The first cutouts kept bits of the pale-purple background between the strands of hair and a white
halo around the shoulders. The portraits in faces/ have a very smooth background, so we can model it,
take it out everywhere (also inside the hair) and un-mix its colour from the edges.

    python3 scripts/monster-stage-cutouts.py [--only f01,f02] [--debug /tmp/folder]

Reads  public/games/monster-stage/faces/*.webp     (448x608)
Uses   public/games/monster-stage/cutouts/*.webp   (only as a hint of where the background is)
Writes public/games/monster-stage/cutouts/*.webp   (448x608, transparent)
Needs numpy, scipy and Pillow (tools for whoever edits the art, not for the site).
"""
import argparse
import glob
import os

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "games", "monster-stage")

# Face of each portrait: centre x, centre y, chin y (in pixels of the 448x608 picture). Eyes and teeth
# can have the same colour as the background, so nothing is taken out of the face.
FACE = {
    "f01": (222, 215, 322), "f02": (232, 210, 320), "f03": (224, 185, 270), "f04": (221, 200, 292), "f05": (225, 182, 255),
    "f06": (222, 292, 430), "f07": (199, 227, 340), "f08": (216, 372, 475), "f09": (225, 215, 332), "f10": (212, 215, 308),
    "f11": (224, 215, 312), "f12": (216, 240, 370), "f13": (225, 282, 397), "f14": (224, 257, 338), "f15": (229, 202, 285),
    "f16": (221, 212, 315), "f17": (215, 190, 282), "f18": (227, 235, 325), "f19": (234, 195, 298), "f20": (236, 225, 365),
    "f21": (220, 242, 385), "f22": (220, 222, 340), "f23": (209, 242, 380), "f24": (221, 232, 305), "f25": (205, 220, 325),
    "f26": (224, 190, 268), "f27": (214, 250, 385), "f28": (216, 190, 305), "f29": (232, 237, 335), "f30": (217, 212, 300),
    "f31": (229, 262, 352), "f32": (221, 262, 380), "f33": (196, 213, 300), "mentor": (230, 185, 297), "t-dance": (213, 336, 448),
    "t-rap": (222, 130, 210), "t-vocal": (222, 190, 285),
}
# Pale clothes (close to the background colour): the middle of the picture under the chin is protected.
PALE = {"f01", "f02", "f07", "f09", "f10", "f11", "f12", "f13", "f28", "f29", "f30", "f31", "f32", "f33", "mentor", "t-rap"}
# More protected boxes (x0, y0, x1, y1): clothes and accessories.
CLOTHES = {
    "f01": [(90, 330, 448, 608), (320, 285, 448, 400), (90, 285, 130, 400)], "f02": [(30, 400, 448, 608)], "f07": [(90, 330, 345, 608)], "f28": [(12, 372, 448, 608)],
    "f29": [(20, 400, 430, 608)], "f30": [(130, 340, 448, 608), (20, 440, 448, 608)], "f31": [(20, 400, 400, 608)],
    "f32": [(20, 460, 448, 608), (120, 400, 340, 608)], "f33": [(165, 330, 448, 608)], "t-dance": [(0, 200, 448, 608)], "f22": [(60, 330, 448, 608)],
}
# Shapes that are always clothes (polygons), for the few places where the outline has a gap.
WALL = {
    "f28": [[(300, 372), (376, 372), (428, 432), (447, 500), (448, 608), (300, 608)]], "f07": [[(290, 395), (350, 395), (380, 470), (400, 608), (290, 608)]],
    "f22": [[(160, 345), (96, 420), (66, 478), (58, 608), (300, 608)]], "f15": [[(180, 290), (300, 290), (300, 390), (180, 390)]],
    "f30": [[(180, 292), (292, 292), (292, 420), (180, 420)]], "f02": [[(70, 430), (32, 500), (18, 608), (448, 608), (446, 480), (380, 440)]],
    "f32": [[(44, 452), (15, 520), (6, 608), (448, 608), (440, 475), (400, 460)]],
}
# No loose hair below the shoulders: the edge of the sweater stays crisp.
CRISP = {"f03", "f04", "f05", "f12", "f13", "f14", "f18", "f19", "t-vocal", "mentor", "t-rap", "f24", "f26"}
# Dark clothes and red hair: anything pale and thin at the edge is background.
RED = {"f24", "f25", "f26"}
# The picture border below this height is clothes, not background (left, right).
EDGE = {"f28": (400, 430), "f32": (430, 440), "f02": (540, 460), "f01": (520, 540), "f30": (460, 440), "t-dance": (420, 420), "f29": (560, 560), "f22": (330, 330)}
# Points of background the rules miss: everything of that colour around the point goes.
DROP: dict[str, list[tuple[int, int]]] = {
    "f06": [(120, 380), (150, 406), (142, 466), (379, 457), (399, 499), (102, 334)],
    "f12": [(121, 268)], "f11": [(112, 352)], "f19": [(76, 350)], "f20": [(406, 395)], "f21": [(310, 422)], "f27": [(416, 470)],
    "f30": [(367, 322)], "f33": [(118, 370), (118, 470)], "t-vocal": [(134, 325)], "mentor": [(356, 336), (345, 346)],
    "f15": [(445, 564), (445, 503), (432, 490), (429, 525)], "f17": [(418, 470)], "f26": [(443, 604)],
    "f16": [(6, 525), (445, 513), (443, 481), (436, 430), (9, 487), (54, 201), (434, 469), (443, 542), (395, 209), (445, 447)],
    "t-rap": [(443, 595), (6, 595), (1, 561)],
}
# Per picture: how far from the background colour still counts as background.
TOL: dict[str, float] = {}


def protected(name, h, w):
    y, x = np.mgrid[0:h, 0:w]
    cx, cy, chin = FACE[name]
    ry = (chin - cy) * 1.0
    mask = ((x - cx) / (ry * 0.78)) ** 2 + ((y - cy) / ry) ** 2 < 1
    if name in PALE:
        mask |= (x > w * 0.24) & (x < w * 0.76) & (y > chin + 26)
    for x0, y0, x1, y1 in CLOTHES.get(name, []):
        mask |= (x >= x0) & (x < x1) & (y >= y0) & (y < y1)
    return mask


def poly(h, w, deg=4):
    y, x = np.mgrid[0:h, 0:w]
    x = x / w * 2 - 1
    y = y / h * 2 - 1
    return np.stack([x**i * y**j for i in range(deg + 1) for j in range(deg + 1 - i)], -1)


def fit_background(img, seed):
    """Smooth background colour everywhere, from the seed pixels (robust to wrong seeds)."""
    h, w, _ = img.shape
    basis = poly(h, w)
    m = seed.copy()
    for _ in range(12):
        a, b = basis[m], img[m]
        coef, *_ = np.linalg.lstsq(a[::3], b[::3], rcond=None)
        res = np.abs(basis @ coef - img).max(-1)
        lim = max(6, np.percentile(res[seed], 70) * 1.6)
        m = seed & (res < lim)
    return basis @ coef


def local_background(img, region, fallback, sigmas=(4, 10, 24)):
    """Refine the model with the real background nearby (normalised blur, small to large)."""
    out = fallback.copy()
    for s in reversed(sigmas):
        wgt = ndi.gaussian_filter(region.astype(float), s)
        acc = np.stack([ndi.gaussian_filter(img[..., c] * region, s) for c in range(3)], -1)
        t = np.clip(wgt / 0.08, 0, 1)[..., None]
        out = out * (1 - t) + (acc / np.maximum(wgt, 1e-6)[..., None]) * t
    return out


def connected(mask, seed):
    lab, _ = ndi.label(mask)
    ids = np.unique(lab[seed & mask])
    return np.isin(lab, ids[ids > 0])


def cut(name, debug=None):
    img = np.asarray(Image.open(f"{ROOT}/faces/{name}.webp").convert("RGB")).astype(float)
    h, w, _ = img.shape
    old = np.asarray(Image.open(f"{ROOT}/cutouts/{name}.webp").convert("RGBA").resize((w, h), Image.BILINEAR))[..., 3]
    tol = TOL.get(name, 15)
    safe = protected(name, h, w)
    sm = np.stack([ndi.gaussian_filter(img[..., c], 0.6) for c in range(3)], -1)
    r, g, b = sm[..., 0], sm[..., 1], sm[..., 2]
    # Every background is grey, white or some purple: green, yellow, red and dark things never are.
    hue = (g <= r + 7) & (g <= b + 4) & (b >= r - 26) & (sm.mean(-1) > 78)
    flat = np.stack([ndi.gaussian_gradient_magnitude(img[..., c], 1.2) for c in range(3)], -1).max(-1) < 5
    seed = ndi.binary_erosion(old < 8, iterations=7, border_value=1) & hue & flat

    wall = Image.new("L", (w, h), 0)
    for shape in WALL.get(name, []):
        ImageDraw.Draw(wall).polygon(shape, fill=1)
    wall = np.asarray(wall) > 0
    hue &= ~wall

    border = np.zeros((h, w), bool)
    left, right = EDGE.get(name, (h, h))
    border[:3], border[:left, :3], border[:right, -3:] = True, True, True
    if name == "f22":  # a purple panel on white paper: both are background
        pale = hue & (sm.mean(-1) > 140) & (b >= r - 3)
        region = connected(ndi.binary_closing(pale, iterations=2), border & pale)
        bg = img.copy()
    else:
        bg = fit_background(img, seed)
        dist = np.abs(sm - bg).max(-1)
        region = connected((dist < tol) & hue, (border & flat) | (seed & (dist < tol)))
    for _ in range(9):
        core = ndi.binary_erosion(region, iterations=2, border_value=1)
        bg = local_background(img, core, bg)
        dist = np.abs(sm - bg).max(-1)
        corner = border & flat & hue & (dist < tol * 2.2)
        region = region | connected((dist < tol) & hue, region | corner)

    # Background seen through the hair: enclosed areas with the same colour.
    lab, n = ndi.label((dist < tol * 0.95) & hue & ~region)
    holes = np.zeros((h, w), bool)
    info = []
    for i, box in enumerate(ndi.find_objects(lab), 1):
        part = lab[box] == i
        area = int(part.sum())
        if area < 8 or (part & safe[box]).sum() > area * 0.4:
            continue
        any_pt = np.argwhere(part)[area // 2]
        info.append((i, area, (int(any_pt[1] + box[1].start), int(any_pt[0] + box[0].start))))
        holes[box] |= part
    for x, y in DROP.get(name, []):
        near = (np.abs(sm - sm[y, x]).max(-1) < 24) & hue
        pt = np.zeros((h, w), bool)
        pt[max(0, y - 2):y + 3, max(0, x - 2):x + 3] = True
        holes |= connected(near, pt)
    region |= holes
    bg = local_background(img, ndi.binary_erosion(region, iterations=1, border_value=1), bg, (3, 8))
    # What was dropped inside a protected area is background again for the edges.
    safe &= ~ndi.binary_dilation(region, iterations=5)

    # White rim drawn between the outline and the background: peel light, grey pixels touching the background.
    lum = sm.mean(-1)
    pale = (lum > 205) & (sm.max(-1) - sm.min(-1) < 46)
    peel = region.copy()
    for _ in range(4):
        peel |= ndi.binary_dilation(peel) & pale
    # Only thin rims: anything thicker than the peel is a real white shape (a shirt, a hoodie).
    thick = ndi.binary_opening(pale & ~region, iterations=4)
    region = (peel & ~ndi.binary_dilation(thick, iterations=4) & ~safe) | region

    # Alpha of the edge pixels: mix of background and the strongest foreground colour nearby.
    raw = np.sqrt(((img - bg) ** 2).sum(-1))
    k = 2
    best = np.zeros((h, w)) - 1
    fg = img.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            if dy * dy + dx * dx > k * k + 1:
                continue
            d = np.roll(raw, (dy, dx), (0, 1))
            better = d > best
            best = np.where(better, d, best)
            fg = np.where(better[..., None], np.roll(img, (dy, dx), (0, 1)), fg)
    a = ((img - bg) * (fg - bg)).sum(-1) / np.maximum(((fg - bg) ** 2).sum(-1), 1)
    # How well the pixel is explained by that mix: a white collar next to a dark line is not background.
    off = np.sqrt(((img - (bg + np.clip(a, 0, 1)[..., None] * (fg - bg))) ** 2).sum(-1))
    a = np.clip((a - 0.07) / 0.86, 0, 1)
    edge = ndi.binary_dilation(region, iterations=2) & ~region
    near = ndi.binary_dilation(region, iterations=7) & ~region & ~safe & (off < 17)
    if name in CRISP:
        near[FACE[name][2] + 45:] = False
    inside = region & ndi.binary_dilation(~region, iterations=16)
    strong = best > 34
    alpha = np.where(region, 0, 1.0)
    soft = edge | near | inside
    alpha = np.where(soft & strong, a, alpha)
    alpha = np.where(region & ~strong, 0, alpha)
    # Un-mix the background from the half-transparent pixels.
    col = np.where((soft & (alpha > 0.02))[..., None], (img - (1 - alpha)[..., None] * bg) / np.maximum(alpha, 0.12)[..., None], img)
    col = np.clip(col, 0, 255)
    # Slivers of white between two strands: paint them with the hair (or cloth) next to them.
    white = (col.mean(-1) > (165 if name in RED else 212 if name in CRISP else 190)) & (col.max(-1) - col.min(-1) < (75 if name in RED else 36)) & (alpha > 0.03) & ~safe & ~wall
    depth = 4 if name == "f33" else 3
    white &= ~ndi.binary_dilation(ndi.binary_opening(white, iterations=depth), iterations=depth + 1)
    white &= ndi.binary_dilation(region, iterations=11)
    source = (alpha > 0.7) & ~ndi.binary_dilation(white, iterations=1)
    pick = ndi.distance_transform_edt(~source, return_distances=False, return_indices=True)
    col = np.where(white[..., None], col[pick[0], pick[1]] * 0.8, col)
    # Loose specks.
    lab, n = ndi.label(alpha > 0.25)
    if n:
        sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
        small = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s < 110])
        alpha = np.where(ndi.binary_dilation(small, iterations=2) & (alpha < 1.01) & ~np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 110]), 0, alpha)
    # Smooth the edge: single half-transparent pixels would glitter when the stage lights the outline.
    rim = ndi.binary_dilation(alpha < 0.95, iterations=1) & ndi.binary_dilation(alpha > 0.05, iterations=1)
    alpha = np.where(rim, np.clip(ndi.gaussian_filter(alpha, 0.62) * 1.12 - 0.05, 0, 1), alpha)
    # Colour under fully transparent pixels: nearest visible one, so scaling never brings a halo back.
    idx = ndi.distance_transform_edt(alpha < 0.5, return_distances=False, return_indices=True)
    col = np.where((alpha < 0.3)[..., None], col[idx[0], idx[1]], col)

    out = Image.fromarray(np.dstack([col, alpha * 255]).round().astype(np.uint8), "RGBA")
    if debug:
        os.makedirs(debug, exist_ok=True)
        base = Image.fromarray(img.astype(np.uint8))
        d = np.asarray(base).copy()
        d[region] = (0, 255, 0)
        d[holes] = (255, 255, 0)
        im = Image.fromarray(d)
        dr = ImageDraw.Draw(im)
        for _, area, pt in info:
            if area >= 14:
                dr.text(pt, f"{pt[0]},{pt[1]}", fill=(255, 0, 0))
        d2 = np.zeros((h, w, 4), np.uint8)
        d2[safe] = (0, 90, 255, 60)
        im = Image.alpha_composite(im.convert("RGBA"), Image.fromarray(d2, "RGBA"))
        im.save(f"{debug}/{name}-mask.png")
        out.save(f"{debug}/{name}.png")
    return out


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--only", default="")
    p.add_argument("--debug", default="")
    p.add_argument("--write", action="store_true", help="overwrite the cutouts (without it, only --debug files)")
    p.add_argument("--quality", type=int, default=64)
    args = p.parse_args()
    names = args.only.split(",") if args.only else sorted(os.path.basename(f)[:-5] for f in glob.glob(f"{ROOT}/cutouts/*.webp"))
    for n in names:
        res = cut(n, args.debug or None)
        if args.write:
            path = f"{ROOT}/cutouts/{n}.webp"
            res.save(path, quality=args.quality, method=6, alpha_quality=50)
            print(n, os.path.getsize(path) // 1024, "KB")
