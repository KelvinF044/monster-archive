#!/usr/bin/env python3
"""
Monster Stage: the four other faces of each trainee (happy, excited, tired, sad), made from her own portrait.

No new art: the lashes, the brows and most of the mouths are the ones of the illustration, moved. What has to
disappear (an open eye, a smile) is filled with her skin, and the few new lines (small mouth, open smile,
light in the eyes, blush) are drawn 4x bigger in the colours sampled from her face and then reduced.

    python3 scripts/monster-stage-expressions.py [--only f01,f02] [--debug /tmp/folder] [--write]

Reads  public/games/monster-stage/faces/*.webp            (448x608)
Writes public/games/monster-stage/expressions/fNN-<expression>.webp

Each picture is only the part that changed, transparent, on the same 448x608 canvas: Portrait puts it over the
face and over the cutout alike. --debug saves contact sheets to look at before --write.
Needs numpy, scipy and Pillow (tools for whoever edits the art, not for the site).
"""
import argparse
import os

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "games", "monster-stage")
Q = 4  # samples per pixel while drawing

# Read by hand on every portrait. L and R are the eyes as we see them: corners (L outer, inner; R inner, outer),
# top of the lashes, bottom, iris (x, y, rx, ry). bl and br are the brows (outer, inner, peak; inner, outer, peak).
# m is the mouth: left corner, right corner, top and bottom of the lips.
MARKS = {
    "f01": {"L": [(161.3, 222.2), (198.0, 217.9), (186.1, 211.1), (179.9, 229.7), (186.6, 220.0, 8.3, 8.3)], "R": [(240.6, 212.5), (278.7, 204.0), (258.6, 200.1), (255.5, 217.9), (255.9, 209.6, 7.9, 7.9)], "bl": [(160.9, 196.8), (191.3, 189.7), (176.8, 189.9)], "br": [(231.1, 184.8), (282.8, 181.0), (255.5, 176.9)], "m": [(201.7, 276.7), (255.5, 268.0), 268.6, 294.5]},
    "f02": {"L": [(145.3, 212.6), (190.9, 212.6), (171.2, 201.3), (170.1, 225.3), (177.4, 214.7, 10.6, 10.6)], "R": [(238.7, 209.2), (285.8, 194.3), (261.4, 188.2), (256.1, 214.7), (258.4, 203.0, 11.0, 11.0)], "bl": [(149.3, 184.4), (187.1, 183.3), (168.0, 179.7)], "br": [(225.3, 179.1), (282.6, 167.4), (255.0, 166.3)], "m": [(199.4, 275.6), (249.7, 265.7), 270.3, 286.9]},
    "f03": {"L": [(142.0, 175.8), (191.8, 173.2), (170.3, 158.1), (170.3, 194.7), (177.5, 177.5, 11.3, 13.7)], "R": [(236.9, 171.5), (292.7, 156.9), (258.7, 148.3), (260.5, 185.2), (255.3, 170.6, 11.3, 14.1)], "bl": [(147.2, 144.0), (187.0, 137.7), (169.5, 135.8)], "br": [(235.6, 130.3), (284.5, 132.0), (258.7, 126.0)], "m": [(200.0, 224.7), (238.1, 221.3), 219.6, 247.9]},
    "f04": {"L": [(143.5, 194.0), (190.2, 193.2), (173.1, 180.4), (171.3, 212.3), (175.0, 196.3, 11.9, 14.3)], "R": [(243.6, 188.7), (291.8, 182.2), (264.7, 172.0), (262.9, 204.9), (261.0, 190.5, 11.7, 13.9)], "bl": [(146.6, 168.0), (188.7, 154.8), (169.5, 153.7)], "br": [(237.2, 153.7), (292.2, 162.5), (259.2, 148.2)], "m": [(203.2, 253.1), (239.4, 251.3), 242.7, 270.0]},
    "f05": {"L": [(157.4, 171.5), (197.6, 171.8), (180.3, 160.1), (181.1, 187.1), (184.4, 174.6, 9.5, 11.0)], "R": [(236.6, 165.4), (277.1, 155.2), (254.2, 149.0), (251.4, 176.4), (252.3, 163.9, 9.5, 11.0)], "bl": [(161.5, 147.1), (196.7, 142.9), (181.1, 139.9)], "br": [(230.3, 138.3), (272.1, 136.7), (251.4, 129.9)], "m": [(204.5, 216.8), (244.4, 210.1), 209.8, 229.2]},
    "f06": {"L": [(121.4, 290.7), (187.4, 300.4), (157.9, 283.7), (152.7, 305.3), (168.2, 295.0, 10.8, 9.8)], "R": [(235.0, 292.7), (301.0, 274.7), (268.4, 270.1), (255.5, 293.7), (265.8, 282.9, 11.6, 9.8)], "bl": [(148.9, 258.5), (188.2, 268.8), (165.6, 259.3)], "br": [(228.6, 260.3), (291.5, 247.0), (260.7, 247.0)], "m": [(188.2, 375.7), (259.9, 367.7), 367.7, 400.1]},
    "f07": {"L": [(121.1, 208.9), (166.8, 214.3), (141.8, 199.5), (147.2, 223.9), (156.5, 210.4, 10.9, 10.9)], "R": [(215.2, 211.1), (267.4, 203.9), (242.9, 195.6), (236.3, 217.4), (239.6, 206.0, 10.0, 10.9)], "bl": [(117.8, 182.6), (165.7, 187.6), (138.5, 178.9)], "br": [(203.7, 184.3), (269.0, 178.9), (236.3, 173.9)], "m": [(167.2, 283.9), (230.3, 280.0), 277.4, 308.7]},
    "f08": {"L": [(153.4, 361.7), (203.6, 370.1), (174.0, 356.1), (180.1, 378.6), (185.7, 368.1, 10.0, 10.0)], "R": [(255.0, 361.1), (304.6, 354.7), (278.5, 350.5), (276.5, 373.4), (272.8, 363.1, 10.6, 8.4)], "bl": [(149.9, 343.0), (206.2, 345.6), (174.0, 338.0)], "br": [(246.3, 342.4), (303.6, 337.0), (274.4, 333.0)], "m": [(206.4, 430.0), (261.6, 427.6), 425.0, 454.9]},
    "f09": {"L": [(140.4, 208.0), (196.3, 210.2), (171.7, 195.9), (171.7, 228.1), (178.8, 214.7, 11.2, 12.3)], "R": [(250.0, 211.6), (303.2, 216.5), (274.6, 199.7), (279.1, 232.1), (269.7, 217.6, 11.6, 12.5)], "bl": [(151.6, 178.9), (214.2, 175.1), (187.3, 167.7)], "br": [(238.8, 174.0), (305.9, 189.2), (261.2, 170.6)], "m": [(197.4, 284.7), (242.4, 288.3), 279.1, 302.8]},
    "f10": {"L": [(144.1, 201.5), (190.1, 206.7), (170.1, 193.2), (171.0, 215.0), (178.8, 206.3, 9.3, 8.3)], "R": [(237.1, 209.4), (289.5, 212.8), (261.7, 198.9), (261.7, 221.9), (258.4, 211.9, 10.2, 8.9)], "bl": [(144.1, 175.6), (193.2, 177.0), (171.0, 169.3)], "br": [(230.3, 178.0), (289.5, 185.4), (250.6, 173.9)], "m": [(188.0, 265.4), (235.8, 271.1), 261.7, 288.7]},
    "f11": {"L": [(143.5, 214.0), (194.8, 208.7), (170.3, 196.2), (172.2, 224.4), (177.6, 209.6, 12.3, 13.4)], "R": [(243.0, 201.0), (298.2, 189.9), (269.8, 181.3), (264.1, 209.6), (265.0, 196.2, 12.6, 13.0)], "bl": [(139.7, 186.7), (186.6, 173.3), (172.2, 171.3)], "br": [(229.6, 166.6), (286.7, 161.8), (254.5, 157.4)], "m": [(205.7, 269.0), (249.2, 263.2), 261.9, 281.4]},
    "f12": {"L": [(140.4, 229.9), (196.1, 235.3), (170.9, 219.9), (172.1, 252.4), (178.3, 237.7, 12.7, 14.2)], "R": [(246.7, 246.3), (303.7, 246.3), (272.4, 229.4), (272.4, 262.2), (266.3, 247.0, 13.0, 14.7)], "bl": [(142.8, 198.6), (199.5, 199.8), (167.3, 190.0)], "br": [(243.0, 205.4), (309.1, 216.2), (267.5, 199.8)], "m": [(181.9, 303.0), (252.8, 310.6), 301.8, 349.2]},
    "f13": {"L": [(151.6, 268.4), (200.6, 271.8), (177.5, 253.0), (177.5, 285.4), (181.9, 272.2, 10.1, 13.7)], "R": [(249.1, 271.8), (298.3, 267.8), (273.4, 253.0), (271.2, 285.4), (268.5, 272.2, 11.0, 13.7)], "bl": [(156.5, 235.8), (207.7, 244.0), (180.8, 228.1)], "br": [(241.0, 243.5), (295.5, 236.9), (269.0, 227.6)], "m": [(187.8, 329.1), (265.0, 329.5), 327.3, 366.4]},
    "f14": {"L": [(157.3, 240.9), (203.1, 248.9), (185.4, 232.3), (187.0, 258.8), (187.5, 246.9, 9.4, 10.3)], "R": [(245.3, 249.4), (291.8, 240.6), (264.0, 232.3), (262.3, 258.8), (261.5, 246.9, 9.6, 10.3)], "bl": [(162.2, 220.4), (204.4, 217.5), (182.9, 210.5)], "br": [(244.9, 217.5), (288.4, 221.3), (264.0, 210.5)], "m": [(194.0, 297.2), (254.7, 297.2), 294.0, 321.8]},
    "f15": {"L": [(162.3, 192.7), (200.6, 190.5), (182.6, 178.7), (187.6, 206.2), (190.1, 195.2, 9.4, 11.1)], "R": [(245.3, 184.3), (285.4, 180.0), (261.8, 169.4), (262.6, 198.6), (260.1, 187.1, 9.3, 11.5)], "bl": [(154.7, 162.4), (198.6, 160.7), (176.7, 155.3)], "br": [(239.4, 155.6), (281.2, 151.7), (260.1, 146.3)], "m": [(196.9, 243.8), (259.2, 236.2), 234.0, 267.4]},
    "f16": {"L": [(141.3, 193.1), (195.5, 201.7), (171.0, 182.4), (175.0, 219.2), (177.6, 205.7, 12.7, 12.4)], "R": [(251.9, 201.7), (307.2, 192.5), (274.4, 182.4), (269.4, 219.2), (269.4, 205.7, 12.7, 12.4)], "bl": [(142.9, 160.5), (199.1, 166.0), (169.0, 155.9)], "br": [(249.3, 166.0), (309.6, 170.0), (271.4, 155.9)], "m": [(187.1, 260.7), (260.0, 260.7), 259.9, 292.5]},
    "f17": {"L": [(151.4, 173.7), (192.6, 169.5), (172.8, 158.1), (173.7, 191.1), (180.5, 176.1, 9.5, 13.2)], "R": [(239.1, 165.8), (284.5, 165.4), (258.8, 152.3), (255.2, 185.9), (255.5, 173.1, 9.5, 12.1)], "bl": [(146.2, 145.8), (190.2, 138.0), (172.8, 132.1)], "br": [(236.5, 135.6), (282.6, 138.3), (255.2, 127.0)], "m": [(187.4, 224.4), (252.8, 222.2), 216.2, 258.8]},
    "f18": {"L": [(152.9, 230.0), (203.5, 230.8), (180.4, 217.8), (183.1, 248.0), (188.2, 234.9, 11.2, 12.2)], "R": [(242.5, 229.0), (293.5, 226.3), (263.2, 217.4), (261.4, 247.0), (259.1, 233.6, 11.2, 12.2)], "bl": [(166.9, 204.3), (205.6, 200.7), (187.6, 194.4)], "br": [(239.8, 200.2), (277.6, 199.8), (257.8, 193.5)], "m": [(205.3, 282.8), (246.7, 280.1), 279.9, 293.9]},
    "f19": {"L": [(159.1, 166.4), (212.9, 179.1), (183.2, 158.4), (186.2, 185.1), (192.6, 172.1, 10.6, 10.6)], "R": [(255.9, 186.5), (308.7, 183.5), (279.6, 170.7), (282.6, 197.2), (274.5, 183.1, 10.6, 10.6)], "bl": [(160.1, 149.0), (219.3, 146.0), (194.2, 137.5)], "br": [(260.5, 150.0), (309.7, 157.0), (276.6, 144.5)], "m": [(195.2, 243.9), (256.5, 252.0), 241.7, 273.1]},
    "f20": {"L": [(139.5, 234.0), (198.3, 230.3), (173.5, 211.3), (170.8, 250.4), (180.8, 231.4, 13.6, 16.2)], "R": [(253.9, 223.0), (319.7, 209.2), (284.4, 197.4), (277.9, 236.1), (281.0, 217.3, 15.1, 17.2)], "bl": [(143.4, 190.4), (198.3, 185.1), (173.5, 179.4)], "br": [(244.0, 182.5), (314.5, 178.1), (275.3, 170.0)], "m": [(202.2, 306.1), (272.2, 296.7), 299.3, 332.2]},
    "f21": {"L": [(116.9, 212.2), (191.7, 228.9), (152.7, 204.5), (154.0, 247.4), (162.5, 224.9, 17.2, 17.2)], "R": [(253.5, 238.7), (329.9, 238.2), (289.3, 220.9), (288.0, 262.6), (282.7, 241.3, 17.2, 17.2)], "bl": [(143.4, 174.5), (200.4, 201.6), (169.9, 179.8)], "br": [(248.2, 206.3), (329.1, 203.7), (289.3, 192.5)], "m": [(175.2, 311.9), (257.5, 319.9), 309.8, 352.2]},
    "f22": {"L": [(145.1, 204.6), (197.7, 211.5), (168.0, 196.5), (174.7, 218.3), (179.2, 207.7, 9.4, 9.4)], "R": [(241.0, 211.5), (294.3, 201.9), (266.9, 194.0), (266.9, 216.7), (262.8, 205.5, 10.1, 10.1)], "bl": [(147.8, 186.8), (206.2, 186.8), (177.0, 184.6)], "br": [(235.4, 180.1), (291.6, 172.2), (262.4, 170.4)], "m": [(184.4, 276.0), (260.1, 271.1), 270.6, 310.4]},
    "f23": {"L": [(133.0, 230.2), (186.2, 250.2), (156.7, 227.6), (160.5, 254.6), (167.7, 239.9, 11.1, 10.3)], "R": [(243.3, 253.8), (299.8, 244.3), (269.7, 236.6), (271.0, 263.6), (267.9, 248.1, 10.8, 10.3)], "bl": [(134.8, 204.5), (192.6, 216.8), (160.5, 199.3)], "br": [(235.6, 219.9), (300.6, 217.8), (268.5, 207.5)], "m": [(172.6, 322.7), (251.2, 328.3), 322.2, 367.6]},
    "f24": {"L": [(167.8, 226.8), (203.7, 227.8), (186.9, 218.3), (188.4, 237.5), (191.5, 228.3, 8.4, 8.4)], "R": [(238.1, 222.2), (277.9, 215.0), (258.0, 209.2), (256.5, 230.6), (256.5, 220.6, 8.6, 9.2)], "bl": [(169.3, 205.3), (202.9, 204.6), (186.1, 202.3)], "br": [(232.0, 202.3), (268.7, 192.3), (256.5, 193.1)], "m": [(213.2, 272.9), (239.6, 271.1), 269.1, 281.8]},
    "f25": {"L": [(136.6, 245.0), (184.1, 247.1), (158.0, 237.3), (163.1, 259.7), (170.2, 247.5, 9.8, 8.6)], "R": [(221.2, 238.9), (270.1, 214.5), (245.7, 215.5), (240.6, 240.3), (243.2, 229.7, 9.8, 9.4)], "bl": [(138.6, 225.7), (180.4, 223.0), (160.0, 219.5)], "br": [(209.0, 213.8), (264.0, 198.1), (237.5, 199.2)], "m": [(196.3, 296.0), (235.5, 287.3), 287.9, 304.6]},
    "f26": {"L": [(168.2, 183.3), (204.5, 185.7), (185.3, 176.9), (190.1, 192.6), (191.7, 184.9, 8.0, 7.0)], "R": [(243.8, 184.6), (281.1, 175.3), (262.2, 172.5), (262.2, 188.6), (256.6, 181.2, 8.0, 7.4)], "bl": [(166.1, 167.6), (206.9, 166.9), (186.9, 163.7)], "br": [(238.2, 166.0), (283.9, 159.2), (267.0, 158.4)], "m": [(211.3, 237.9), (244.1, 236.2), 231.7, 248.7]},
    "f27": {"L": [(133.5, 241.5), (181.5, 245.3), (157.5, 232.2), (161.3, 273.6), (168.8, 255.4, 10.9, 14.7)], "R": [(233.8, 264.3), (295.3, 280.2), (257.3, 250.9), (259.9, 293.4), (261.9, 273.1, 12.6, 15.7)], "bl": [(137.2, 211.7), (183.5, 216.3), (161.3, 204.9)], "br": [(235.8, 224.6), (290.2, 240.8), (259.9, 223.1)], "m": [(167.6, 322.4), (232.6, 337.6), 321.2, 357.3]},
    "f28": {"L": [(145.5, 182.9), (200.2, 188.8), (174.9, 171.9), (176.0, 202.1), (179.3, 187.7, 11.9, 13.7)], "R": [(240.4, 186.6), (293.5, 178.5), (266.4, 169.0), (263.1, 199.4), (260.2, 185.5, 11.0, 13.2)], "bl": [(149.1, 159.1), (197.6, 155.7), (176.0, 149.6)], "br": [(239.5, 153.1), (292.9, 154.2), (264.2, 145.2)], "m": [(185.2, 247.7), (257.6, 244.6), 245.1, 271.5]},
    "f29": {"L": [(167.9, 222.6), (207.9, 228.3), (187.2, 215.2), (191.0, 234.7), (192.0, 224.9, 9.0, 9.2)], "R": [(251.6, 232.8), (293.6, 235.6), (270.9, 223.9), (272.8, 243.3), (265.7, 233.1, 9.2, 9.2)], "bl": [(176.6, 197.5), (216.6, 200.4), (199.7, 194.1)], "br": [(251.1, 205.8), (293.0, 213.9), (265.1, 200.8)], "m": [(193.5, 282.8), (256.4, 288.6), 281.6, 313.0]},
    "f30": {"L": [(154.0, 207.7), (198.2, 206.3), (177.8, 197.5), (172.5, 216.6), (182.3, 206.9, 9.7, 8.3)], "R": [(237.1, 201.9), (283.6, 191.3), (259.2, 186.9), (253.9, 206.7), (253.0, 198.0, 10.3, 8.0)], "bl": [(156.6, 183.9), (194.6, 182.1), (176.1, 179.3)], "br": [(229.1, 175.0), (269.8, 167.8), (253.9, 168.3)], "m": [(204.4, 260.3), (245.0, 255.0), 254.1, 273.5]},
    "f31": {"L": [(164.6, 254.5), (207.8, 255.4), (188.0, 245.9), (189.8, 264.4), (192.5, 256.3, 9.0, 7.6)], "R": [(247.4, 250.0), (293.7, 242.5), (269.0, 237.8), (265.4, 257.2), (263.6, 249.1, 8.6, 7.6)], "bl": [(169.1, 233.8), (209.6, 224.8), (191.6, 220.3)], "br": [(238.4, 221.6), (281.6, 220.3), (258.2, 214.6)], "m": [(212.7, 309.8), (250.6, 306.9), 304.4, 325.6]},
    "f32": {"L": [(127.9, 258.5), (196.4, 261.9), (165.6, 245.7), (167.9, 282.1), (172.4, 263.7, 16.2, 17.1)], "R": [(249.4, 259.2), (321.8, 245.7), (285.9, 237.9), (275.7, 273.8), (273.9, 255.8, 16.2, 17.5)], "bl": [(133.0, 226.6), (191.5, 216.5), (173.5, 209.8)], "br": [(246.5, 216.5), (306.1, 215.4), (276.9, 206.4)], "m": [(203.4, 332.7), (251.7, 330.4), 328.9, 351.8]},
    "f33": {"L": [(108.2, 232.0), (154.8, 224.7), (135.6, 218.9), (128.6, 239.9), (142.6, 226.4, 9.1, 6.6)], "R": [(199.4, 205.8), (253.9, 170.3), (232.6, 175.2), (220.4, 202.3), (224.7, 189.2, 10.5, 9.6)], "bl": [(108.5, 210.5), (145.2, 204.9), (134.7, 201.4)], "br": [(177.5, 189.2), (224.7, 159.5), (199.4, 170.0)], "m": [(181.6, 287.4), (229.5, 269.9), 272.2, 298.4]},
}
# Line where the shadow of the face crosses the mouth, top to bottom: the skin has two tones there.
SPLIT = {
    "f06": [(211.9, 360.0), (211.3, 370.3), (214.9, 380.6), (220.8, 393.4), (230.6, 403.2), (227.3, 414.0)],
    "f33": [(191.0, 272.2), (188.9, 276.2), (194.2, 283.6), (200.3, 292.3), (206.0, 301.9), (205.5, 309.8)],
}
# Skin in the shadow, for the faces where an eye or half a mouth is inside it.
SHADE = {"f06": (160, 330), "f20": (151, 245), "f21": (121, 252), "f33": (165, 250)}
# Hair that passes in front of an eye: it stays where it is (polygon).
HAIR = {
    "f05": [(148, 120), (163.2, 120), (161.8, 160), (162.6, 176), (164.5, 190), (148, 190)],
    "f06": [(100, 245), (150, 262), (136, 273.7), (128.3, 282.5), (121.6, 289.4), (100, 291)],
    "f21": [(132.6, 175), (143.4, 175), (139.2, 210), (139.6, 235), (138, 265), (129.2, 265), (133.7, 244), (134.9, 210)],
    "f31": [(181.6, 215), (186, 215), (183.3, 236), (180, 246.5), (178, 252), (176.8, 262), (166.5, 279), (163.5, 279), (174.8, 262), (176.2, 252), (175.7, 246), (178, 236)],
}
# Left of this x the lid is behind the hair: when the lid comes down, it is hair that shows over it.
BEHIND = {"f20": 164.0}
# How far under the eye the lower lashes go, where something is painted close to them.
REACH = {"f04": 1.4, "f06": 2.0, "f14": 1.4, "f20": 1.4}

