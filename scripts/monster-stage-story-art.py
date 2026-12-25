#!/usr/bin/env python3
"""
Monster Stage: art of the story of Fase 2 (package 5). No new painting, only pictures that the game already has:

  - NOCTYRA walking in the corridor: the five of bg/noctyra.webp without the sky, and the one who speaks alone.
  - two people of the scenes, from the same tool as the fans of the autograph table (monster-stage-fans.py).
  - bg/sunrise.webp without the two streaks of light that left the sun: never a sun with rays (guia-visual.md).
  - bg/snowset.webp lighter to download, and bg/s/ versions for cards.

    python3 scripts/monster-stage-story-art.py [--sheet /tmp/story.jpg] [--write]

Needs numpy, scipy and Pillow (tools for whoever edits the art, not for the site).
"""
import argparse
import importlib.util
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "public", "games", "monster-stage")
opened = lambda name: Image.open(os.path.join(ROOT, name))

# Points of the sky, also between the five.
SKY = [(20, 300), (1320, 300), (680, 60), (400, 60), (600, 400), (560, 600), (580, 440), (745, 620), (960, 620), (1250, 430), (560, 650), (400, 330), (395, 640), (840, 420), (990, 420), (760, 470), (590, 340), (1240, 420), (955, 650), (790, 400), (385, 680),
       (1255, 440), (1190, 690), (430, 380), (445, 370), (385, 700), (378, 690), (830, 390), (860, 370), (845, 350), (990, 330), (1000, 300), (985, 440), (980, 350), (1000, 440), (948, 540), (400, 720), (380, 740), (1150, 660), (1215, 650), (755, 520), (740, 310),
       (390, 410), (232, 330), (945, 290), (965, 250), (990, 370), (985, 390), (1140, 650), (1205, 640), (996, 385), (995, 395), (999, 375), (1163, 675), (1160, 668), (1195, 645), (1200, 650), (405, 650), (410, 660), (735, 320), (733, 330)]
# The one who speaks: around her, leaving out the braid beside her.
LEAD = [(1010, 108), (1275, 108), (1275, 700), (1200, 768), (978, 768), (978, 700), (958, 660), (955, 560), (972, 470), (970, 420), (975, 350), (990, 290), (993, 235), (982, 200), (985, 155)]


def noctyra():
    im = opened("bg/noctyra.webp").convert("RGB")
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    yy, xx = np.mgrid[0:h, 0:w]
    sky = (b > r + 42) & (b > g + 18)
    # The denim of two dresses touches the sky: there, only what is smooth is sky.
    f = b.astype(float)
    rough = np.sqrt(np.maximum(0, nd.uniform_filter(f * f, 5) - nd.uniform_filter(f, 5) ** 2))
    smooth = nd.binary_dilation(nd.binary_opening(sky & (rough < 5), iterations=2), iterations=5, mask=sky)
    dress = ((xx > 400) & (xx < 480) & (yy > 395)) | ((xx > 470) & (xx < 560) & (yy > 330) & (yy < 430)) | ((xx > 584) & (xx < 670) & (yy > 400)) | ((xx > 655) & (xx < 745) & (yy > 330) & (yy < 430))
    mist = (b > r + 14) & (r > 70) & (((xx < 150) & (yy > 400)) | ((xx > 1215) & (yy > 380)))
    moon = (((xx - 680) / 152) ** 2 + ((yy - 170) / 152) ** 2 < 1) & (r > 95) & (g > 90) & (yy < 215) & (abs(r - b) < 75) & ~((xx > 588) & (xx < 720) & (yy > 195))
    halo = (yy < 175) & (xx > 500) & (xx < 860) & (b > r + 8) & (r > 40)
    parts, _ = nd.label(np.where(dress, smooth, sky) | mist | moon | halo)
    keep = {parts[y, x] for x, y in SKY} | set(parts[0]) | set(parts[:, 0]) | set(parts[:, -1])
    out = np.isin(parts, list(keep - {0})) | ((yy > 690) & (xx > 1172) & (b > r + 14) & (r > 60))
    figures, n = nd.label(~out)
    big = figures == 1 + int(np.argmax(nd.sum(~out, figures, range(1, n + 1))))
    alpha = np.clip(nd.gaussian_filter(nd.binary_erosion(big, iterations=1, border_value=1).astype(float), 0.8) * 255, 0, 255)
    five = Image.fromarray(np.dstack([a, alpha]).astype(np.uint8), "RGBA").crop((80, 90, 1280, 768))
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon(LEAD, fill=255)
    hers = alpha * (np.asarray(mask) > 0)
    figures, n = nd.label(hers > 40)
    hers *= figures == 1 + int(np.argmax(nd.sum(hers > 40, figures, range(1, n + 1))))
    lead = Image.fromarray(np.dstack([a, hers]).astype(np.uint8), "RGBA").crop((886, 100, 1334, 708))
    return five.resize((800, 452), Image.LANCZOS), lead


