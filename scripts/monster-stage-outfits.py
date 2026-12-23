#!/usr/bin/env python3
"""
Monster Stage: the stage clothes of the debut (Fase 2). Same face, same hair, new clothes.

Five garments were painted once (a jacket or a blouse alone on a flat colour). This dresses each of the 33 cutouts
with each of them: the old clothes go away, the garment is bent to the shoulders and the neck of that picture, and
the head and the hair that falls in front come back over it.

    python3 scripts/monster-stage-outfits.py --garments <folder> [--only f01,f02] [--concept rebel] [--debug /tmp/x] [--write]

Reads  public/games/monster-stage/cutouts/fNN.webp       (448x608, transparent)
       <folder>/{elegant,rebel,colorful,retro,dreamy}.webp (896x1152, flat background; not in the repository)
Writes public/games/monster-stage/outfits/<concept>/fNN.webp (448x608, transparent, same framing: expressions fit)

Order of the layers: inside of the collar, hair that goes behind, neck, garment, head and hair in front.
Needs numpy, scipy and Pillow (tools for whoever edits the art, not for the site).
"""
import argparse
import colorsys
import os

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "games", "monster-stage")
W, H, S = 448, 608, 2  # size of the pictures, and how much bigger everything is painted
CONCEPTS = ["elegant", "rebel", "colorful", "retro", "dreamy"]