# Big painted cheeks: no more blush on top. And the ones with clean cheeks: they get the little strokes too.
NO_LIPSTICK = {"f03", "f16", "f21", "f27", "f31", "f32"}
ROUGE = {"f04", "f20"}
BARE_CHEEKS = {"f03", "f05", "f09", "f17", "f24", "f25", "f26", "f31", "f33"}

EXPRESSIONS = ("happy", "excited", "tired", "sad")
WHITE = np.array([253.0, 252.0, 253.0])


def luma(a):
    return a @ np.array([0.299, 0.587, 0.114])


def smooth(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def over(base, colour, alpha):
    a = np.clip(alpha, 0, 1)[..., None]
    return base * (1 - a) + np.asarray(colour) * a


def membrane(img, known):
    """The smoothest surface that touches every known pixel: a face with nothing on it."""
    h, w = known.shape
    ids = -np.ones((h, w), int)
    miss = ~known
    n = int(miss.sum())
    ids[miss] = np.arange(n)
    ys, xs = np.nonzero(miss)
    rows, cols, vals = [], [], []
    b = np.zeros((n, 3))
    diag = np.full(n, 1e-6)
    b += img[known].mean(0) * 1e-6
    me = ids[ys, xs]
    for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        y, x = ys + dy, xs + dx
        ok = (y >= 0) & (y < h) & (x >= 0) & (x < w)
        diag[me[ok]] += 1
        yk, xk, mk = y[ok], x[ok], me[ok]
        k = known[yk, xk]
        np.add.at(b, mk[k], img[yk[k], xk[k]])
        rows.append(mk[~k]); cols.append(ids[yk[~k], xk[~k]]); vals.append(np.full((~k).sum(), -1.0))
    rows.append(np.arange(n)); cols.append(np.arange(n)); vals.append(diag)
    A = coo_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), shape=(n, n)).tocsc()
    out = img.copy()
    out[miss] = spsolve(A, b)
    return out


