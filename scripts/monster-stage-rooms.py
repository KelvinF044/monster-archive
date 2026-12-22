#!/usr/bin/env python3
"""
Night version of the agency rooms, made by code from the painted rooms we already have.

Each room is lit again: the picture is treated as paint (albedo), a cold night light covers everything and
the lamps of the room add warm pools of light on top. Windows get a night sky and some lit windows across
the street. `building.tsx` cross-fades each room with its night version as the day goes by.

    python3 scripts/monster-stage-rooms.py [--only office,rest] [--write] [--out DIR] [--quality 60]

Without --write the pictures go to --out only (a contact sheet is easier to judge there).
Coordinates below are in 0..1 of each picture.
"""
import argparse
import os

import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOMS = os.path.join(HERE, "..", "public", "games", "monster-stage", "rooms")
WIDTH = 720

WARM = (1.0, 0.66, 0.33)
SOFT = (1.0, 0.77, 0.52)
COOL = (0.55, 0.72, 1.0)
PINK = (1.0, 0.45, 0.8)
LIME = (0.65, 1.0, 0.45)

# lamps: x, y, radius (of the width), strength, colour; the light falls from there.
# glow: x, y, radius, strength, colour; the lamp itself, added on top.
# window: polygons that look outside. lit: how many windows across the street are on (0..1).
ROOM = {
    "street": dict(ambient=(0.20, 0.20, 0.44), lamps=[(0.78, 0.40, 0.22, 1.5, WARM), (0.255, 0.70, 0.13, 1.3, WARM), (0.5, 0.95, 0.35, 0.5, PINK)],
                   glow=[(0.78, 0.365, 0.05, 1.0, WARM), (0.255, 0.68, 0.03, 1.0, WARM)], lit=0.75,
                   window=[[(0, 0.27), (0.17, 0.27), (0.31, 0.95), (0.31, 1), (0, 1)], [(0.38, 0.52), (0.62, 0.52), (0.62, 1), (0.38, 1)], [(0.69, 0.5), (0.85, 0.4), (0.86, 0.18), (1, 0.12), (1, 1), (0.69, 1)]], stars=46),
    "rest": dict(ambient=(0.34, 0.30, 0.55), lamps=[(0.655, 0.52, 0.24, 1.5, WARM), (0.45, 0.24, 0.30, 0.62, WARM), (0.51, 0.47, 0.17, 0.5, PINK)],
                 glow=[(0.655, 0.52, 0.055, 0.5, WARM)] + [(x, y, 0.013, 0.8, WARM) for x, y in ((0.305, 0.16), (0.33, 0.225), (0.375, 0.25), (0.42, 0.262), (0.47, 0.268), (0.52, 0.262), (0.57, 0.25), (0.62, 0.225), (0.66, 0.18), (0.70, 0.105), (0.74, 0.045))],
                 window=[[(0.743, 0.15), (1, -0.20), (1, 0.92), (0.743, 0.66)]], keep=1.0, lit=0.0),
    "studio": dict(ambient=(0.42, 0.38, 0.66), lamps=[(0.4, 0.5, 0.3, 0.6, COOL), (0.95, 0.35, 0.2, 0.7, PINK)],
                   glow=[(0.295, 0.5, 0.06, 0.25, COOL), (0.425, 0.5, 0.06, 0.25, COOL)], window=[]),
    "dorm": dict(ambient=(0.22, 0.25, 0.46), lamps=[(0.5, 0.52, 0.26, 1.0, WARM)], glow=[(0.5, 0.07, 0.03, 0.5, WARM)],
                 window=[[(0.665, 0.21), (0.735, 0.21), (0.735, 0.64), (0.665, 0.64)]], lit=0.0),
    "practice": dict(ambient=(0.24, 0.27, 0.46), lamps=[(0.325, 0.30, 0.34, 0.85, SOFT), (0.673, 0.30, 0.34, 0.85, SOFT), (0.33, 0.98, 0.24, 0.75, WARM), (0.67, 0.98, 0.24, 0.75, WARM)],
                     glow=[(0.325, 0.016, 0.035, 0.8, SOFT), (0.673, 0.016, 0.035, 0.8, SOFT), (0.375, 0.217, 0.02, 0.6, SOFT), (0.60, 0.217, 0.02, 0.6, SOFT), (0.4, 0.30, 0.014, 0.4, SOFT), (0.585, 0.30, 0.014, 0.4, SOFT), (0.036, 0.217, 0.02, 0.4, SOFT)], window=[]),
    "rap": dict(ambient=(0.30, 0.27, 0.56), lamps=[(0.93, 0.18, 0.30, 1.7, WARM), (0.45, 0.45, 0.42, 0.62, LIME), (0.3, 0.6, 0.3, 0.4, PINK)],
                glow=[(0.925, 0.16, 0.06, 0.9, WARM), (0.92, 0.55, 0.012, 0.6, COOL)], neon=0.42, window=[]),
    "vocal": dict(ambient=(0.27, 0.27, 0.52), lamps=[(0.48, 0.50, 0.30, 0.9, WARM), (0.47, 0.72, 0.17, 0.55, WARM), (0.85, 0.7, 0.2, 0.35, PINK)],
                  glow=[(0.485, 0.545, 0.09, 0.22, WARM)], window=[[(0.178, 0.27), (0.24, 0.31), (0.24, 0.80), (0.178, 0.82)]], lit=0.0),
    "office": dict(ambient=(0.21, 0.23, 0.43), lamps=[(0.345, 0.52, 0.20, 1.7, WARM), (0.45, 0.54, 0.13, 0.7, COOL), (0.46, 0.10, 0.26, 0.45, SOFT), (0.20, 0.40, 0.2, 0.35, WARM)],
                   glow=[(0.342, 0.475, 0.035, 0.9, WARM), (0.453, 0.53, 0.03, 0.45, COOL), (0.463, 0.066, 0.028, 0.5, SOFT)],
                   window=[[(0.655, 0.115), (1, -0.12), (1, 0.93), (0.655, 0.59)]], lit=0.72),
    "lobby": dict(ambient=(0.21, 0.25, 0.47), lamps=[(0.42, 0.33, 0.24, 1.0, WARM), (0.59, 0.33, 0.24, 1.0, WARM), (0.70, 0.62, 0.24, 0.7, WARM), (0.22, 0.8, 0.16, 0.5, WARM)],
                  glow=[(0.42, 0.257, 0.028, 0.7, WARM), (0.592, 0.257, 0.028, 0.7, WARM)],
                  window=[[(0.163, 0.05), (0.315, 0.22), (0.315, 0.72), (0.163, 0.84)]], lit=0.0),
    # The café after the works: pendant lamps over the table and a string of lights.
    "cafe": dict(ambient=(0.26, 0.25, 0.44), lamps=[(0.583, 0.42, 0.20, 0.9, WARM), (0.69, 0.42, 0.24, 1.0, WARM), (0.81, 0.40, 0.28, 1.1, WARM), (0.17, 0.30, 0.34, 0.8, SOFT), (0.68, 0.70, 0.30, 0.8, WARM), (0.2, 0.62, 0.2, 0.6, WARM)],
                 glow=[(0.583, 0.27, 0.05, 0.4, SOFT), (0.69, 0.24, 0.06, 0.4, SOFT), (0.81, 0.20, 0.07, 0.4, SOFT)] + [(x, y, 0.022, 0.4, SOFT) for x, y in [(0.037, 0.1), (0.125, 0.145), (0.21, 0.167), (0.3, 0.17), (0.39, 0.17), (0.48, 0.176), (0.57, 0.155), (0.71, 0.118), (0.86, 0.11), (0.96, 0.073)]], window=[]),
}