# ---------------------------------------------------------------- the people
# Read by hand on every cutout.
#   chin: lowest point of the face · jl, jr: where the jaw meets the neck or the hair, left and right
#   neck: middle and width of the neck at the collar · sh: tips of the shoulders of the new clothes, left and right
#   line: top edge of the old clothes, left to right (everything under it is clothes, or hair named in `hair`)
#   hair: hair in front of the clothes (polygons; the colour decides inside them) · all: the same, every pixel is hair
#   back: hair that goes behind the shoulders
P = {
    "f01": dict(chin=(235, 322), jl=(150, 245), jr=(284, 255), neck=(232, 75), sh=((62, 392), (400, 392)),
        line=[(0, 284), (196, 284), (200, 345), (225, 385), (262, 350), (268, 284), (448, 284)],
        hair=[[(118, 270), (205, 270), (205, 470), (215, 608), (108, 608), (113, 450)], [(262, 270), (350, 270), (352, 420), (370, 608), (256, 608), (262, 450)]]),
    "f02": dict(chin=(230, 320), jl=(165, 270), jr=(285, 265), neck=(224, 95), sh=((50, 405), (395, 405)),
        line=[(0, 320), (150, 320), (192, 325), (185, 350), (165, 360), (215, 412), (270, 370), (290, 340), (288, 325), (448, 325)],
        hair=[[(52, 300), (160, 300), (158, 430), (150, 470), (178, 608), (82, 608), (82, 520), (100, 420), (52, 400)], [(272, 300), (345, 300), (388, 395), (330, 390), (322, 470), (305, 595), (235, 608), (228, 540), (268, 440), (272, 400)]]),
    "f03": dict(chin=(228, 268), jl=(185, 245), jr=(270, 235), neck=(228, 78), sh=((88, 338), (368, 338)),
        line=[(0, 298), (188, 298), (189, 335), (268, 335), (269, 297), (448, 297)]),
    "f04": dict(chin=(223, 292), jl=(180, 265), jr=(268, 262), neck=(225, 70), sh=((75, 370), (375, 368)),
        line=[(0, 304), (192, 304), (193, 360), (262, 360), (263, 304), (448, 304)]),
    "f05": dict(chin=(228, 253), jl=(190, 235), jr=(265, 222), neck=(231, 62), sh=((105, 332), (365, 332)),
        line=[(0, 291), (200, 291), (201, 330), (262, 330), (263, 286), (448, 286)]),
    "f06": dict(chin=(230, 432), jl=(190, 418), jr=(300, 375), neck=(258, 112), sh=((62, 505), (440, 495)),
        drop=[[(328, 438), (346, 438), (346, 472), (328, 472)]], line=[(0, 432), (140, 440), (158, 440), (192, 424), (205, 440), (198, 470), (232, 600), (265, 520), (262, 470), (300, 420), (338, 400), (346, 480), (380, 507), (448, 530)],
        back=[[(335, 330), (420, 330), (420, 520), (335, 520)]]),
    "f07": dict(chin=(200, 340), jl=(165, 318), jr=(285, 285), neck=(243, 100), sh=((62, 420), (418, 415)),
        line=[(0, 380), (55, 392), (186, 332), (200, 350), (205, 395), (285, 345), (285, 316), (338, 316), (345, 365), (390, 405), (410, 480), (425, 608), (448, 608)],
        back=[[(300, 300), (448, 300), (448, 608), (300, 608)]]),
    "f08": dict(chin=(232, 473), jl=(190, 450), jr=(290, 430), neck=(238, 98), sh=((55, 480), (405, 480)),
        line=[(0, 400), (110, 425), (150, 412), (160, 440), (190, 450), (222, 540), (250, 535), (285, 470), (298, 430), (318, 425), (370, 440), (410, 480), (425, 510), (430, 608), (448, 608)]),
    "f09": dict(chin=(220, 338), jl=(182, 315), jr=(262, 312), neck=(218, 76), sh=((60, 425), (388, 425)),
        line=[(0, 318), (180, 318), (180, 350), (212, 395), (240, 360), (262, 318), (448, 318)],
        hair=[[(40, 310), (182, 310), (168, 400), (182, 455), (150, 472), (70, 420)], [(255, 310), (378, 310), (388, 400), (357, 472), (290, 462), (250, 420)]]),
    "f10": dict(skin=[[(205, 314), (246, 314), (246, 352), (205, 352)]], chin=(207, 312), jl=(178, 292), jr=(270, 265), neck=(226, 76), sh=((60, 415), (378, 402)),
        line=[(0, 325), (170, 325), (190, 340), (195, 372), (210, 385), (240, 360), (262, 325), (448, 325)],
        hair=[[(50, 310), (192, 310), (175, 352), (50, 352)], [(255, 305), (400, 300), (400, 368), (310, 364)]]),
    "f11": dict(chin=(230, 315), jl=(195, 290), jr=(275, 280), neck=(233, 77), sh=((65, 418), (400, 418)),
        line=[(0, 330), (165, 330), (190, 335), (196, 360), (228, 398), (262, 365), (272, 335), (290, 330), (448, 330)],
        hair=[[(80, 310), (196, 310), (180, 350), (140, 382), (80, 382)], [(265, 310), (400, 310), (400, 378), (330, 380), (280, 350)]]),
    "f12": dict(chin=(208, 375), jl=(155, 330), jr=(285, 330), neck=(226, 116), sh=((46, 400), (408, 400)),
        clean=[[(118, 292), (165, 292), (165, 362), (118, 362)], [(283, 280), (295, 280), (297, 311), (307, 318), (319, 315), (328, 303), (329, 280), (348, 280), (348, 352), (283, 352)]], line=[(0, 285), (128, 285), (138, 310), (165, 350), (165, 385), (195, 430), (250, 420), (290, 375), (290, 335), (300, 318), (325, 318), (330, 285), (448, 285)],
        hair=[[(30, 280), (112, 280), (114, 335), (30, 350)], [(325, 280), (430, 280), (430, 357), (328, 357)]]),
    "f13": dict(chin=(228, 400), jl=(185, 375), jr=(275, 370), neck=(228, 88), sh=((45, 480), (410, 480)),
        line=[(0, 396), (183, 396), (184, 480), (271, 480), (272, 396), (448, 396)]),
    "f14": dict(chin=(222, 340), jl=(185, 315), jr=(268, 310), neck=(225, 75), sh=((72, 415), (383, 415)),
        line=[(0, 333), (188, 333), (189, 400), (262, 400), (263, 333), (448, 333)]),
    "f15": dict(chin=(225, 285), jl=(190, 262), jr=(268, 250), neck=(230, 75), sh=((80, 370), (375, 370)),
        line=[(0, 280), (190, 280), (193, 310), (200, 335), (235, 350), (262, 330), (266, 285), (448, 285)],
        hair=[[(0, 270), (192, 270), (190, 400), (180, 440), (172, 525), (60, 525), (0, 540)], [(262, 262), (448, 262), (448, 530), (290, 530), (268, 400)]]),
    "f16": dict(chin=(222, 312), jl=(178, 290), jr=(265, 285), neck=(222, 85), sh=((60, 395), (392, 395)),
        line=[(0, 310), (180, 310), (190, 340), (220, 395), (255, 345), (262, 310), (448, 310)],
        hair=[[(0, 280), (182, 280), (165, 420), (165, 575), (90, 575), (70, 450), (0, 540)], [(262, 280), (448, 280), (448, 560), (290, 545), (298, 420)]]),
    "f17": dict(chin=(218, 285), jl=(185, 255), jr=(272, 245), neck=(217, 82), sh=((75, 370), (370, 362)),
        line=[(0, 300), (165, 300), (185, 305), (200, 355), (240, 310), (262, 285), (285, 262), (340, 262), (360, 300), (448, 300)],
        hair=[[(0, 270), (185, 270), (168, 435), (110, 445), (60, 530), (0, 540)], [(276, 245), (448, 245), (448, 560), (390, 530), (340, 330), (290, 300)]]),
    "f18": dict(drop=[[(5, 418), (52, 418), (52, 470), (5, 470)]], chin=(227, 325), jl=(185, 300), jr=(275, 300), neck=(229, 76), sh=((75, 405), (372, 405)),
        line=[(0, 385), (80, 380), (150, 362), (165, 375), (190, 392), (240, 398), (280, 385), (290, 362), (340, 375), (448, 400)],
        hair=[[(15, 300), (172, 300), (176, 440), (192, 565), (138, 560), (115, 420), (112, 402), (90, 402), (50, 440), (15, 490)], [(280, 300), (345, 300), (372, 402), (335, 402), (342, 560), (252, 568), (285, 470)]]),
    "f19": dict(fill=[[(316, 296), (347, 296), (338, 392), (320, 392)]], chin=(215, 300), jl=(175, 280), jr=(285, 250), neck=(226, 96), sh=((55, 390), (402, 372)),
        line=[(0, 385), (60, 380), (110, 360), (145, 342), (160, 365), (200, 385), (240, 378), (265, 345), (268, 310), (340, 300), (395, 292), (448, 330)],
        hair=[[(255, 262), (345, 262), (345, 380), (320, 480), (290, 608), (225, 608), (215, 590), (240, 460)]],
        back=[[(50, 280), (160, 280), (150, 365), (50, 400)]]),
    "f20": dict(chin=(240, 370), jl=(195, 345), jr=(305, 325), neck=(252, 98), sh=((62, 450), (428, 448)),
        line=[(0, 400), (170, 400), (182, 400), (180, 420), (215, 440), (270, 438), (305, 415), (345, 395), (370, 400), (410, 420), (448, 420)],
        hair=[[(30, 340), (194, 340), (168, 470), (140, 608), (45, 608), (55, 500)]],
        back=[[(324, 320), (430, 320), (430, 440), (324, 440)]]),
    "f21": dict(chin=(205, 393), jl=(165, 370), jr=(285, 345), neck=(224, 106), sh=((40, 480), (430, 480)),
        line=[(0, 455), (100, 440), (135, 420), (160, 392), (168, 392), (180, 450), (200, 495), (215, 500), (240, 465), (275, 420), (280, 388), (300, 400), (330, 430), (448, 465)],
        hair=[[(100, 350), (170, 350), (165, 428), (100, 428)], [(280, 350), (440, 350), (440, 428), (300, 428)]]),
    "f22": dict(chin=(222, 340), jl=(180, 315), jr=(285, 285), neck=(233, 98), sh=((55, 418), (402, 408)),
        drop=[[(64, 322), (80, 312), (93, 321), (98, 340), (91, 357), (74, 360), (62, 344)]], line=[(0, 285), (150, 285), (165, 305), (180, 330), (205, 350), (190, 380), (215, 410), (255, 350), (285, 290), (298, 264), (448, 264)],
        hair=[[(40, 270), (172, 270), (160, 340), (150, 380), (90, 392), (55, 380)], [(298, 262), (395, 262), (395, 372), (330, 372), (300, 320)]]),
    "f23": dict(chin=(210, 388), jl=(175, 360), jr=(285, 345), neck=(227, 98), sh=((48, 465), (412, 465)),
        line=[(0, 330), (172, 330), (180, 380), (215, 410), (255, 395), (275, 360), (285, 330), (448, 330)],
        hair=[[(8, 320), (175, 320), (188, 400), (188, 502), (120, 502), (30, 460)], [(278, 320), (400, 320), (400, 420), (372, 502), (308, 492), (285, 420)]]),
    "f24": dict(chin=(227, 305), jl=(200, 290), jr=(262, 280), neck=(230, 58), sh=((102, 378), (357, 378)),
        line=[(0, 316), (205, 316), (206, 365), (257, 365), (258, 316), (448, 316)]),
    "f25": dict(chin=(222, 328), jl=(198, 315), jr=(265, 290), neck=(231, 64), sh=((82, 415), (385, 405)),
        line=[(0, 342), (203, 342), (204, 400), (262, 400), (263, 342), (448, 342)]),
    "f26": dict(chin=(228, 267), jl=(200, 252), jr=(265, 245), neck=(232, 62), sh=((97, 342), (372, 340)),
        line=[(0, 300), (203, 300), (204, 330), (264, 330), (265, 300), (448, 300)]),
    "f27": dict(fill=[[(300, 372), (376, 372), (384, 450), (290, 450)]], chin=(190, 388), jl=(150, 370), jr=(275, 340), neck=(214, 98), sh=((58, 470), (408, 424)),
        line=[(0, 480), (160, 480), (170, 490), (185, 500), (215, 480), (250, 440), (290, 420), (330, 400), (370, 400), (448, 470)],
        hair=[[(20, 370), (165, 370), (172, 480), (160, 510), (115, 608), (45, 608), (20, 560)], [(168, 608), (195, 500), (232, 440), (270, 370), (315, 370), (300, 480), (292, 608)], [(370, 370), (448, 370), (448, 608), (400, 608), (395, 480)]]),
    "f28": dict(chin=(222, 305), jl=(178, 280), jr=(275, 275), neck=(227, 90), sh=((58, 378), (397, 378)),
        line=[(0, 385), (40, 370), (100, 342), (125, 360), (150, 395), (200, 420), (270, 420), (310, 390), (325, 360), (340, 350), (400, 385), (448, 420)],
        hair=[[(103, 270), (180, 270), (162, 420), (182, 608), (82, 608), (103, 400)], [(272, 270), (338, 270), (332, 400), (332, 608), (248, 608), (275, 430)]],
        back=[[(40, 280), (103, 280), (103, 380), (40, 380)], [(338, 280), (385, 280), (385, 400), (338, 400)]]),
    "f29": dict(fill=[[(92, 360), (112, 360), (118, 415), (103, 415)], [(328, 360), (355, 360), (343, 415), (328, 415)]], chin=(225, 338), jl=(180, 310), jr=(272, 305), neck=(225, 82), sh=((75, 394), (380, 394)),
        line=[(0, 380), (60, 360), (108, 350), (160, 375), (170, 395), (215, 420), (270, 400), (285, 375), (330, 358), (345, 350), (448, 362)],
        hair=[[(108, 290), (184, 290), (172, 420), (198, 608), (122, 608), (117, 450), (117, 372), (108, 364)], [(268, 290), (332, 290), (330, 372), (330, 420), (335, 595), (265, 595), (280, 420)]],
        back=[[(65, 300), (108, 300), (108, 385), (65, 385)], [(332, 300), (380, 300), (380, 375), (332, 375)]]),
    "f30": dict(chin=(225, 300), jl=(188, 285), jr=(265, 280), neck=(228, 72), sh=((75, 385), (380, 380)),
        line=[(0, 380), (100, 370), (185, 340), (185, 308), (196, 306), (220, 355), (240, 320), (262, 292), (278, 290), (280, 350), (330, 350), (385, 365), (448, 390)],
        hair=[[(100, 240), (186, 240), (189, 300), (188, 340), (188, 400), (186, 432), (166, 468), (184, 480), (210, 530), (204, 570), (165, 585), (142, 530), (140, 470), (112, 440), (108, 390), (98, 330)]], all=[[(146, 460), (168, 460), (170, 484), (148, 484)]],
        back=[[(275, 240), (390, 240), (390, 380), (275, 380)]]),
    "f31": dict(chin=(232, 352), jl=(203, 340), jr=(268, 325), neck=(236, 62), sh=((95, 422), (377, 422)),
        line=[(0, 440), (60, 425), (110, 400), (185, 365), (190, 352), (205, 350), (232, 400), (262, 380), (275, 345), (285, 370), (300, 390), (448, 440)],
        hair=[[(106, 320), (200, 320), (190, 352), (186, 395), (174, 450), (166, 490), (150, 530), (158, 560), (156, 608), (112, 608), (112, 550), (118, 520), (102, 490), (102, 430), (108, 380)]], all=[[(122, 524), (146, 524), (146, 545), (122, 545)]]),
    "f32": dict(chin=(222, 380), jl=(180, 355), jr=(272, 350), neck=(227, 90), sh=((50, 465), (405, 465)),
        line=[(0, 455), (100, 440), (160, 410), (175, 400), (180, 420), (220, 475), (270, 425), (285, 398), (300, 405), (340, 455), (448, 460)],
        hair=[[(30, 340), (182, 340), (170, 440), (152, 470), (155, 500), (136, 548), (110, 575), (114, 608), (70, 608), (82, 560), (66, 510), (78, 462), (30, 460)], [(280, 340), (410, 340), (412, 470), (310, 468), (285, 420)]],
        all=[[(88, 574), (110, 574), (110, 592), (88, 592)]]),
    "f33": dict(chin=(215, 322), jl=(165, 310), jr=(282, 260), neck=(262, 76), sh=((118, 415), (428, 372)),
        line=[(0, 608), (120, 608), (130, 420), (175, 345), (232, 320), (238, 345), (222, 395), (260, 405), (275, 350), (300, 290), (305, 250), (330, 246), (370, 258), (448, 330)],
        drop=[[(78, 436), (100, 424), (134, 414), (134, 438), (100, 452), (78, 450)]]),
}

