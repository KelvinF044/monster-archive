import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import type { Memory } from "../memories";
import { captionOf } from "./caption";
import { drawScene } from "./draw";
import { HAND_FAMILY } from "./hand";
import { sceneOf } from "./scenes";

const W = 1080, H = 1350, INK = "#3a2148";

/** The photo on a page of the album, with its caption: a PNG drawn in the browser (no server, no account). */
export async function renderMemory(memory: Memory, game: Pick<GameState, "agencyName" | "managerName">, locale: Locale): Promise<Blob> {
  const { title, caption, date } = captionOf(memory, game, locale), scene = sceneOf(memory);
  // A canvas does not wait for a font.
  await document.fonts.load(`700 60px ${HAND_FAMILY}`, title + caption).catch(() => {});
  const c = document.createElement("canvas"), x = c.getContext("2d")!;
  c.width = W; c.height = H;
  x.fillStyle = "#f9eddb"; x.fillRect(0, 0, W, H);
  x.fillStyle = "rgba(150,90,150,0.2)";
  for (let i = 18; i < W; i += 36) for (let j = 18; j < H; j += 36) x.fillRect(i, j, 3, 3);

  const w = Math.min(900, (880 * 1000) / scene.h), h = (w * scene.h) / 1000, pad = 30, left = (W - w) / 2, top = 74;
  x.save();
  x.translate(W / 2, top + h / 2); x.rotate(-0.014); x.translate(-W / 2, -(top + h / 2));
  x.shadowColor = "rgba(50,15,70,0.45)"; x.shadowBlur = 40; x.shadowOffsetY = 14;
  x.fillStyle = "#fffdf8"; x.fillRect(left - pad, top - pad, w + pad * 2, h + pad * 2);
  x.shadowColor = "transparent";
  const photo = document.createElement("canvas");
  photo.width = Math.round(w); photo.height = Math.round(h);
  await drawScene(photo.getContext("2d")!, scene, photo.width);
  x.drawImage(photo, left, top, w, h);
  x.restore();
  for (const [tx, turn, colour] of [[left + 40, -0.5, "rgba(255,122,184,0.72)"], [left + w - 40, 0.46, "rgba(139,216,255,0.75)"]] as const) {
    x.save(); x.translate(tx, top - 14); x.rotate(turn); x.fillStyle = colour; x.fillRect(-90, -24, 180, 48);
    x.fillStyle = "rgba(255,255,255,0.35)"; for (let i = -80; i < 90; i += 30) x.fillRect(i, -24, 12, 48);
    x.restore();
  }

  const text = (t: string, y: number, size: number, max: number, lines: number, alpha = 1) => {
    // Smaller until it fits: names have many sizes.
    for (let s = size; ; s -= 2) {
      x.font = `700 ${s}px ${HAND_FAMILY}`;
      const rows: string[] = [];
      let row = "";
      for (const word of t.split(" ")) { const next = row ? `${row} ${word}` : word; if (row && x.measureText(next).width > max) { rows.push(row); row = word; } else row = next; }
      rows.push(row);
      if ((rows.length > lines || rows.some((r) => x.measureText(r).width > max)) && s > 22) continue;
      x.globalAlpha = alpha; x.fillStyle = INK; x.textAlign = "center";
      rows.forEach((r, i) => x.fillText(r, W / 2, y + i * s * 1.06));
      x.globalAlpha = 1;
      return y + rows.length * s * 1.06;
    }
  };
  const start = top + h + pad;
  const after = text(title, start + 80, 78, 940, 1);
  text(caption, after + 2, 47, 940, 3, 0.92);
  text(`${game.agencyName || "Monster Stage"} · ${date} · Monster Stage`, H - 34, 32, 960, 1, 0.65);
  return new Promise((resolve, reject) => { c.toBlob((b) => (b ? resolve(b) : reject(new Error("png failed"))), "image/png"); });
}