# Same rules as FANS: the representative of the distributor, and the first fan (without the mirror, so she is not one of the line of the bookstore).
PEOPLE = {
    "rep": ("staff/wi-danbi-cut", False, [
        ((70, 0, 330, 265), 0, 360, 0, 0.35, 0.02, 0.42, (176, 138, 88), 0.16),
        ((0, 0, 999, 999), 200, 235, 0.55, 1, 0.12, 1, (150, 74, 128), 0.52),
        ((90, 392, 312, 520), 200, 260, 0.02, 0.3, 0.35, 0.75, (74, 128, 226), 0.62),
    ], None),
    "first": ("staff/heo-miran-cut", False, [
        ((110, 0, 360, 300), 0, 30, 0.2, 0.62, 0.05, 0.56, (170, 84, 44), 0.36),
        ("turn", (0, 245, 472, 606), 150, [(190, 230, 290, 370)]),
    ], None),
}


def people():
    spec = importlib.util.spec_from_file_location("fans", os.path.join(HERE, "monster-stage-fans.py"))
    fans = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(fans)
    fans.FANS.update(PEOPLE)
    out = {}
    for name in PEOPLE:
        # In the frame of the other people of the scenes (448 x 608), standing on its bottom line.
        im, page = fans.paint(name), Image.new("RGBA", (448, 608), (0, 0, 0, 0))
        page.paste(im, ((448 - im.width) // 2, 608 - im.height))
        out[name] = page
    return out


STREAKS = [[(236, 341), (278, 282), (292, 291), (250, 349)], [(368, 290), (380, 282), (430, 344), (417, 354)]]


def sunrise():
    im = opened("bg/sunrise.webp").convert("RGB")
    mask = Image.new("L", im.size, 0)
    for q in STREAKS:
        ImageDraw.Draw(mask).polygon(q, fill=255)
    m = nd.binary_dilation(np.asarray(mask) > 0, iterations=1)
    a = np.asarray(im).astype(float)
    # Every point under a streak takes the picture beside it, half from the left and half from the right.
    left, right = np.roll(a, 15, 1), np.roll(a, -15, 1)
    k = nd.gaussian_filter(m.astype(float), 1.6)[..., None]
    return Image.fromarray((a * (1 - k) + np.where(np.roll(m, 15, 1)[..., None], right, np.where(np.roll(m, -15, 1)[..., None], left, left * 0.5 + right * 0.5)) * k).astype(np.uint8))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--sheet")
    ap.add_argument("--write", action="store_true")
    o = ap.parse_args()
    five, lead = noctyra()
    who, sky = people(), sunrise()
    if o.sheet:
        page = Image.new("RGB", (1700, 1200), (200, 90, 200))
        page.paste(five, (0, 0), five)
        for i, p in enumerate([lead, *who.values()]):
            page.paste(p, (i * 470, 580), p)
        page.paste(sky.crop((150, 180, 560, 420)), (1040, 100))
        page.save(o.sheet, quality=90)
    if o.write:
        cut = dict(quality=82, method=6)
        five.save(os.path.join(ROOT, "guests", "noctyra-cut.webp"), **cut)
        lead.save(os.path.join(ROOT, "guests", "noctyra-lead.webp"), **cut)
        for name, p in who.items():
            p.save(os.path.join(ROOT, "guests", f"story-{name}.webp"), **cut)
        sky.save(os.path.join(ROOT, "bg", "sunrise.webp"), quality=86, method=6)
        snow = opened("bg/snowset.webp").convert("RGB")
        snow.save(os.path.join(ROOT, "bg", "snowset.webp"), quality=70, method=6)
        for name in ("meeting", "christmas", "snowset", "sewing", "seollal", "corridor", "offstage"):
            opened(f"bg/{name}.webp").convert("RGB").resize((480, 274), Image.LANCZOS).save(os.path.join(ROOT, "bg", "s", f"{name}.webp"), quality=80, method=6)