# What the old clothes look like, for r, g, b and the light l of each pixel. Black ink is on both sides: it goes with whatever is next to it.
MINT = lambda r, g, b, l: ((b > r - 3) & (l > 45)) | (np.minimum(g, b) > 206)
RED = lambda r, g, b, l: (r - g > 84) | ((r - g > 46) & (l < 100)) | (b > r + 4) | (np.minimum(g, b) > 214)
PALE, LILAC = (lambda r, g, b, l: l > 122), (lambda r, g, b, l: (l > 112) | (r - g > 22))
NAVY = lambda r, g, b, l: (b > r + 17) | (l > 132) | ((b > r + 5) & (l > 108))
OLD = {
    "f01": PALE, "f02": PALE, "f09": lambda r, g, b, l: (r - g > 70) | (np.minimum(g, b) > 208) | ((b > r - 8) & (l > 110)), "f10": lambda r, g, b, l: (r - g > 72) | (np.minimum(g, b) > 200) | ((b > r) & (l > 140)),
    "f11": lambda r, g, b, l: (r - g > 66) | (np.minimum(g, b) > 206) | ((b > r - 4) & (l > 140)), "f12": lambda r, g, b, l: b > r + 10, "f15": lambda r, g, b, l: ((r - b > 60) & (l > 50)) | (b > r + 8),
    "f16": lambda r, g, b, l: (r - b > 52) & (l > 50), "f17": lambda r, g, b, l: (r - b > 56) & (l > 50), "f18": MINT, "f19": MINT, "f20": MINT,
    "f21": lambda r, g, b, l: (r - g > 84) | ((r - g > 40) & (l < 90)), "f22": RED, "f23": RED, "f27": LILAC, "f28": LILAC, "f29": LILAC, "f30": NAVY, "f31": NAVY, "f32": NAVY,
    "f07": lambda r, g, b, l: l > 150, "f06": lambda r, g, b, l: l > 150, "f08": lambda r, g, b, l: l > 150,
}

