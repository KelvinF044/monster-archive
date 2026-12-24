#!/usr/bin/env python3
"""
Monster Stage: the fans at the autograph table (Fase 2, package 4). No new painting: people of the game that already
exist, in the mirror, with other hair and other clothes. A face of the team in new colours is somebody else.

    python3 scripts/monster-stage-fans.py [--sheet /tmp/fans.jpg] [--write]

Reads  public/games/monster-stage/{staff,cutouts,guests}
Writes public/games/monster-stage/guests/fan-<name>.webp (transparent, same size as the original)

A rule paints one flat colour again (its last item: boxes that it leaves alone, like a neck or a hand): where it is (box in the original picture), which colours it takes (hue in degrees,
saturation, value) and the new colour with the value of the old one that it stands for. Lines and shadows keep their depth.
Needs numpy and Pillow (tools for whoever edits the art, not for the site).
"""
import argparse
import os

import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "games", "monster-stage")
STAR = [(0, -8.5), (2.3, -3.2), (8, -2.7), (3.7, 1.1), (5, 6.9), (0, 3.9), (-5, 6.9), (-3.7, 1.1), (-8, -2.7), (-2.3, -3.2)]
ALL = (0, 0, 999, 999)


def hsv(rgb):
    r, g, b = (rgb[..., i] for i in range(3))
    v, low = rgb.max(-1), rgb.min(-1)
    d = v - low + 1e-6
    h = np.where(v == r, ((g - b) / d) % 6, np.where(v == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, d / (v + 1e-6), v


def album(im, box, tilt, colour):
    """An album in the hands: a square with our star."""
    x0, y0, x1, y1 = box
    k = 3
    w, h = (x1 - x0) * k, (y1 - y0) * k
    card = Image.new("RGBA", (w + 60, h + 60), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rounded_rectangle((30, 30, 30 + w, 30 + h), 14, fill=(22, 12, 40, 255))
    d.rounded_rectangle((39, 39, 21 + w, 21 + h), 8, fill=colour)
    d.polygon([(39, 39), (39 + w * 0.45, 39), (39, 39 + h * 0.6)], fill=tuple(min(255, c + 26) for c in colour[:3]) + (255,))
    s, cx, cy = min(w, h) / 24, 30 + w / 2, 30 + h / 2
    pts = [(cx + x * s, cy + y * s) for x, y in STAR]
    d.polygon(pts, fill=(255, 255, 255, 255))
    d.line(pts + pts[:2], fill=(22, 12, 40, 255), width=7, joint="curve")
    card = card.rotate(tilt, expand=True, resample=Image.BICUBIC).resize((int((w + 60) / k), int((h + 60) / k)), Image.LANCZOS)
    im.alpha_composite(card, (x0 - 10, y0 - 10))


# name: file, mirror, rules [(box, hue from, hue to, sat from, sat to, val from, val to, new colour, old value)], album
FANS = {
    "office": ("staff/wi-danbi-cut", True, [
        ((70, 0, 310, 265), 0, 360, 0, 0.35, 0.02, 0.42, (122, 72, 52), 0.16),
        (ALL, 200, 235, 0.55, 1, 0.12, 1, (62, 122, 108), 0.52),
        ((110, 392, 312, 520), 200, 260, 0.02, 0.3, 0.35, 0.75, (255, 140, 190), 0.62),
    ], None),
    "beanie": ("cutouts/t-rap", True, [
        ((110, 0, 310, 130), 0, 360, 0, 0.3, 0.02, 0.35, (226, 150, 40), 0.15),
        ((0, 190, 448, 608), 110, 175, 0.04, 1, 0.1, 1, (74, 104, 190), 0.92),
    ], None),
    "camera": ("staff/noh-haejin-cut", False, [
        ((70, 0, 400, 235), 330, 380, 0.12, 0.62, 0.05, 0.62, (60, 66, 104), 0.38),
        ((0, 225, 431, 590), 14, 62, 0.02, 0.34, 0.4, 1, (205, 186, 250), 0.95, [(0, 0, 104, 300), (190, 0, 290, 262)]),
    ], None),
    "dad": ("staff/gil-dongpil-cut", True, [
        ((130, 0, 420, 200), 330, 380, 0.05, 0.5, 0.1, 0.52, (92, 92, 104), 0.38),
        ((0, 250, 535, 583), 0, 34, 0.34, 0.9, 0.12, 0.92, (64, 128, 96), 0.75, [(200, 0, 330, 330)]),
        ((130, 180, 400, 360), 220, 280, 0.05, 0.4, 0.1, 0.5, (226, 92, 92), 0.36),
    ], None),
    "glasses": ("cutouts/t-vocal", True, [
        ((100, 20, 340, 300), 0, 360, 0.0, 0.75, 0.02, 0.42, (150, 74, 52), 0.22),
        ((90, 260, 200, 590), 300, 385, 0.0, 0.6, 0.0, 0.32, (150, 74, 52), 0.22),
        ((0, 300, 448, 608), 330, 395, 0.02, 0.36, 0.36, 1, (150, 206, 246), 0.8, "neck"),
    ], None),
    "child": ("staff/tak-eunbyul-cut", False, [
        ((20, 0, 470, 400), 255, 345, 0.03, 0.4, 0.05, 0.42, (150, 92, 54), 0.3),
        ((0, 360, 493, 608), 175, 200, 0.5, 1, 0.2, 1, (236, 88, 96), 0.82),
    ], None),
    "patches": ("staff/heo-miran-cut", True, [
        ((110, 0, 360, 300), 0, 30, 0.2, 0.62, 0.05, 0.56, (46, 40, 58), 0.36),
        ("turn", (0, 245, 472, 606), 285, [(190, 230, 290, 370)]),
    ], None),
    "phone": ("staff/do-yeram-cut", False, [
        ((0, 280, 400, 591), 215, 260, 0.1, 0.6, 0.1, 0.6, (176, 48, 84), 0.42),
    ], None),
    "grandma": ("guests/ryu-cut", True, [
        ((130, 60, 330, 270), 0, 360, 0, 0.1, 0.4, 0.9, (214, 190, 236), 0.68),
        ((60, 240, 390, 608), 130, 180, 0.3, 0.8, 0.2, 1, (214, 96, 118), 0.67),
        ((0, 280, 448, 608), 255, 290, 0.2, 0.7, 0.2, 1, (94, 132, 208), 0.7),
    ], (98, 346, 330, 566)),
    "student": ("cutouts/t-dance", True, [
        ((40, 40, 330, 303), 0, 360, 0, 0.12, 0.5, 1, (255, 206, 92), 0.92),
        ((0, 290, 128, 420), 0, 360, 0, 0.14, 0.5, 1, (255, 206, 92), 0.92),
        ((0, 300, 448, 608), 0, 360, 0, 0.45, 0.04, 0.42, (108, 168, 142), 0.2),
    ], None),
    "slim": ("staff/ham-jiwook-cut", False, [
        ((0, 200, 999, 999), 0, 360, 0, 0.4, 0.02, 0.4, (196, 126, 92), 0.14),
        ((0, 200, 999, 999), 36, 62, 0.35, 1, 0.45, 1, (244, 240, 252), 0.9),
    ], None),
    "elder": ("guests/pyo-cut", True, [
        ((0, 230, 999, 999), 24, 58, 0.55, 1, 0.1, 1, (112, 124, 176), 0.92, [(190, 200, 300, 292)]),
        ((100, 250, 400, 608), 345, 372, 0.6, 1, 0.3, 1, (64, 148, 134), 0.9),
        ((60, 0, 400, 330), 0, 360, 0, 0.14, 0.35, 0.85, (150, 116, 92), 0.62),
    ], None),
}


def paint(name):
    src, mirror, rules, hold = FANS[name]
    im = Image.open(os.path.join(ROOT, src + ".webp")).convert("RGBA")
    a = np.asarray(im).astype(np.float32) / 255
    rgb, alpha = a[..., :3].copy(), a[..., 3:]
    h, s, v = hsv(rgb)
    yy, xx = np.mgrid[0:im.height, 0:im.width]
    for rule in rules:
        if rule[0] == "turn":  # every colour of a patchwork moves together
            x0, y0, x1, y1 = rule[1]
            m = (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1) & (s > 0.3) & ~((h > 8) & (h < 32) & (v > 0.8) & (s < 0.45))
            for bx0, by0, bx1, by1 in rule[3]:
                m &= ~((xx >= bx0) & (xx < bx1) & (yy >= by0) & (yy < by1) & (h < 40) & (v > 0.4))
            hh = ((h + rule[2]) % 360) / 60
            c = v * s
            mid = c * (1 - np.abs(hh % 2 - 1))
            z = np.zeros_like(c)
            k = hh.astype(int) % 6
            out = np.stack([np.choose(k, [c, mid, z, z, mid, c]), np.choose(k, [mid, c, c, mid, z, z]), np.choose(k, [z, z, mid, c, c, mid])], -1) + (v - c)[..., None]
            rgb[m] = out[m]
            continue
        (x0, y0, x1, y1), h0, h1, s0, s1, v0, v1, colour, ref, *off = rule
        near = (h >= h0) & (h <= h1) | (h + 360 >= h0) & (h + 360 <= h1)
        m = (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1) & near & (s >= s0) & (s <= s1) & (v >= v0) & (v <= v1)
        if off == ["neck"]:  # the round neckline of a sweater
            m &= ~(((xx - 226) / 92) ** 2 + ((yy - 318) / 42) ** 2 < 1) | (yy > 362)
        else:
            for bx0, by0, bx1, by1 in (off[0] if off else []):
                m &= ~((xx >= bx0) & (xx < bx1) & (yy >= by0) & (yy < by1))
        t = np.array(colour, np.float32) / 255
        k = (v / ref)[..., None]
        new = np.where(k <= 1, t * k, t + (1 - t) * np.clip((k - 1) * 0.55, 0, 0.8))
        rgb[m] = np.clip(new, 0, 1)[m]
    out = Image.fromarray((np.concatenate([rgb, alpha], -1) * 255 + 0.5).astype(np.uint8), "RGBA")
    if hold:
        # The hands come back over the cover.
        hands = np.asarray(out).copy()
        hh, ss, vv = hsv(hands[..., :3].astype(np.float32) / 255)
        keep = (yy > hold[1]) & (yy > 480) & (vv > 0.6) & (hh > 18) & (hh < 50) & (ss > 0.12) & (ss < 0.6)
        ink = np.zeros_like(keep)
        for dx in range(-3, 4):
            for dy in range(-3, 4):
                ink |= np.roll(np.roll(keep, dx, 1), dy, 0)
        hands[..., 3] = np.where(ink, hands[..., 3], 0)
        album(out, hold, 0, (255, 128, 184, 255))
        out.alpha_composite(Image.fromarray(hands, "RGBA"))
    return out.transpose(Image.FLIP_LEFT_RIGHT) if mirror else out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--sheet")
    ap.add_argument("--write", action="store_true")
    o = ap.parse_args()
    made = {n: paint(n) for n in FANS}
    if o.sheet:
        page = Image.new("RGB", (5 * 380, 3 * 480), (150, 140, 170))
        for i, im in enumerate(made.values()):
            t = im.copy()
            t.thumbnail((380, 480))
            page.paste(t, ((i % 5) * 380, (i // 5) * 480), t)
        page.save(o.sheet, quality=90)
    if o.write:
        for n, im in made.items():
            f = os.path.join(ROOT, "guests", f"fan-{n}.webp")
            im.save(f, quality=82, method=6)
            print(n, im.size, os.path.getsize(f))
