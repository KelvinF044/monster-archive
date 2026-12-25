import type { Concept } from "../../debut";
import { drawScene } from "../../memories/draw";
import { HAND_FAMILY } from "../../memories/hand";
import { CONCEPT_INK, officialScene } from "../../memories/scenes";

/**
 * The official photo of the Fase (1080 x 1350): the portrait of the album, bigger and with nobody's camera in front, on the
 * paper of the photographer, with the name of the group and the signature of each one of the seven. The last screen hangs
 * this very picture on the wall, and it is the one that is saved.
 */
export type OfficialInput = { concept: Concept; group: string; caption: string; date: string; footer: string; cast: { name: string; face: number }[] };
export const CARD_W = 1080, CARD_H = 1350;
const W = CARD_W, H = CARD_H, INK = "#160c28", BODY = "system-ui, sans-serif", PAD = 42, TOP = 42, PHOTO = W - PAD * 2, TALL = 950;
type Ctx = CanvasRenderingContext2D;

/** The biggest size, up to `size`, at which the text fits. Leaves the font set. */
function sized(x: Ctx, text: string, max: number, size: number, weight: string, family: string, least = 14) {
  let n = size;
  for (; n > least; n -= 1) { x.font = `${weight} ${n}px ${family}`; if (x.measureText(text).width <= max) break; }
  x.font = `${weight} ${n}px ${family}`;
  return n;
}

export async function renderOfficial(input: OfficialInput): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const x = canvas.getContext("2d");
  if (!x) throw new Error("canvas unavailable");
  const display = `${getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "Impact"}, Impact, sans-serif`, [dark, mid, light, hot, pale] = CONCEPT_INK[input.concept];
  await document.fonts?.ready;
  await Promise.all([document.fonts?.load(`400 100px ${display}`), document.fonts?.load(`700 60px ${HAND_FAMILY}`, input.cast.map((p) => p.name).join(""))]).catch(() => null);

  // Thick paper with the colours of the concept on the two thin lines around the photo.
  x.fillStyle = "#fffaf0"; x.fillRect(0, 0, W, H);
  const paper = x.createLinearGradient(0, H * 0.7, 0, H);
  paper.addColorStop(0, "rgba(255,255,255,0)"); paper.addColorStop(1, `${pale}`);
  x.fillStyle = paper; x.fillRect(0, H * 0.7, W, H * 0.3);

  const scene = officialScene(input.concept, input.cast.map((p) => ({ kind: "trainee" as const, face: p.face })), TALL, 0.92), tall = (PHOTO * TALL) / 1000, photo = document.createElement("canvas");
  photo.width = PHOTO; photo.height = Math.round(tall);
  await drawScene(photo.getContext("2d")!, scene, PHOTO);
  x.drawImage(photo, PAD, TOP);
  // The clothes go into the colour of the concept, so the name reads on any of them.
  const under = x.createLinearGradient(0, TOP + tall * 0.72, 0, TOP + tall);
  under.addColorStop(0, `${dark}00`); under.addColorStop(1, `${dark}e0`);
  x.fillStyle = under; x.fillRect(PAD, TOP + tall * 0.72, PHOTO, tall * 0.28);
  x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(PAD, TOP, PHOTO, tall);
  x.strokeStyle = "rgba(255,255,255,0.75)"; x.lineWidth = 3; x.strokeRect(PAD + 20, TOP + 20, PHOTO - 40, tall - 40);

  // The name of the group, half on the photo and half on the paper.
  x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineJoin = "round";
  const name = input.group.toUpperCase(), big = sized(x, name, W - 170, 178, "400", display, 40), base = TOP + tall + big * 0.42;
  x.strokeStyle = INK; x.lineWidth = Math.max(12, big * 0.17); x.strokeText(name, W / 2, base + 6, W - 130);
  x.fillStyle = mid; x.fillText(name, W / 2, base + 8, W - 130);
  const skin = x.createLinearGradient(0, base - big * 0.8, 0, base);
  skin.addColorStop(0, "#ffffff"); skin.addColorStop(0.55, "#ffffff"); skin.addColorStop(1, pale === "#ffffff" ? light : pale);
  x.fillStyle = skin; x.fillText(name, W / 2, base, W - 130);

  // Seven signatures, each one with the hand a little different.
  const cell = (W - 120) / 4, first = base + 74;
  input.cast.slice(0, 7).forEach((p, i) => {
    const row = i < 4 ? 0 : 1, col = row ? i - 4 : i, cx = 60 + cell * (col + (row ? 1 : 0.5)), cy = first + row * 56;
    x.save(); x.translate(cx, cy); x.rotate([-0.05, 0.03, -0.02, 0.05, 0.04, -0.04, 0.02][i]);
    const n = sized(x, p.name, cell - 26, 52, "700", HAND_FAMILY, 20), w = x.measureText(p.name).width;
    x.fillStyle = i % 2 ? INK : dark; x.fillText(p.name, 0, 0, cell - 16);
    x.strokeStyle = hot; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(-w * 0.42, n * 0.24); x.quadraticCurveTo(0, n * 0.36, w * 0.46, n * 0.12); x.stroke();
    x.restore();
  });

  const line = `${input.caption} · ${input.date}`;
  x.fillStyle = "#2a1636"; sized(x, line, W - 140, 34, "800", BODY, 18); x.fillText(line, W / 2, H - 66, W - 120);
  x.fillStyle = "#6d5478"; sized(x, input.footer, W - 140, 22, "600", BODY, 13); x.fillText(input.footer, W / 2, H - 28, W - 120);
  return new Promise((resolve, reject) => { canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png failed"))), "image/png"); });
}