# -------------------------------------------------------------- the garments
# On the 896x1152 painting. c: middle of the collar · rim: front edge of the collar, where the chin goes · base: where the
# collar meets the shoulders · cw: width of the collar · sh: tips of the shoulders and their height · hole: inside of the collar
G = {
    "elegant": dict(c=446, rim=196, base=262, cw=160, sh=(184, 714, 318), hole=[(367, 172), (395, 157), (445, 151), (500, 157), (523, 169), (474, 206), (471, 246), (440, 243), (424, 246), (420, 206)]),
    "rebel": dict(c=447, rim=262, base=300, cw=183, sh=(232, 664, 365), hole=[(362, 226), (392, 209), (430, 192), (447, 189), (500, 197), (534, 217), (502, 250), (474, 262), (447, 269), (410, 262), (380, 246)]),
    "colorful": dict(c=450, rim=202, base=290, cw=200, sh=(190, 712, 330), hole=[(340, 130), (560, 130), (549, 168), (520, 188), (490, 198), (450, 202), (405, 200), (375, 190), (352, 170)]),
    "retro": dict(c=445, rim=122, base=165, cw=180, sh=(165, 725, 285), hole=[(340, 50), (550, 50), (530, 95), (505, 112), (480, 120), (445, 124), (410, 121), (385, 112), (362, 96)]),
    "dreamy": dict(c=446, rim=184, base=290, cw=205, sh=(168, 732, 345), hole=[(270, 90), (620, 90), (606, 161), (570, 172), (552, 176), (548, 165), (520, 158), (497, 163), (502, 186), (470, 180), (437, 180), (415, 198), (384, 187), (402, 166), (374, 157), (345, 168), (332, 166), (290, 160)]),
}


def poly(points, scale=1, size=(W, H), blur=0.0):
    im = Image.new("L", (size[0] * scale * 2, size[1] * scale * 2), 0)
    ImageDraw.Draw(im).polygon([(x * scale * 2, y * scale * 2) for x, y in points], fill=255)
    a = np.asarray(im.resize((size[0] * scale, size[1] * scale), Image.BOX)).astype(float) / 255
    return ndi.gaussian_filter(a, blur) if blur else a


def soft(k):
    k = np.clip(k, 0, 1)
    return k * k * (3 - 2 * k)


# ---------------------------------------------------------------- colours

def hsv(rgb):
    c = rgb / 255.0
    mx, mn = c.max(-1), c.min(-1)
    d = mx - mn
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    with np.errstate(divide="ignore", invalid="ignore"):
        h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return np.where(d < 1e-6, 0, h), np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx


def recolor(rgb, pick, target):
    """Paints the colour `target` where `pick` (0..1), keeping the light and the ink of the drawing."""
    h, s, v = hsv(rgb)
    sel = v[pick > 0.5]
    ref = np.percentile(sel, 80) if sel.size else 1
    t = np.array([int(target[i:i + 2], 16) for i in (1, 3, 5)], float)
    k = v / max(ref, 0.05)
    out = np.where(k[..., None] <= 1, t * k[..., None], 255 - (255 - t) / np.maximum(k, 1)[..., None])
    return rgb * (1 - pick[..., None]) + np.clip(out, 0, 255) * pick[..., None]


def near(h, a, b):
    return ((h - a) % 360) <= ((b - a) % 360)


def smooth(mask):
    return np.clip(ndi.gaussian_filter(mask.astype(float), 0.7) * 1.3 - 0.15, 0, 1)


LOOKS = {
    # bow, second colour of the lapel, brooch
    "elegant": [("#1b1d2e", None, "#bcd4f2"), ("#2c4a86", "#dfe8f6", "#e8ecf4"), ("#7a8494", None, "#9fc3ff"), ("#1b1d2e", "#d5deee", "#f1d9a0"), ("#4b3f78", None, "#d9ccff")],
    "rebel": [("#ff2330", None, "#dfe3ea"), ("#e8ecf2", "#8e1220", "#ff2330"), ("#ff2330", "#3a3f4c", "#ffcf3d"), ("#ff5a1f", None, "#dfe3ea"), ("#c30f2e", "#5a0f1c", "#e8ecf2")],
    # top, middle, bottom
    "colorful": [("#ff4d93", "#ffd02e", "#2bb0f7"), ("#ffd02e", "#2bb0f7", "#ff4d93"), ("#2bb0f7", "#ff4d93", "#ffd02e"), ("#ff8a2b", "#7fe0c3", "#8a63f2"), ("#8a63f2", "#ffd02e", "#ff6b6b"), ("#35cfa4", "#ff7ab8", "#3f7cf5")],
    # body, stripes, second
    "retro": [("#ff7433", "#e52b45", None), ("#d8213c", "#ff8a3a", None), ("#f2a93b", "#b5243c", None), ("#ff7433", "#2f8f8a", None), ("#a8243f", "#f0a23a", None)],
    "dreamy": [None, ("#cfd6fb", "#f3d3ea"), ("#e6cff7", "#cfe0ff"), ("#c9e6fb", "#e4d2fa"), ("#f6d3e4", "#d9d4fb")],
}