class Frame:
    """A small canvas over an eye or a mouth, turned with it, Q samples per pixel. u runs along it, v goes down."""

    def __init__(self, a, b, left, right, up, down):
        a, b = np.array(a), np.array(b)
        self.c = (a + b) / 2
        d = b - a
        self.w = float(np.hypot(*d))
        self.t = d / self.w
        self.u = np.arange(-self.w / 2 - left, self.w / 2 + right, 1 / Q)
        self.v = np.arange(-up, down, 1 / Q)
        self.V, self.U = np.meshgrid(self.v, self.u, indexing="ij")

    def local(self, p):
        x, y = p[0] - self.c[0], p[1] - self.c[1]
        return x * self.t[0] + y * self.t[1], -x * self.t[1] + y * self.t[0]

    def take(self, img, order=1):
        X = self.c[0] + self.U * self.t[0] - self.V * self.t[1]
        Y = self.c[1] + self.U * self.t[1] + self.V * self.t[0]
        if img.ndim == 2:
            return ndi.map_coordinates(img, [Y, X], order=order, mode="nearest")
        return np.stack([ndi.map_coordinates(img[..., k], [Y, X], order=order, mode="nearest") for k in range(3)], -1)

    def put(self, img, new, alpha):
        """Back to the picture: every pixel is the mean of 4x4 samples."""
        h, w = img.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w]
        r = max(len(self.u), len(self.v)) / Q
        near = np.hypot(xx - self.c[0], yy - self.c[1]) < r
        ys, xs = np.nonzero(near)
        acc = np.zeros((len(ys), 4))
        pre = np.concatenate([new * alpha[..., None], alpha[..., None]], -1)
        off = (np.arange(4) + 0.5) / 4 - 0.5
        for oy in off:
            for ox in off:
                u, v = self.local((xs + ox, ys + oy))
                iu, iv = (u - self.u[0]) * Q, (v - self.v[0]) * Q
                for k in range(4):
                    acc[:, k] += ndi.map_coordinates(pre[..., k], [iv, iu], order=1, mode="constant", cval=0)
        acc /= 16
        img[ys, xs] = img[ys, xs] * (1 - acc[:, 3:]) + acc[:, :3]