def polygon(shape, points):
    """Soft-edged mask of a polygon."""
    from PIL import ImageDraw
    h, w = shape
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).polygon([(x * w, y * h) for x, y in points], fill=255)
    return np.asarray(m, np.float32) / 255


def fall(shape, x, y, r):
    """Light falling off from a point; the reach is a little longer downwards, like a lamp."""
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dy = yy - y * h
    dy = np.where(dy > 0, dy * 0.82, dy)
    d2 = ((xx - x * w) ** 2 + dy ** 2) / (r * w) ** 2
    return 1 / (1 + 1.6 * d2) ** 2


def relight(name, cfg, img):
    paint = (np.asarray(img, np.float32) / 255) ** 2.2
    shape = paint.shape[:2]
    rng = np.random.default_rng(sum(map(ord, name)))
    light = np.zeros_like(paint) + np.array(cfg["ambient"], np.float32) ** 1.4 * np.array([0.82, 0.9, 1.12], np.float32)
    for x, y, r, s, c in cfg["lamps"]:
        light += (fall(shape, x, y, r) * s * 0.95)[..., None] * np.array(c, np.float32)
    out = paint * light

    lum = paint.mean(2)
    if cfg.get("neon"):  # bright saturated paint keeps glowing under the cold light
        sat = paint.max(2) - paint.min(2)
        out += paint * (np.clip(sat * 1.6 - 0.35, 0, 1) * cfg["neon"])[..., None]

    look = np.zeros(shape, np.float32)
    for poly in cfg["window"]:
        look = np.maximum(look, polygon(shape, poly))
    if name == "street":
        # Sky: everything bright above the roofs.
        h = shape[0]
        parts, _ = nd.label(paint[..., 2] > 0.235)
        sky = nd.binary_closing(np.isin(parts, np.unique(parts[0])[1:]), iterations=2)
        sky = nd.gaussian_filter(sky.astype(np.float32), 0.8)
        ramp = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
        night = (np.array([0.012, 0.016, 0.075]) * (1 - ramp) + np.array([0.10, 0.045, 0.19]) * ramp).astype(np.float32)
        cloud = (nd.gaussian_filter(lum, 2) / 0.45)[..., None]
        out = out * (1 - sky[..., None]) + night * (0.55 + 0.55 * cloud) * sky[..., None]
        for _ in range(cfg["stars"]):
            sx, sy = rng.integers(4, shape[1] - 4), int(rng.random() ** 1.6 * h * 0.5)
            if sky[sy, sx] > 0.9:
                out[sy, sx] += rng.uniform(0.35, 0.9)
    elif cfg["window"] and not cfg.get("keep"):
        # The world outside: deep blue, only the drawing stays.
        glass = paint * np.array([0.05, 0.085, 0.24], np.float32) + np.array([0.004, 0.007, 0.03], np.float32)
        frame = nd.gaussian_filter((paint[..., 0] > paint[..., 2] * 1.12).astype(np.float32), 0.8) if name == "office" else 0
        m = (look * (1 - np.clip(frame * 1.3, 0, 1)))[..., None]
        out = out * (1 - m) + glass * m
    elif cfg.get("keep"):
        m = nd.gaussian_filter(rest_glass(np.asarray(img, np.float32) / 255).astype(np.float32), 0.6)[..., None]
        out = out * (1 - m) + paint * 0.8 * m

    if cfg.get("lit"):
        # Small dark cells of the drawing are windows: some of them have somebody home.
        soft = nd.gaussian_filter(lum, 6)
        cells, n = nd.label((lum < soft * 0.8) & (look > 0.5))
        lo, hi = (5, 90) if name == "office" else (12, 420)
        for i, box in enumerate(nd.find_objects(cells), 1):
            part = cells[box] == i
            bh, bw = part.shape
            if not lo <= part.sum() <= hi or bh > bw * 3.4 or bw > bh * 2.6 or part.mean() < 0.42 or rng.random() > cfg["lit"]:
                continue
            tone = np.array([1.0, 0.62, 0.25] if rng.random() < 0.8 else [0.6, 0.72, 1.0], np.float32) * rng.uniform(0.45, 0.95)
            out[box] = np.where(part[..., None], tone, out[box])
        warm = nd.gaussian_filter(np.where((out.max(2) > 0.4)[..., None] & (look > 0.5)[..., None], out, 0), (5, 5, 0))
        out += warm * 0.55

    for x, y, r, s, c in cfg["glow"]:
        g = fall(shape, x, y, r)
        out += (np.clip(g * 1.06 - 0.06, 0, 1) * s * 0.7)[..., None] * np.array(c, np.float32)
    out = out / (1 + 0.18 * out)  # soft shoulder: lamps never burn out
    return Image.fromarray((np.clip(out, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8))


# Leaves of the plant in front of the rest room window.
PLANT = [[(0.938, 0.572), (0.938, 0.487), (0.965, 0.438), (1.005, 0.418), (1.005, 0.572)],
         [(0.945, 0.568), (1.005, 0.56), (1.005, 0.689), (0.901, 0.689), (0.912, 0.623), (0.931, 0.612), (0.938, 0.58)]]


def rest_glass(a):
    """The panes of the rest room window: anything blue that is not a leaf (greener) or a frame (pink)."""
    shape = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    look = polygon(shape, ROOM["rest"]["window"][0]) > 0.5
    leaf = np.maximum(*[polygon(shape, p) for p in PLANT]) > 0.5
    return look & (((b > r * 1.35 + 0.02) & (g < b * np.where(leaf, 0.6, 0.69))) | ((b > r * 1.35) & (b > 0.72) & ~leaf))


def daylight(img):
    """The rest room was painted at night: same picture with an afternoon outside the window."""
    a = np.asarray(img, np.float32) / 255
    shape = a.shape[:2]
    lum = a.mean(2)
    glass = rest_glass(a)
    # The night sky is the big flat dark part; the houses in front of it are lighter.
    core = nd.binary_opening(glass & (lum < 0.215), iterations=2)
    sky = nd.binary_dilation(core, iterations=3, mask=glass & (lum < 0.235))
    ramp = np.linspace(0, 1, shape[0], dtype=np.float32)[:, None, None] * 1.5
    air = np.array([0.55, 0.79, 0.99]) * (1 - ramp).clip(0, 1) + np.array([1.0, 0.90, 0.84]) * ramp.clip(0, 1)
    wall = np.clip((lum - 0.05) / 0.36, 0, 1)[..., None] ** 0.7
    house = np.array([0.34, 0.36, 0.55]) * (1 - wall) + np.array([0.93, 0.80, 0.80]) * wall
    soft = nd.gaussian_filter(sky.astype(np.float32), 0.6)[..., None]
    day = house * (1 - soft) + air * soft
    blue = nd.gaussian_filter(glass.astype(np.float32), 0.6)[..., None]
    room = a * 1.03 + np.array([0.025, 0.018, 0.0])
    return Image.fromarray((np.clip(room * (1 - blue) + day * blue, 0, 1) * 255 + 0.5).astype(np.uint8))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--only", default="")
    p.add_argument("--write", action="store_true")
    p.add_argument("--out", default="/tmp/rooms")
    p.add_argument("--quality", type=int, default=60)
    o = p.parse_args()
    os.makedirs(o.out, exist_ok=True)
    total = 0
    for name in [n for n in (o.only.split(",") if o.only else ROOM) if n]:
        img = Image.open(os.path.join(ROOMS, name + ".webp")).convert("RGB")
        img = img.resize((WIDTH, round(WIDTH * img.height / img.width)), Image.LANCZOS)
        made = [(name + "-night", relight(name, ROOM[name], img))]
        if name == "rest":
            made.append(("rest-day", daylight(img)))
        for n, pic in made:
            pic.save(os.path.join(o.out, n + ".png"))
            if o.write:
                f = os.path.join(ROOMS, n + ".webp")
                pic.save(f, quality=o.quality, method=6)
                total += os.path.getsize(f)
    if o.write:
        print(f"written, {total / 1024:.0f} KB in all")


if __name__ == "__main__":
    main()