def garment(concept, folder):
    img = np.asarray(Image.open(f"{folder}/{concept}.webp").convert("RGB")).astype(float)
    h, w, _ = img.shape
    # The flat background, smooth from the border.
    k = [img[4, 4], img[4, w - 5], img[h - 5, w // 2]]
    bg = np.median(np.array(k), 0)
    far = np.sqrt(((img - bg) ** 2).sum(-1))
    hh, ss, vv = hsv(img)
    bh, bs, _ = hsv(bg[None, None])
    turn = np.abs((hh - bh[0, 0] + 180) % 360 - 180)
    flat = (far < 60) | ((turn < 14) & (ss > 0.55) & (vv > 0.35) & (concept != "retro") & (concept != "dreamy"))
    flat = ndi.binary_opening(flat, iterations=1) | (far < 24)
    lab, _ = ndi.label(flat)
    sizes = np.bincount(lab.ravel())
    keep = np.isin(lab, [i for i in range(1, len(sizes)) if sizes[i] > 60])
    local = np.stack([ndi.gaussian_filter(img[..., c] * keep, 14) for c in range(3)], -1) / np.maximum(ndi.gaussian_filter(keep.astype(float), 14), 1e-4)[..., None]
    # The edge is always ink on the background: how much background is left in each pixel.
    edge = ndi.binary_dilation(keep, iterations=3) & ~keep
    ink = np.array([10, 8, 16.0])
    a = ((img - local) * (ink - local)).sum(-1) / ((ink - local) ** 2).sum(-1)
    alpha = np.where(keep, 0, 1.0)
    alpha = np.where(edge, np.clip((a - 0.08) / 0.8, 0, 1), alpha)
    col = np.where(edge[..., None], (img - (1 - alpha)[..., None] * local) / np.maximum(alpha, 0.2)[..., None], img)
    # What is left of the background colour in the edge goes grey.
    hh, ss, vv = hsv(np.clip(col, 0, 255))
    spill = ndi.binary_dilation(keep, iterations=4) & (np.abs((hh - bh[0, 0] + 180) % 360 - 180) < 40) & (ss > 0.2)
    if concept in ("retro", "dreamy"):
        spill &= edge
    grey = col.min(-1, keepdims=True) * np.ones(3)
    col = np.where(spill[..., None], grey, col)
    return np.clip(col, 0, 255), alpha


def dress_up(concept, col, k):
    """The same garment with the colours of look `k`."""
    look = LOOKS[concept][k % len(LOOKS[concept])]
    if not look:
        return col
    h, s, v = hsv(col)
    y, x = np.mgrid[0:col.shape[0], 0:col.shape[1]]
    if concept == "elegant":
        bow, lapel, _ = look
        zone = (y > 210) & (y < 378) & (x > 352) & (x < 540) & (v < 0.34)
        zone &= ndi.binary_opening(zone, iterations=1) | ndi.binary_dilation(ndi.binary_opening(zone, iterations=2), iterations=2)
        col = recolor(col, smooth(zone) * 0.96, bow)
        if lapel:
            side = Image.new("L", (col.shape[1], col.shape[0]), 0)
            ImageDraw.Draw(side).polygon([(478, 300), (624, 336), (555, 670), (480, 664)], fill=1)
            tint = np.array([int(lapel[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
            m = smooth(np.asarray(side) > 0)[..., None]
            col = col * (1 - m) + col * tint * 0.97 * m
    elif concept == "rebel":
        strap, panel, _ = look
        red = smooth((s > 0.6) & (v > 0.5) & (near(h, 340, 20)))
        if strap != "#ff2330":
            col = recolor(col, red, strap)
        if panel:
            grey = smooth((s < 0.2) & (v > 0.6) & (v < 0.9) & (x > 500) & (y > 300))
            col = recolor(col, grey, panel)
    elif concept == "colorful":
        pink, yellow, blue = (smooth(near(h, 325, 350) & (s > 0.45)), smooth(near(h, 35, 58) & (s > 0.4)), smooth(near(h, 190, 222) & (s > 0.5) & (v > 0.42)))
        # The little star stays readable on any colour.
        star = poly(star_points(294, 396, 54, 5, 0.5, -96), 1, (896, 1152)) > 0.5
        for m, t in zip((pink, np.where(star, 0, yellow), blue), look):
            col = recolor(col, m, t)
        if look[0] == "#ffd02e":
            col = recolor(col, np.where(star, yellow, 0), "#ffffff")
    elif concept == "retro":
        body, stripe, _ = look
        orange, red = smooth(near(h, 12, 34) & (s > 0.5) & (v > 0.26)), smooth(near(h, 335, 11.9) & (s > 0.55) & (v > 0.3))
        rust = red * (np.abs(((h - 4 + 180) % 360) - 180) < 7) * (v < 0.8)
        if body != "#ff7433":
            col = recolor(recolor(col, rust, tuple_hex(body, 0.72)), orange, body)
        if stripe != "#e52b45":
            col = recolor(col, np.clip(red - rust, 0, 1), stripe)
    elif concept == "dreamy":
        a, b = look
        cool, warm = smooth(near(h, 215, 243) & (s < 0.32) & (v > 0.7)), smooth(near(h, 243.1, 300) & (s < 0.3) & (v > 0.7))
        deep = smooth(near(h, 215, 250) & (s >= 0.32) & (v > 0.6))
        col = recolor(recolor(col, cool, a), warm, b)
        tone = [c / 255 for c in (int(a[1:3], 16), int(a[3:5], 16), int(a[5:7], 16))]
        th, ts, _ = colorsys.rgb_to_hsv(*tone)
        dark = "#%02x%02x%02x" % tuple(round(255 * c) for c in colorsys.hsv_to_rgb(th, min(1, ts * 2 + 0.2), 0.84))
        col = recolor(col, deep, dark)
    return np.clip(col, 0, 255)


def tuple_hex(c, k):
    return "#%02x%02x%02x" % tuple(round(int(c[i:i + 2], 16) * k) for i in (1, 3, 5))


# ----------------------------------------------------------------- the head

def head(name):
    """Splits a cutout: what goes over the new clothes, what goes behind them, and the neck."""
    p = P[name]
    rgba = np.asarray(Image.open(f"{ROOT}/cutouts/{name}.webp").convert("RGBA")).astype(float)
    col, alpha = rgba[..., :3], rgba[..., 3] / 255
    y, x = np.mgrid[0:H, 0:W]
    under = np.interp(np.arange(W), [q[0] for q in p["line"]], [q[1] for q in p["line"]]) if all(a[0] < b[0] for a, b in zip(p["line"], p["line"][1:])) else None
    cloth = poly([*p["line"], (W, H), (0, H)]) > 0.5 if under is None else y >= under[None, :]
    hair, sure, back = (np.zeros((H, W), bool) for _ in range(3))
    for q in p.get("hair", []):
        hair |= poly(q) > 0.5
    for q in p.get("all", []):
        sure |= poly(q) > 0.5
    for q in p.get("back", []):
        back |= poly(q) > 0.5
    # The neck: under the curve of the jaw.
    (cx, cy), (lx, ly), (rx, ry) = p["chin"], p["jl"], p["jr"]
    left = cy - (cy - ly) * np.clip((cx - x) / max(1, cx - lx), 0, 1) ** 1.7
    right = cy - (cy - ry) * np.clip((x - cx) / max(1, rx - cx), 0, 1) ** 1.7
    jaw = np.where(x < cx, left, right)
    cloth &= ~((x >= lx) & (x <= rx) & (y < jaw))  # the face is never clothes
    for q in p.get("drop", []):
        alpha = alpha * (1 - poly(q))
    neck = (x >= lx) & (x <= rx) & (y > jaw) & ~cloth
    keep = np.where(cloth, 0.0, 1.0)
    old = np.zeros((H, W), bool)
    if name in OLD:
        s = np.stack([ndi.gaussian_filter(col[..., i], 0.5) for i in range(3)])
        old = OLD[name](s[0], s[1], s[2], s.mean(0))
    # Bits of the old collar next to the jaw.
    for q in p.get("clean", []):
        alpha = alpha * (1 - np.clip(ndi.gaussian_filter((ndi.binary_dilation(old, iterations=1) & (poly(q) > 0.5)).astype(float), 0.6) * 1.4, 0, 1))
    nx, nw = p["neck"]
    for q in p.get("skin", []):  # a stain of black ink on the neck
        ink = np.clip(ndi.gaussian_filter(((poly(q) > 0.5) & (col.mean(-1) < 100)).astype(float), 1) * 1.6, 0, 1)[..., None]
        col = col * (1 - ink) + np.array([196, 124, 116.0]) * ink
        old &= poly(q) < 0.5
    neck_ok = (np.abs(x - nx) < nw * 0.62) & ~(old & (y > jaw + 4) & (name in ("f19", "f20", "f12", "f10", "f11", "f09", "f21", "f22", "f23")))
    if name in LONG:  # skin and old collar at the sides of the neck
        side = ~cloth & (y > cy - 6) & (np.abs(x - nx) >= nw * 0.62)
        alpha = np.where(side & ((~hair & ~back & ~sure) | (hair & old)), 0, alpha)
    if hair.any():
        # Seams and folds of the old clothes are thin and alone: only what hangs from the hair stays.
        firm = ~old & hair & (alpha > 0.4)
        thick = ndi.binary_opening(firm, iterations=2)
        lab, _ = ndi.label(thick)
        size = np.bincount(lab.ravel())
        thick = np.isin(lab, [i for i in range(1, len(size)) if size[i] > 150])
        lab, _ = ndi.label(firm, np.ones((3, 3)))
        ids = np.unique(lab[thick])
        ok = firm & np.isin(lab, ids[ids > 0]) & (ndi.distance_transform_edt(~thick) < (12 if name in ("f01", "f02", "f27", "f28", "f29", "f09", "f20") else 5))
        # Small holes are light on the hair, not clothes.
        lab, _ = ndi.label(~ok & hair)
        size = np.bincount(lab.ravel())
        ok |= np.isin(lab, [i for i in range(1, len(size)) if size[i] < 30]) & hair
        # The last pixel of the hair has some of the old clothes in it: it takes the colour of the one before.
        inner = ndi.binary_erosion(ok, iterations=1) | (hair & ~cloth & (alpha > 0.9) & ~ndi.binary_dilation(old, iterations=1))
        at = ndi.distance_transform_edt(~inner, return_distances=False, return_indices=True)
        col = np.where((cloth & hair & ~inner)[..., None], col[at[0], at[1]] * 0.85 + np.minimum(col, col[at[0], at[1]]) * 0.15, col)
        keep = np.where(cloth & hair, np.clip(ndi.gaussian_filter(ok.astype(float), 0.7) * 1.25 - 0.2, 0, 1), keep)
    # Behind the shoulders the hair goes on for a while, in case the new clothes are lower than the old ones.
    if back.any():
        real = back & ~cloth & ~old & (alpha > 0.9)
        far, at = ndi.distance_transform_edt(~real, return_indices=True)
        fill = back & (far < 34) & (x > p["sh"][0][0] + 6) & (x < p["sh"][1][0] - 6) & ((cloth & (alpha > 0.5)) | (old & (alpha > 0.5)))
        ink = np.percentile(col[(alpha > 0.95) & (y < cy - 1.4 * (cy - min(ly, ry)) - 40)], 16, axis=0)
        col = np.where(fill[..., None], col[at[0], at[1]] * 0.4 + ink * 0.6, col)
        keep = np.where(fill, 1.0, keep)
    keep = np.where(sure, 1.0, keep)
    if sure.any():
        keep = np.maximum(np.where(cloth & ~sure, keep, 0), ndi.gaussian_filter(sure.astype(float), 0.8) * cloth) + np.where(cloth, 0, 1.0)
    neck &= ~sure
    keep = np.clip(keep, 0, 1)
    # A clean cut where the old collar was.
    sharp = ndi.gaussian_filter(np.where(cloth & ~hair & ~sure, 0.0, 1.0), 0.6)
    a = alpha * np.where(hair | sure | back, keep, np.minimum(sharp * 1.0, np.where(cloth, 0, 1)))
    front = a * ~(neck | back)
    # The chin sits on the collar with a soft pixel, not with stairs.
    over = ndi.gaussian_filter((~neck).astype(float), 0.8)
    front = np.where(neck | (ndi.binary_dilation(neck, iterations=2)), a * over * ~back, front)
    front = np.where(neck & (y > jaw + 3), 0, front)
    dark = np.percentile(col[(alpha > 0.95) & (y < cy - 1.4 * (cy - min(ly, ry)) - 40)], 16, axis=0) * 0.8
    return dict(dark=dark, col=col, front=front, neck=a * (neck | ndi.binary_dilation(neck, iterations=3)) * ~back * neck_ok, back=a * ndi.binary_dilation(back, iterations=3), alpha=alpha)


def grow(a, k=S):
    im = Image.fromarray((np.clip(a, 0, 255)).astype(np.uint8)) if a.ndim == 3 else Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    return np.asarray(im.resize((a.shape[1] * k, a.shape[0] * k), Image.BICUBIC)).astype(float) / (1 if a.ndim == 3 else 255)


# -------------------------------------------------------------------- dress

def place(name, concept, flip):
    """For every pixel of the picture, which point of the garment is there."""
    p, g = P[name], G[concept]
    (lx, ly), (rx, ry) = p["sh"]
    nx, nw = p["neck"]
    cx, cy = p["chin"]
    c = g["c"] if not flip else 896 - g["c"]
    gl, gr, gs = g["sh"]
    if flip:
        gl, gr = 896 - gr, 896 - gl
    ks = (rx - lx) / (gr - gl)
    kc = nw * p.get("collar", 1.34) / g["cw"]
    mid = (lx + rx) / 2 - ((gl + gr) / 2 - c) * ks
    tilt = (ry - ly) / (rx - lx)
    top = cy - p.get("tuck", 3) + g.get("drop", 0)
    # From the edge of the collar to the shoulders the garment keeps its own shape; if she leans forward they go up.
    want = (ly + ry) / 2 - top
    own = (gs - g["rim"]) * (ks * 0.55 + kc * 0.45)
    down = np.clip(want, own * 0.8, own * 1.25)
    lift = max(0.0, down - want)
    Y, X = np.mgrid[0:H * S, 0:W * S] / S
    u = X - nx
    half = (rx - lx) / 2
    v = Y - top - tilt * (X - (lx + rx) / 2) * soft((np.abs(u) - nw * 0.4) / (half * 0.6))
    v = v + lift * soft((np.abs(u) - nw * 0.6) / (half * 0.95 - nw * 0.6))
    # Height: collar, then shoulders, then the rest.
    gy = np.where(v < 0, g["rim"] + v / kc, np.where(v < down, g["rim"] + v * (gs - g["rim"]) / down, gs + (v - down) / (ks * p.get("long", 1.0))))
    k = soft((gy - g["base"]) / max(40, (gs - g["base"]) * 1.1))
    scale = kc + (ks - kc) * k
    centre = nx + (mid - nx) * soft((gy - g["base"]) / 260)
    gx = c + (X - centre) / scale
    if flip:
        gx = 896 - gx
    return gx, gy, ks


# Long hair in front: from where to where there is more of it, in the dark, behind the neck.
LONG = {"f01": (150, 320), "f02": (110, 320), "f09": (110, 330), "f15": (130, 330), "f16": (120, 330), "f17": (130, 274), "f18": (150, 310), "f19": (110, 320), "f20": (100, 360),
        "f23": (90, 350), "f27": (80, 300), "f28": (120, 310), "f29": (130, 310), "f32": (110, 340)}


def sample(a, gx, gy):
    if a.ndim == 3:
        return np.stack([sample(a[..., i], gx, gy) for i in range(a.shape[2])], -1)
    return ndi.map_coordinates(a, [gy, gx], order=1, mode="constant")


def over(base, ba, top, ta):
    out = ta + ba * (1 - ta)
    col = (top * ta[..., None] + base * (ba * (1 - ta))[..., None]) / np.maximum(out, 1e-4)[..., None]
    return np.where((out > 1e-4)[..., None], col, base), out


def star_points(x, y, r, n=5, inner=0.46, turn=-90):
    return [(x + (r if i % 2 == 0 else r * inner) * np.cos(np.radians(turn + i * 180 / n)), y + (r if i % 2 == 0 else r * inner) * np.sin(np.radians(turn + i * 180 / n))) for i in range(n * 2)]


def extras(concept, k, n):
    """Small jewels, painted on the garment itself so they bend with it. RGBA, 896x1152."""
    im = Image.new("RGBA", (896 * 2, 1152 * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    look = LOOKS[concept][k % len(LOOKS[concept])]
    q = lambda pts: [(x * 2, y * 2) for x, y in pts]
    dot = lambda x, y, r, fill, line=5: d.ellipse([(x - r) * 2, (y - r) * 2, (x + r) * 2, (y + r) * 2], fill=fill, outline="#0b0912", width=line)
    if concept == "elegant":
        gem = look[2]
        if n % 3 == 0:  # a brooch with two chains
            for s in (26, 46):
                d.arc([520, 760 - s, 700, 760 + s * 2.6], 0, 180, fill="#0b0912", width=11)
                d.arc([520, 760 - s, 700, 760 + s * 2.6], 0, 180, fill="#d9dee8", width=6)
            d.polygon(q(star_points(258 + 4, 380, 26, 4, 0.36)), fill=gem, outline="#0b0912", width=5)
            dot(350, 380, 9, "#e8ecf4")
        elif n % 3 == 1:  # a sash
            d.polygon(q([(268, 352), (300, 330), (476, 640), (476, 662), (430, 662)]), fill=gem, outline="#0b0912", width=5)
            d.line(q([(286, 344), (454, 660)]), fill="#ffffff", width=6)
        else:
            d.polygon(q(star_points(330, 430, 30, 8, 0.55)), fill="#e9edf5", outline="#0b0912", width=5)
            dot(330, 430, 12, gem)
    elif concept == "rebel":
        metal = look[2]
        if n % 3 == 0:  # chain from the zip to the shoulder
            for i in range(17):
                t = i / 16
                x, y = 300 + 146 * t, 470 + 60 * np.sin(np.pi * t) + 30 * t
                d.ellipse([(x - 7) * 2, (y - 5) * 2, (x + 7) * 2, (y + 5) * 2], outline="#0b0912", width=9)
                d.ellipse([(x - 6) * 2, (y - 4) * 2, (x + 6) * 2, (y + 4) * 2], outline="#d5dae4", width=5)
        elif n % 3 == 1:
            d.polygon(q(star_points(345, 470, 34)), fill=metal, outline="#ffffff" if metal != "#e8ecf2" else "#0b0912", width=5)
        else:
            for i, y in enumerate((440, 478, 516)):
                d.line(q([(330, y), (400, y + 8)]), fill=metal, width=13)
    elif concept == "colorful":
        if n % 3 == 0:
            dot(600, 500, 30, "#ffffff"); dot(590, 494, 4, "#0b0912"); dot(611, 494, 4, "#0b0912"); d.arc([1170, 970, 1230, 1030], 20, 160, fill="#0b0912", width=6)
        elif n % 3 == 1:
            d.polygon(q([(560, 520), (590, 460), (606, 500), (640, 486), (606, 552), (594, 512)]), fill="#ffffff", outline="#0b0912", width=6)
    elif concept == "retro":
        dot(300, 345, 26, look[1]); d.polygon(q(star_points(300, 345, 17)), fill="#f6e8d6") if n % 2 == 0 else d.line(q([(286, 354), (300, 334), (314, 354)]), fill="#f6e8d6", width=12)
    elif concept == "dreamy":
        if n % 3 == 0:
            t = np.radians(np.linspace(-50, 230, 30))
            u = np.radians(np.linspace(205, -25, 24))
            d.polygon(q([(446 + 31 * np.cos(a), 312 + 31 * np.sin(a)) for a in t] + [(446 + 5 + 24 * np.cos(a), 300 + 24 * np.sin(a)) for a in u]), fill="#fff1c4", outline="#3b3a86", width=5)
        elif n % 3 == 1:
            d.polygon(q(star_points(446, 318, 26, 4, 0.34)), fill="#fff1c4", outline="#3b3a86", width=5)
        else:
            for i in range(7):
                a = np.pi * (0.16 + 0.68 * i / 6); dot(446 + 108 * np.cos(a), 292 + 86 * np.sin(a), 8, "#ffffff", 4)
    return np.asarray(im.resize((896, 1152), Image.LANCZOS)).astype(float)


def dress(name, concept, art, h):
    n = int(name[1:]) - 1
    k, flip = (n * 2 + n // 5) % len(LOOKS[concept]), (n // 3) % 2 == 1
    base, alpha = art
    col = dress_up(concept, base, k)
    ex = extras(concept, k, n)
    ea = ex[..., 3:] / 255 * alpha[..., None]
    col = col * (1 - ea) + ex[..., :3] * ea
    gx, gy, ks = place(name, concept, flip)
    hole = poly(G[concept]["hole"], 1, (896, 1152), 0.8)
    # Colour under the clear pixels, so that bending never brings the background back.
    at = ndi.distance_transform_edt(alpha < 0.6, return_distances=False, return_indices=True)
    solid = col[at[0], at[1]]
    g_col = sample(solid, gx, gy)
    g_all, g_hole = np.clip(sample(alpha, gx, gy), 0, 1), np.clip(sample(hole, gx, gy), 0, 1)
    front_a, inner_a = g_all * (1 - g_hole), g_all * g_hole
    if concept == "elegant":
        # The jacket is short: under it, a dark high waist with a silver belt.
        inside = soft((gy - 652) / 3) * soft((gx - 262) / 4) * soft((628 - gx) / 4)
        waist = np.ones((H * S, W * S, 3)) * np.array([34, 36, 58.0])
        waist += (np.sin(gx / 13) > 0.72)[..., None] * -14.0
        belt = (gy > 690) & (gy < 722)
        waist = np.where(belt[..., None], np.array([205, 212, 226.0]) - ((gy < 694) | (gy > 718))[..., None] * 190.0, waist)
        waist *= np.where((gy < 676), 0.45, 1.0)[..., None]
        g_col, front_a = over(waist, inside, g_col, front_a)
    # Light: from the side of the face that is brighter; the head throws a shadow on the collar and the shoulders.
    p = P[name]
    H2, W2 = H * S, W * S
    Y, X = np.mgrid[0:H2, 0:W2] / S
    hc, hf, hn, hb = grow(h["col"]), grow(h["front"]), grow(h["neck"]), grow(h["back"])
    lum = h["col"].mean(-1)
    cx, cy = p["chin"]
    ys, xs = slice(max(0, cy - 110), cy - 40), lambda a, b: slice(max(0, cx + a), min(W, cx + b))
    side = 1 if lum[ys, xs(-70, -10)].mean() >= lum[ys, xs(10, 70)].mean() else -1
    shade = np.zeros((H2, W2))
    drop = np.maximum(hf, hn * 0.9)
    for dx, dy, blur, power in ((4, 9, 2.2, 0.34), (7, 22, 8, 0.24)):
        cast = ndi.shift(drop, (dy * S, dx * S * side), order=0)
        cast[(Y > cy + 90)] *= 0.55
        shade = np.maximum(shade, ndi.gaussian_filter(cast, blur * S) * power)
    away = soft(((X - (p["sh"][0][0] + p["sh"][1][0]) / 2) * side / (p["sh"][1][0] - p["sh"][0][0]) - 0.05) / 0.5)
    shade = 1 - (1 - shade) * (1 - 0.16 * away) * (1 - 0.18 * soft((Y - 440) / 170))
    tint = {"elegant": (70, 78, 130), "rebel": (8, 4, 20), "colorful": (60, 20, 90), "retro": (60, 6, 40), "dreamy": (74, 62, 150)}[concept]
    glow = 1 + 0.07 * (1 - away)[..., None]
    lit = np.clip(g_col * glow, 0, 255) * (1 - shade[..., None]) + np.array(tint) * (g_col / 255) * shade[..., None]
    dark = np.clip(g_col, 0, 255) * 0.62
    # Neck: a shadow where the collar goes around it.
    nshade = ndi.gaussian_filter(front_a, 3.5 * S)[..., None] * 0.42
    skin = hc * (1 - nshade) + np.array([70, 20, 50]) * (hc / 255) * nshade
    out, a = over(dark, inner_a, hc, hb)
    if name in LONG:
        # Between the locks in front and the neck there is more hair, in the dark, down to the shoulders.
        solid = hf > 0.5
        first, last = np.argmax(solid, 1), W2 - 1 - np.argmax(solid[:, ::-1], 1)
        cols = np.arange(W2)[None, :]
        edge = np.where((front_a > 0.5).any(0), np.argmax(front_a > 0.5, 0), 0)[None, :]
        gap = solid.any(1)[:, None] & (cols > first[:, None]) & (cols < last[:, None]) & (Y * S < edge + 8) & (Y > cy - 90) & (X > LONG[name][0]) & (X < LONG[name][1])
        for q in p.get("fill", []):  # hair that ended where the old shoulder was
            gap = gap | (poly(q, S, (W, H)) > 0.5)
        behind = np.ones((H2, W2, 3)) * h["dark"]
        out, a = over(behind, ndi.gaussian_filter(gap.astype(float), 0.8), out, a)
    out, a = over(out, a, skin, hn)
    out, a = over(out, a, lit, front_a)
    out, a = over(out, a, hc, hf)
    pre = np.dstack([out * a[..., None], a * 255])
    small = np.stack([np.asarray(Image.fromarray(pre[..., i].astype(np.float32)).resize((W, H), Image.LANCZOS)) for i in range(4)], -1)
    a = np.clip(small[..., 3], 0, 255)
    rgb = np.clip(small[..., :3] / np.maximum(a / 255, 1e-3)[..., None], 0, 255)
    at = ndi.distance_transform_edt(a < 60, return_distances=False, return_indices=True)
    rgb = np.where((a < 60)[..., None], rgb[at[0], at[1]], rgb)
    a[a < 6] = 0
    return Image.fromarray(np.dstack([rgb, a]).round().astype(np.uint8), "RGBA")


def one(job):
    name, concept, art, debug, write, quality = job
    im = dress(name, concept, art, head(name))
    if debug:
        os.makedirs(debug, exist_ok=True)
        im.save(f"{debug}/{concept}-{name}.png")
    if write:
        os.makedirs(f"{ROOT}/outfits/{concept}", exist_ok=True)
        path = f"{ROOT}/outfits/{concept}/{name}.webp"
        im.save(path, quality=quality, method=6, alpha_quality=55)
        return os.path.getsize(path)
    return 0


if __name__ == "__main__":
    from multiprocessing import Pool
    ap = argparse.ArgumentParser()
    ap.add_argument("--garments", required=True)
    ap.add_argument("--only", default="")
    ap.add_argument("--concept", default="")
    ap.add_argument("--debug", default="")
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--quality", type=int, default=66)
    o = ap.parse_args()
    names, concepts = o.only.split(",") if o.only else sorted(P), o.concept.split(",") if o.concept else CONCEPTS
    art = {c: garment(c, o.garments) for c in concepts}
    with Pool() as pool:
        sizes = pool.map(one, [(n, c, art[c], o.debug, o.write, o.quality) for c in concepts for n in names], chunksize=2)
    if o.write:
        print(len(sizes), "pictures,", sum(sizes) // 1024, "KB, biggest", max(sizes) // 1024, "KB")