def arch(x, left, top, right):
    """Two half parabolas that meet flat at the top: the shape of a lid."""
    (xl, yl), (xt, yt), (xr, yr) = left, top, right
    s = np.where(x < xt, (xt - x) / max(1, xt - xl), (x - xt) / max(1, xr - xt))
    round_ = np.where(s < 1, 1 - np.sqrt(np.clip(1 - s**2, 0, 1)), s**2)
    return yt + (np.where(x < xt, yl, yr) - yt) * (0.5 * np.minimum(s, 1.25) ** 2 + 0.5 * np.minimum(round_, 1.5))


def cup(x, left, bottom, right):
    """The lower lid: flatter in the middle and steeper at the corners than an arch."""
    (xl, yl), (xb, yb), (xr, yr) = left, bottom, right
    s = np.where(x < xb, (xb - x) / max(1, xb - xl), (x - xb) / max(1, xr - xb))
    return yb + (np.where(x < xb, yl, yr) + 0.30 * yb - yb) * np.minimum(s, 1.2) ** 3.6


def robust(x, y, ok, deg, tol):
    ok = ok.copy()
    for _ in range(4):
        if ok.sum() < deg + 4:
            break
        p = np.polyfit(x[ok], y[ok], deg)
        r = np.abs(np.polyval(p, x) - y)
        ok &= r < max(tol, 2.0 * np.median(r[ok]))
    return np.polyval(p, x)


class Eye:
    def __init__(self, face, side):
        a, b, top, bot, iris = face.m[side]
        self.face, self.outer = face, -1 if side == "L" else 1
        f = self.f = Frame(a, b, 13, 13, 30, 30)
        hw = self.hw = f.w / 2
        self.top, self.bot = f.local(top), f.local(bot)
        self.h = self.bot[1] - self.top[1]
        iu, iv = f.local(iris[:2])
        self.iris = (iu, iv, iris[2], iris[3])
        self.S = f.take(face.bare)
        self.hair = f.take(face.hair.astype(float)) if face.hair is not None else np.zeros(f.U.shape)
        self.skin = f.take(face.near.astype(float))
        self.reach = REACH.get(face.name, 4.6)
        self.G = arch(f.u, (-hw, 0), self.top, (hw, 0))
        self.B = cup(f.u, (-hw, 0), self.bot, (hw, 0))
        # The white of the eye that shows beside a strand is not the strand.
        self.strand = self.hair * (luma(f.take(face.img)) - luma(self.S) < 4)
        self.hair = self.strand.copy()
        self.beside()
        self.lash(np.clip(f.take(face.img, 3), 0, 255))

    def beside(self):
        """Where the skin ends past the outer corner, the hair starts: nothing is painted from there on."""
        f, shut = self.f, False
        for i in np.argsort(f.u * self.outer):
            if f.u[i] * self.outer - self.hw < -1.5:
                continue
            g = self.G[i]
            above, under = (f.v > g - 9) & (f.v < g - 3.5), (f.v > g + 4.5) & (f.v < g + 10)
            shut = shut or (self.skin[above, i].mean() < 0.3 and self.skin[under, i].mean() < 0.3)
            if shut:
                self.hair[:, i] = 1

    def lash(self, P):
        """Finds the upper lashes: where they start, how thick they are, and their own colour and transparency."""
        f, S, u, v = self.f, self.S, self.f.u, self.f.v
        self.P = P
        dark = luma(S) - luma(P)
        rel = f.V - self.G[None]
        band = (rel > -3) & (rel < 5) & (np.abs(f.U) < self.hw)
        dn = dark / max(40, np.percentile(dark[band], 92))
        inside = np.abs(u) < self.hw - 0.5
        T, L, good = np.array(self.G), np.zeros_like(u), np.zeros(len(u), bool)
        run_ok = np.zeros(len(u), bool)
        for i in np.nonzero(inside)[0]:
            hot = dn[:, i] > 0.5
            starts = np.nonzero(hot[1:] & ~hot[:-1])[0] + 1
            best = 0
            for s0 in starts[(rel[starts, i] > -5.5) & (rel[starts, i] < 6)]:
                k0 = s0
                while k0 < len(v) and dn[k0, i] > 0.45:
                    k0 += 1
                # The fold over the lid is a thin line: the lashes are the heavy one.
                weight = min(dn[s0:k0, i].sum() / Q, 4.5) - 0.35 * abs(rel[s0, i])
                if weight > best or not good[i]:
                    best, j, k, good[i] = weight, s0, k0, True
            if not good[i]:
                continue
            T[i] = v[j]
            L[i] = (k - j) / Q
            run_ok[i] = 0.7 < L[i] < 0.27 * self.h + 1.2 and self.hair[j, i] < 0.3
        T = np.where(inside, robust(u, ndi.median_filter(T, 4 * Q), good & inside, 6, 1.0), self.G)
        L = robust(u, L, run_ok, 2, 0.8) if run_ok.sum() > 0.2 * inside.sum() else np.full_like(u, 0.17 * self.h)
        L = np.clip(L, 1.0, 0.3 * self.h)
        # Past the corners the lashes are a small wing.
        ends = np.nonzero(inside)[0][[0, -1]]
        T[: ends[0]], T[ends[1]:] = T[ends[0]], T[ends[1]]
        L[: ends[0]], L[ends[1]:] = np.maximum(L[ends[0]], 2.5), np.maximum(L[ends[1]], 2.5)
        self.T, self.L = T, L
        up = f.V - T[None]
        core = (up > -0.5) & (up < L[None] * 0.8) & (np.abs(f.U) < self.hw)
        zone = (up > -4.6) & (up < L[None] + 0.5) & (dn > 0.28) & (np.abs(f.U) < self.hw + 8) & (self.hair < 0.3)
        # The fold can touch a lash: it is long and flat, so whatever is not near a lash root goes back to the lid.
        wide = ndi.binary_opening(zone & (up < -1.6), structure=np.ones((1, int(3.2 * Q))))
        zone &= ~ndi.binary_dilation(wide, iterations=2)
        lab, _ = ndi.label(zone | core)
        keep = np.isin(lab, np.unique(lab[core & (lab > 0)]))
        near = ndi.binary_dilation(keep, iterations=3)
        edge = 1 - smooth(up, L[None] - 0.45, L[None] + 0.35)
        self.a = smooth(dn, 0.12, 0.72) * near * edge
        # A reflection that bites the lashes leaves a hole: close it along the line.
        self.a = np.maximum(self.a, ndi.grey_closing(self.a, size=(1, 9 * Q)) * (up > 0.2) * edge * (np.abs(f.U) < self.hw))
        solid = keep & (dn > 0.66)
        idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
        self.col = P[idx[0], idx[1]]
        self.mask = ndi.binary_dilation(keep, iterations=5)
        self.tidy()

    def tidy(self):
        """The lid with no lash tips: in the curve of the lid the fold is flat and a tip is thin and upright."""
        f, reach = self.f, 11
        r = np.arange(-reach, 1.5, 1 / Q)
        R, U = np.meshgrid(r, np.arange(len(f.u)), indexing="ij")
        iv = (R + self.T[None] - f.v[0]) * Q
        flat = np.stack([ndi.map_coordinates(self.P[..., k], [iv, U], order=1, mode="nearest") for k in range(3)], -1)
        closed = ndi.grey_closing(flat, size=(1, int(3.4 * Q), 1))
        thin = luma(closed) - luma(flat) > 18
        # A strand of hair comes from above: only what starts inside the lid is a lash.
        lab, _ = ndi.label(ndi.binary_dilation(thin, iterations=1))
        thin &= ~np.isin(lab, np.unique(lab[:3][lab[:3] > 0]))
        thin &= (U > 2 * Q) & (U < len(f.u) - 2 * Q)
        lab, n = ndi.label(thin)
        for k, box in enumerate(ndi.find_objects(lab), 1):
            tall, wide = box[0].stop - box[0].start, box[1].stop - box[1].start
            if tall < 1.1 * Q or wide > 1.5 * tall + Q:
                thin[lab == k] = False
        soft = ndi.gaussian_filter(ndi.binary_dilation(thin, iterations=3).astype(np.float32), Q * 0.3)
        back = [(f.V - self.T[None] + reach) * Q, np.broadcast_to(np.arange(len(f.u))[None], f.U.shape)]
        m = ndi.map_coordinates(soft, back, order=1, mode="constant") * (f.V < self.T[None] + 0.5) * (np.abs(f.U) < self.hw + 6) * (self.hair < 0.3)
        c = np.stack([ndi.map_coordinates(closed[..., k], back, order=1, mode="nearest") for k in range(3)], -1)
        self.tip = m
        c = np.minimum(c, self.S)
        self.S = np.where((f.V < self.T[None] - 1.0)[..., None], over(self.P, c, m), self.S)
        self.above = self.S
        if self.face.name in BEHIND and self.outer < 0:
            x = f.c[0] + f.U * f.t[0] - f.V * f.t[1]
            lum = luma(self.P)
            hair = np.median(self.P[(x < BEHIND[self.face.name]) & (f.V < self.T[None] - 3) & (f.V > self.T[None] - 9) & (lum > 120) & (lum < 195)], 0)
            k = (1 - smooth(x, BEHIND[self.face.name] - 0.6, BEHIND[self.face.name] + 0.6)) * (f.V > self.T[None] - 1.9)
            self.above = over(self.S, hair, k)

    def moved(self, d):
        """The lashes with each column moved d pixels down."""
        f = self.f
        iv = (f.V - d[None] - f.v[0]) * Q
        iu = np.broadcast_to(np.arange(len(f.u))[None], iv.shape)
        a = ndi.map_coordinates(self.a, [iv, iu], order=1, mode="constant")
        c = np.stack([ndi.map_coordinates(self.col[..., k], [iv, iu], order=1, mode="nearest") for k in range(3)], -1)
        return a, c

    def area(self):
        """Everything that belongs to the eye, a little bigger."""
        f = self.f
        s = np.clip(1 - (np.abs(f.U) / (self.hw + 2.5)) ** 6, 0, 1)
        e = (f.V > self.T[None] - 1.1) & (f.V < self.B[None] + self.reach * s + 0.6) & (np.abs(f.U) < self.hw + 3)
        # What is left of the white of the eye at a square corner.
        white = (luma(self.P) - luma(self.S) > 7) & (f.V > self.T[None] - 0.5) & (f.V < self.B[None] + 5) & (np.abs(f.U) < self.hw + 6)
        e = (e | self.mask | ndi.binary_dilation(white, iterations=3)) & (self.hair < 0.4)
        return np.maximum(ndi.gaussian_filter(e.astype(np.float32), Q * 0.45), self.tip)

    def knot(self, img):
        """Where a strand crosses the lashes, the old lashes on top of it become hair."""
        if self.face.name != "f31" or self.outer > 0:
            return
        f = self.f
        clear = (self.strand > 0.5) & (f.V < self.T[None] - 3)
        band = (self.strand > 0.4) & (f.V > self.T[None] - 2.2) & (f.V < self.T[None] + self.L[None] + 0.8)
        f.put(img, np.broadcast_to(np.median(self.P[clear], 0), self.P.shape), ndi.gaussian_filter(band.astype(np.float32), Q * 0.3))

    def side(self):
        """-1 at the inner corner, 1 at the outer one."""
        return self.f.u / self.hw * self.outer

    def happy(self, img):
        s = self.f.u / self.hw
        peak = 0.40 * self.h
        rise = 0.19 * self.f.w
        ends = np.clip(self.top[1] + peak + rise, 0.12 * self.h, self.bot[1] + 1.5)
        d = peak + (ends - peak) * np.clip(np.abs(s), 0, 1.1) ** 2.2
        a, c = self.moved(d)
        under = np.where((self.f.V < (self.T + d)[None] + 1)[..., None], self.above, self.S)
        new = over(under, c, a)
        self.f.put(img, new, np.maximum(self.area(), a * (self.hair < 0.4)))

    def lid(self, img, d, shine=0.0, bag=0.0):
        f = self.f
        a, c = self.moved(d)
        up = f.V - (self.T + d)[None]
        skin = self.above * (1 - np.array([0.03, 0.065, 0.055]) * smooth(up, -8, 0)[..., None])
        eye = self.P * (1 - 0.22 * (1 - smooth(up - self.L[None], 0.2, 2.4)))[..., None]
        if shine:
            eye = self.shine(eye, shine)
        new = over(eye, skin, 1 - smooth(up, self.L[None] * 0.25, self.L[None] * 0.5))
        new = over(new, c, a)
        area = self.area()
        if bag:
            s = np.clip(np.abs(f.U) / (self.hw * 0.86), 0, 1)
            line = self.B[None] + 4.4 + 1.2 * (1 - s**2)
            soft = np.exp(-(((f.V - self.B[None] - 2.6) / 3.2) ** 2)) * (1 - s**2) * (f.V > self.B[None] - 0.5)
            mark = np.exp(-(((f.V - line) / 0.62) ** 2)) * smooth(1 - s, 0.05, 0.5)
            clean = ndi.gaussian_filter((np.abs(self.P - self.S).max(-1) < 16).astype(np.float32), Q * 0.4)
            new = over(new, self.S * np.array([0.80, 0.66, 0.76]), bag * soft * clean)
            new = over(new, self.S * np.array([0.60, 0.46, 0.55]), bag * 0.95 * mark * clean)
            area = np.maximum(area, ndi.gaussian_filter(((soft + mark) > 0.02).astype(np.float32), Q * 0.5))
        self.f.put(img, new, area * (self.hair < 0.4))

    def tired(self, img):
        s = np.clip(np.abs(self.f.u) / self.hw, 0, 1)
        # Narrow eyes close less, or nothing of the iris is left.
        close = np.clip(0.17 + 0.0085 * (self.h * 85 / self.face.span), 0.30, 0.44)
        self.lid(img, self.h * (0.05 + close * (1 - s**2.4)), bag=0.5)

    def sad(self, img):
        s = np.clip(self.side(), -1, 1)
        self.lid(img, self.h * (0.10 * (1 - s**2) + 0.17 * np.clip((s + 0.35) / 1.35, 0, 1) ** 1.4), shine=1.0)

    def excited(self, img):
        f = self.f
        self.P = self.shine(self.P, 0.9, big=1.0)
        cover = (np.hypot((f.U - self.iris[0]) / (self.iris[2] + 1), (f.V - self.iris[1]) / (self.iris[3] + 1)) < 1).astype(np.float32)
        self.f.put(img, self.P, ndi.gaussian_filter(cover, Q * 0.3))

    def shine(self, eye, wet, big=0.0):
        """More light in the eyes: a moon of light at the bottom of the iris and round reflections."""
        f, (x, y, rx, ry) = self.f, self.iris
        X, Y = (f.U - x) / rx, (f.V - y) / ry
        r = np.hypot(X, Y)
        soft = 1.2 / rx
        old = ndi.binary_dilation((eye.min(-1) > 175) & (r < 0.72), iterations=3)
        if old.any():
            idx = ndi.distance_transform_edt(old, return_distances=False, return_indices=True)
            filled = np.where(old[..., None], eye[idx[0], idx[1]], eye)
            filled = np.stack([ndi.gaussian_filter(filled[..., k], Q * 0.8) for k in range(3)], -1)
            eye = over(eye, filled, ndi.gaussian_filter(old.astype(np.float32), Q * 0.25))
        ball = 1 - smooth(r, 0.86 - soft, 0.86)
        moon = ball * smooth(np.hypot(X, Y + 0.42), 0.92, 0.92 + 2 * soft)
        eye = over(eye, over(eye, WHITE, np.full(X.shape, 0.55)), moon * 0.85 * wet)
        dot = lambda cx, cy, sx, sy: 1 - smooth(np.hypot((X - cx) / sx, (Y - cy) / sy), 1 - 1.3 * soft / sx, 1)
        spots = dot(0.40, 0.44, 0.19, 0.17)
        spots = np.maximum(spots, dot(-0.30, -0.36, 0.33, 0.30) if big else dot(-0.32, -0.12, 0.27, 0.24))
        return over(eye, WHITE, spots * 0.97 * ball)


class Mouth:
    def __init__(self, face):
        a, b, top, bot = face.m["m"]
        f = self.f = Frame(a, b, 22, 22, 34, 48)
        self.face, self.hw = face, f.w / 2
        mid = (a[0] + b[0]) / 2
        self.up, self.down = f.local((mid, top))[1], f.local((mid, bot))[1]
        self.S = f.take(face.bare)
        P = self.P = f.take(face.img, 3)
        near = (np.abs(f.U) < self.hw + 1) & (np.abs(f.V) < 4)
        lum = luma(P)
        self.line = np.median(P[near & (lum <= np.percentile(lum[near], 6))], 0)
        lips = (np.abs(f.U) < self.hw * 0.55) & (f.V > self.down * 0.35) & (f.V < self.down + 1) & (lum > 90)
        diff = np.abs(P - self.S).sum(-1)
        lips &= (diff > 26) & (P[..., 0] - P[..., 1] > 34)
        self.skin = np.median(self.S[near], 0)
        self.lip = np.median(P[lips], 0) if lips.sum() > 60 else None
        if face.name in NO_LIPSTICK:
            self.lip = self.skin * np.array([0.94, 0.72, 0.72])

    def area(self):
        f = self.f
        top, bot = self.up - 3.5, self.down + 3.5
        s = np.clip(np.abs(f.U) / (self.hw + 4.5), 0, 1.2)
        box = np.clip(1 - s**4, 0, 1)
        lift = np.minimum(0, 0) - 5.5 * smooth(s, 0.6, 1)
        e = (f.V > top * box - 1.5 + lift * 0.4) & (f.V < bot * box + 1.5) & (s < 1)
        return ndi.gaussian_filter(e.astype(np.float32), Q * 0.45)

    def tint(self, power=1.0):
        """Colour of the lips: hers, or a warmer skin when she wears none."""
        if self.lip is not None:
            return self.lip, 0.94 * power
        return self.skin * np.array([0.95, 0.76, 0.76]), 0.0

    def small(self, img, width, bend, thick=1.0, open_=0.0):
        """A closed mouth: `bend` above zero turns the corners down."""
        f, w = self.f, width / 2
        cy = (self.up + self.down) / 2 * 0.35 + 0.5
        s = f.U / w
        a = np.clip(1 - np.abs(s), 0, 1)
        mid = cy + bend * np.clip(np.abs(s), 0, 1.02) ** 2 - bend * 0.4 + 0.35 * np.sin(s * 5.2) * (1 - s**2) * (np.abs(s) < 1)
        new = self.S.copy()
        lip, power = self.tint()
        if power:
            hu, hl = 0.155 * width, 0.235 * width
            bow = (1 - np.abs(np.clip(s / 0.9, -1, 1)) ** 1.8) * (1 - 0.26 * np.exp(-((s / 0.16) ** 2)))
            low = 1 - np.abs(np.clip(s / 0.8, -1, 1)) ** 2.3
            band = np.minimum(smooth(f.V, mid - hu * bow - 0.45, mid - hu * bow + 0.45), 1 - smooth(f.V, mid + hl * low - 0.45, mid + hl * low + 0.45))
            band = band * (np.abs(s) < 0.9)
            new = over(new, lip, ndi.gaussian_filter(band, Q * 0.3) * power)
            new = over(new, lip * 0.86, np.where(f.V < mid, ndi.gaussian_filter(band, Q * 0.3), 0) * power * 0.55)
            glow = np.hypot((f.U - 0.12 * width) / (0.10 * width), (f.V - mid - hl * 0.48) / 0.8)
            new = over(new, WHITE, (1 - smooth(glow, 0.5, 1)) * 0.6)
        else:
            shade = np.hypot(f.U / (0.17 * width), (f.V - mid - 0.26 * width) / 1.15)
            new = over(new, self.skin * np.array([0.80, 0.62, 0.62]), (1 - smooth(shade, 0.6, 1.05)) * 0.9)
        t = thick * (0.62 + 0.42 * smooth(np.abs(s), 0.55, 0.95)) * np.where(np.abs(s) < 0.3, 0.9, 1)
        dist = np.abs(f.V - mid) / np.sqrt(1 + (2 * bend * s / w) ** 2)
        ink = (1 - smooth(dist, t - 0.3, t + 0.3)) * smooth(a, 0, 0.02)
        for e in (-1, 1):
            dot = np.hypot(f.U - e * w, f.V - (cy + bend * 0.6))
            ink = np.maximum(ink, 1 - smooth(dot, 1.05 * thick - 0.3, 1.05 * thick + 0.35))
        new = over(new, self.line, ink)
        self.f.put(img, new, np.maximum(self.area(), ndi.gaussian_filter((ink > 0.02).astype(np.float32), Q * 0.3)))

    def smile(self, img, width, depth):
        """An open smile: teeth above, tongue below, dark corners, lips around it."""
        f, w = self.f, width / 2
        s = np.clip(f.U / w, -1, 1)
        base = -0.075 * width + self.up * 0.15
        dip = 0.095 * width
        top = base + dip * (1 - np.abs(s) ** 2.2)
        bottom = base + (dip + depth) * (1 - np.abs(s) ** 2.3) ** 0.62
        inside = np.minimum(smooth(f.V, top - 0.35, top + 0.35), 1 - smooth(f.V, bottom - 0.35, bottom + 0.35)) * (np.abs(f.U) < w)
        new = self.S.copy()
        lip, power = self.tint()
        if power:
            rise = top - 0.095 * width * (1 - np.abs(np.clip(s / 0.9, -1, 1)) ** 1.8) * (1 - 0.25 * np.exp(-((s / 0.15) ** 2)))
            upper = np.minimum(smooth(f.V, rise - 0.5, rise + 0.5), 1 - smooth(f.V, top, top + 1)) * (np.abs(s) < 0.88)
            reach = bottom + 0.15 * width * (1 - np.abs(np.clip(s / 0.78, -1, 1)) ** 2.2)
            lower = np.minimum(smooth(f.V, bottom - 1, bottom), 1 - smooth(f.V, reach - 0.5, reach + 0.5)) * (np.abs(s) < 0.8)
            new = over(new, lip, ndi.gaussian_filter(np.maximum(upper, lower), Q * 0.3) * power)
            glow = np.hypot((f.U - 0.10 * width) / (0.07 * width), (f.V - (bottom + 0.075 * width)) / 0.9)
            new = over(new, WHITE, (1 - smooth(glow, 0.5, 1)) * 0.75)
        else:
            shade = np.hypot(f.U / (0.12 * width), (f.V - bottom - 0.10 * width) / 1.1)
            new = over(new, self.skin * np.array([0.80, 0.62, 0.62]), (1 - smooth(shade, 0.6, 1.05)) * 0.9)
        k = luma(self.skin) / 225
        new = over(new, np.array([112, 34, 40]) * (0.55 + 0.45 * k), inside)
        tongue = np.hypot(f.U / (0.33 * width), (f.V - base - dip - depth * 1.0) / (depth * 0.5))
        new = over(new, np.array([236, 120, 112]) * (0.35 + 0.65 * k), (1 - smooth(tongue, 0.95, 1.03)) * inside)
        teeth = top + 0.115 * width * (1 - np.abs(s) ** 3)
        new = over(new, WHITE, (1 - smooth(f.V, teeth - 0.35, teeth + 0.35)) * inside * (np.abs(s) < 0.86))
        slope = np.gradient(bottom[0], f.u)
        rim = np.abs(f.V - bottom) / np.sqrt(1 + np.minimum(slope**2, 9))
        ink = np.maximum(1 - smooth(rim, 0.55, 1.15), 1 - smooth(np.abs(f.V - top), 0.45, 1.05)) * (np.abs(f.U) < w)
        for e in (-1, 1):
            ink = np.maximum(ink, 1 - smooth(np.hypot(f.U - e * w, f.V - base), 0.9, 1.6))
            wedge = np.hypot((f.U - e * w * 0.93) / (0.05 * width), (f.V - base - 0.03 * width) / (0.045 * width))
            ink = np.maximum(ink, (1 - smooth(wedge, 0.7, 1.1)) * inside)
        new = over(new, self.line, ink)
        extra = ndi.gaussian_filter((np.maximum(inside, ink) > 0.02).astype(np.float32), Q * 0.3)
        lips = np.abs(new - self.S).max(-1) > 3
        self.f.put(img, new, np.maximum(np.maximum(self.area(), extra), ndi.gaussian_filter(lips.astype(np.float32), Q * 0.3)))


class Face:
    def __init__(self, name):
        self.name, self.m = name, MARKS[name]
        self.img = np.asarray(Image.open(os.path.join(ROOT, "faces", name + ".webp")).convert("RGB")).astype(float)
        h, w = self.img.shape[:2]
        self.hair = None
        if name in HAIR:
            big = Image.new("L", (w * 4, h * 4), 0)
            ImageDraw.Draw(big).polygon([(x * 4 + 2, y * 4 + 2) for x, y in HAIR[name]], fill=255)
            self.hair = np.asarray(big.resize((w, h), Image.BOX)) / 255 > 0.45
        irises = [np.array(self.m[s][4][:2]) for s in "LR"]
        self.span = float(np.hypot(*(irises[1] - irises[0])))
        self.bare = self.strip()

    def tone(self, x, y, r=5):
        x, y = int(x), int(y)
        return np.median(self.img[y - r:y + r, x - r:x + r].reshape(-1, 3), 0)

    def strip(self):
        """Her face with no eyes and no mouth."""
        img, m = self.img, self.m
        h, w = img.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w].astype(float)
        eyes = [m[s][4] for s in "LR"]
        cx, cy = (eyes[0][0] + eyes[1][0]) / 2, (eyes[0][1] + eyes[1][1]) / 2
        mx, my = (m["m"][0][0] + m["m"][1][0]) / 2, m["m"][2]
        band = [self.tone(cx + (mx - cx) * t + k * self.span * 0.22, cy + (my - cy) * t, 4) for t in (0.25, 0.8) for k in (-1, 1)]
        tones = [np.median(band, 0)]
        if self.name in SHADE:
            tones.append(self.tone(*SHADE[self.name]))
        near = np.min([np.linalg.norm(img - t, axis=-1) for t in tones], 0) < 58
        lum = luma(ndi.gaussian_filter(img, (0.6, 0.6, 0)))
        flat = np.hypot(ndi.sobel(lum, 0), ndi.sobel(lum, 1)) / 8 < 3.2
        skin = ndi.binary_erosion(near & flat, iterations=1)
        if self.hair is not None:
            skin &= ~ndi.binary_dilation(self.hair, iterations=2)
        self.known, self.near = skin, near
        out = img.copy()
        for s in "LR":
            a, b, top, bot, _ = m[s]
            f = Frame(a, b, 0, 0, 1, 1)
            u, v = f.local((xx, yy))
            hw = f.w / 2
            g, b_ = arch(u, (-hw, 0), f.local(top), (hw, 0)), cup(u, (-hw, 0), f.local(bot), (hw, 0))
            env = (np.abs(u) < hw + 8) & (v > g - 6) & (v < b_ + 6)
            self.fill(out, skin & ~env, env, 14)
        a, b, top, bot = m["m"]
        f = Frame(a, b, 0, 0, 1, 1)
        u, v = f.local((xx, yy))
        mid = (a[0] + b[0]) / 2
        t, d = f.local((mid, top))[1] - 5, f.local((mid, bot))[1] + 5
        s = np.abs(u) / (f.w / 2 + 6)
        env = (s < 1) & (v > t * (1 - s**4) - 4) & (v < d * (1 - s**4) + 4)
        if self.name in SPLIT:
            line = np.array(SPLIT[self.name])
            edge = xx - np.interp(yy, line[:, 1], line[:, 0])
            left, right = out.copy(), out.copy()
            self.fill(left, skin & ~env & (edge < -2) & (np.linalg.norm(img - tones[1], axis=-1) < 40), env, 14)
            self.fill(right, skin & ~env & (edge > 2) & (np.linalg.norm(img - tones[0], axis=-1) < 40), env, 14)
            k = np.clip(edge + 0.5, 0, 1)[..., None]
            out[env] = (left * (1 - k) + right * k)[env]
        else:
            self.fill(out, skin & ~env, env, 14)
        return out

    def fill(self, out, known, env, pad):
        ys, xs = np.nonzero(env)
        h, w = env.shape
        y0, y1, x0, x1 = max(0, ys.min() - pad), min(h, ys.max() + pad), max(0, xs.min() - pad), min(w, xs.max() + pad)
        box = (slice(y0, y1), slice(x0, x1))
        res = membrane(self.img[box], known[box])
        out[box][env[box]] = res[env[box]]

    def brows(self, img, inner, outer, eyes=0.0):
        """Moves the brows (and whatever is painted over them) up or down, softly. `eyes` opens the upper lids."""
        h, w = img.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w].astype(float)
        k = self.span / 85
        x = np.arange(w, dtype=float)
        L, R = self.m["bl"], self.m["br"]
        # One curve from the outer end of one brow to the outer end of the other, so the hair between them moves as one.
        left, right = arch(x, L[0], L[2], L[1]), arch(x, R[0], R[2], R[1])
        line = np.interp(x, [L[1][0], R[0][0]], [L[1][1], R[0][1]])
        line = np.where(x < L[1][0], left, np.where(x > R[0][0], right, line))
        amp = np.interp(x, [L[0][0] - 13 * k, L[0][0], L[1][0] - 3, R[0][0] + 3, R[1][0], R[1][0] + 13 * k], [0, outer, inner, inner, outer, 0]) * k
        # The fold of the lid stays where it is: only the skin between it and the brow stretches, and never too much.
        room = []
        for side in "LR":
            a, b, top, _, _ = self.m[side]
            tilt = (b[1] - a[1]) / (b[0] - a[0])
            room.append(top[1] + (x - top[0]) * tilt - 5.5 - line - 1.5)
        mid = (L[1][0] + R[0][0]) / 2
        room = np.maximum(ndi.gaussian_filter1d(np.where(x < mid, room[0], room[1]), 6), 5)
        amp = ndi.gaussian_filter1d(np.maximum(amp, -0.8 * room), 2)
        rel = yy - line[None]
        dy = np.where(rel < 0, amp * (1 - smooth(-rel, 4 * k, 24 * k)), amp * (1 - np.clip((rel - 1.5) / room, 0, 1)))
        if eyes:
            for side in "LR":
                a, b, top, bot, iris = self.m[side]
                lid = arch(xx, a, top, b)
                e = eyes * (bot[1] - top[1]) * np.clip(1 - np.abs(xx - iris[0]) / (abs(b[0] - a[0]) * 0.62), 0, 1) ** 0.5
                low = -e * (1 - smooth(yy, np.minimum(lid - 1, iris[1] - 3), iris[1] + 1)) * smooth(yy, line[None] + 2, np.maximum(lid - 1, line[None] + 6))
                dy = np.minimum(dy, low)
        dy = ndi.gaussian_filter(dy, 1.2)
        return np.stack([ndi.map_coordinates(img[..., c], [yy - dy, xx], order=3, mode="nearest") for c in range(3)], -1)

    def bend_mouth(self, img, lift, wide=1.0):
        """Her own mouth with the corners moved: `lift` pixels up (or down, below zero), and a little wider or narrower."""
        h, w = img.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w].astype(float)
        a, b, top, bot = self.m["m"]
        f = Frame(a, b, 0, 0, 1, 1)
        hw, u, v = f.w / 2, *f.local((xx, yy))
        mid = (a[0] + b[0]) / 2
        t, d = f.local((mid, top))[1], f.local((mid, bot))[1]
        fade = (1 - smooth(np.abs(u), hw * 1.02, hw * 1.02 + 12)) * (1 - smooth(-v, max(3, -t), max(3, -t) + 10)) * (1 - smooth(v, max(3, d), max(3, d) + 11))
        s = np.clip(np.abs(u) / hw, 0, 1.1)
        dv = -lift * (s**2 - 0.35) * fade
        du = u * (1 - 1 / wide) * fade
        su, sv = u - du, v - dv
        X = f.c[0] + su * f.t[0] - sv * f.t[1]
        Y = f.c[1] + su * f.t[1] + sv * f.t[0]
        return np.stack([ndi.map_coordinates(img[..., c], [Y, X], order=3, mode="nearest") for c in range(3)], -1)

    def blush(self, img, power, strokes=True):
        """Warm cheeks with a few strokes, like the ones already painted on some of them."""
        h, w = img.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w].astype(float)
        k = self.span / 85
        lum = luma(np.median(self.bare[self.known], 0)[None])[0] / 225
        clean = ndi.gaussian_filter((ndi.binary_closing(self.near, iterations=3) & (luma(self.img) > 0.55 * lum * 225)).astype(float), 0.8)
        for side, out in (("L", -1), ("R", 1)):
            a, b, top, bot, iris = self.m[side]
            cx, cy = iris[0] + out * 7 * k, bot[1] + 12 * k
            g = np.exp(-(((xx - cx) / (15 * k)) ** 2) - ((yy - cy) / (8.5 * k)) ** 2)
            img = over(img, over(img, np.array([255, 112, 112]) * (0.45 + 0.55 * lum), np.full(g.shape, 0.55)), g * power * clean)
            for j in range(4 if strokes else 0):
                x = xx - (cx + (j - 1.5) * 5.2 * k)
                y = yy - cy
                d = np.abs(x + y * 0.55) / 1.14
                stroke = (1 - smooth(d, 0.25, 0.95)) * (1 - smooth(np.abs(y), 2.4 * k, 4.2 * k))
                img = over(img, np.array([240, 88, 92]) * (0.42 + 0.58 * lum), stroke * 0.62 * power * clean)
        return img


def make(face, what):
    img = face.img.copy()
    e = face.span
    own = MOUTH.get(face.name, {}).get(what)
    if what == "happy":
        for s in "LR":
            eye = Eye(face, s)
            eye.happy(img)
            eye.knot(img)
        img = face.brows(img, -2.2, -2.2)
        lift, wide = own or (2.0, 1.04)
        img = face.bend_mouth(img, lift, wide)
    if what == "excited":
        for s in "LR":
            Eye(face, s).excited(img)
        if own == "own":
            img = face.bend_mouth(img, 1.5, 1.07)
        else:
            width = float(np.clip(0.92 * Mouth(face).f.w, 0.60 * e, 0.76 * e))
            width, depth = own or (width, 0.36 * width)
            Mouth(face).smile(img, width, depth)
        img = face.brows(img, -4.6, -4.2, eyes=0.10)
        if face.name not in ROUGE:
            img = face.blush(img, 0.8, face.name in BARE_CHEEKS)
    if what == "tired":
        for s in "LR":
            eye = Eye(face, s)
            eye.tired(img)
            eye.knot(img)
        Mouth(face).small(img, 0.36 * e, own or 0.9)
        img = face.brows(img, -1.2, 2.2)
    if what == "sad":
        for s in "LR":
            Eye(face, s).sad(img)
        Mouth(face).small(img, 0.40 * e, own or 3.4)
        img = face.brows(img, -9.0, 3.2)
    return np.clip(img, 0, 255)


def overlay(face, img):
    """Only what changed, with soft edges."""
    diff = np.abs(img - face.img).max(-1)
    a = ndi.binary_dilation(ndi.binary_opening(diff > 3.5, iterations=1) | (diff > 14), iterations=2)
    a = np.clip(ndi.gaussian_filter(a.astype(float), 0.9) * 1.25, 0, 1)
    return np.dstack([img, a * 255]).round().astype(np.uint8)


# Mouths that need their own numbers. happy: corners up (pixels), width. excited: "own" keeps the painted open mouth, or (width, depth).
MOUTH = {
    "f03": {"excited": "own"}, "f12": {"excited": "own"}, "f13": {"excited": "own"}, "f17": {"excited": "own"}, "f33": {"excited": "own"},
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="")
    ap.add_argument("--debug", default="")
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()
    names = args.only.split(",") if args.only else sorted(MARKS)
    for name in names:
        face = Face(name)
        for what in EXPRESSIONS:
            img = make(face, what)
            o = overlay(face, img)
            if args.debug:
                a = o[..., 3:] / 255
                Image.fromarray((face.img * (1 - a) + o[..., :3] * a).round().astype(np.uint8)).save(os.path.join(args.debug, f"{name}-{what}.png"))
            if args.write:
                os.makedirs(os.path.join(ROOT, "expressions"), exist_ok=True)
                rgb = o.copy()
                rgb[o[..., 3] == 0] = 0
                Image.fromarray(rgb, "RGBA").save(os.path.join(ROOT, "expressions", f"{name}-{what}.webp"), quality=88, alpha_quality=90, method=6)
        if args.debug:
            Image.fromarray(np.clip(face.bare, 0, 255).astype(np.uint8)).save(os.path.join(args.debug, f"{name}-bare.png"))


if __name__ == "__main__":
    main()
