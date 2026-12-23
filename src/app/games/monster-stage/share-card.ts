import type { Locale } from "@/lib/i18n/config";

import { portraitSrc } from "./portrait";

/* ------------------------------------------------------------------ */
/* Showcase result card: a PNG drawn in the browser (no server, no account). */
/* Only our own fictional illustrations are used.                       */
/* ------------------------------------------------------------------ */

export type ShowcaseCardInput = {
  locale: Locale;
  agency: string;
  grade: string;
  score: number;
  song: string;
  prize: string;
  line: string;
  members: { name: string; look: Parameters<typeof portraitSrc>[0] }[];
};

const W = 1200;
const H = 630;

const TEXT = {
  "pt-BR": { kicker: "Monster Stage · Showcase", score: "Nota", footer: "Versão de teste · Fase 0", share: "Meu resultado no Monster Stage", button: "Compartilhar resultado" },
  en: { kicker: "Monster Stage · Showcase", score: "Score", footer: "Test version · Phase 0", share: "My Monster Stage result", button: "Share result" },
} as const;

export const shareText = (locale: Locale) => TEXT[locale === "pt-BR" ? "pt-BR" : "en"].share;
export const shareButton = (locale: Locale) => TEXT[locale === "pt-BR" ? "pt-BR" : "en"].button;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Word-wrapped text; returns the y of the last line. */
function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number) {
  const words = text.split(" ");
  let line = "";
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy, maxW);
      line = w;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy, maxW);
  return cy;
}

/** How many lines wrapText would use for this text. */
function countLines(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  let lines = 1;
  let line = "";
  for (const w of text.split(" ")) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines += 1;
      line = w;
    } else {
      line = test;
    }
  }
  return lines;
}

/** Draws a portrait cropped to the top of the picture, keeping its proportions. */
function drawPortrait(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.naturalWidth - sw) / 2;
  ctx.drawImage(img, sx, 0, sw, sh, x, y, w, h);
}

export async function renderShowcaseCard(input: ShowcaseCardInput): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  const t = TEXT[input.locale === "pt-BR" ? "pt-BR" : "en"];

  // Background: night gradient with pink and violet glows.
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#14071f");
  bg.addColorStop(1, "#050308");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow1 = ctx.createRadialGradient(260, 120, 20, 260, 120, 520);
  glow1.addColorStop(0, "rgba(255,46,136,0.35)");
  glow1.addColorStop(1, "rgba(255,46,136,0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);
  const glow2 = ctx.createRadialGradient(950, 520, 20, 950, 520, 560);
  glow2.addColorStop(0, "rgba(124,58,237,0.35)");
  glow2.addColorStop(1, "rgba(124,58,237,0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Portraits on the right side.
  const imgs = await Promise.all(input.members.map((m) => loadImage(portraitSrc(m.look))));
  const cardW = 200;
  const cardH = 300;
  const gap = 14;
  const startX = W - 60 - input.members.length * cardW - (input.members.length - 1) * gap;
  imgs.forEach((img, i) => {
    const x = startX + i * (cardW + gap);
    const y = 170;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 22);
    ctx.clip();
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(x, y, cardW, cardH);
    if (img) drawPortrait(ctx, img, x, y, cardW, cardH);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 22);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(input.members[i]?.name ?? "", x + cardW / 2, y + cardH + 36, cardW - 10);
  });

  // Left column: kicker, agency, grade and score.
  ctx.textAlign = "left";
  ctx.fillStyle = "#ff7ab8";
  ctx.font = "700 24px system-ui, sans-serif";
  const COL = 400;
  ctx.fillText(`${t.kicker} · ${input.song}`.toUpperCase(), 70, 110, COL);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 54px system-ui, sans-serif";
  ctx.fillText(input.agency, 70, 180, COL);

  ctx.font = "900 170px system-ui, sans-serif";
  ctx.fillStyle = "#fde68a";
  ctx.fillText(input.grade, 70, 370);

  ctx.fillStyle = "#e4e4e7";
  ctx.font = "700 30px system-ui, sans-serif";
  ctx.fillText(`${t.score}: ${input.score}`, 70, 420);

  // Han Seol's line and the rewards share the space between the score and the
  // bottom edge. Fonts shrink until both fit, so nothing runs into anything else.
  const TOP = 466;
  const BOTTOM = H - 30;
  let lineSize = 26;
  let prizeSize = 22;
  for (;;) {
    ctx.font = `500 ${lineSize}px system-ui, sans-serif`;
    const lineH = Math.round(lineSize * 1.3);
    const lineRows = countLines(ctx, input.line, COL);
    ctx.font = `500 ${prizeSize}px system-ui, sans-serif`;
    const prizeH = Math.round(prizeSize * 1.3);
    const prizeRows = countLines(ctx, input.prize, COL);
    const last = TOP + (lineRows - 1) * lineH + Math.round(prizeSize * 1.9) + (prizeRows - 1) * prizeH;
    if (last <= BOTTOM || prizeSize <= 15) {
      ctx.fillStyle = "#d4d4d8";
      ctx.font = `500 ${lineSize}px system-ui, sans-serif`;
      const afterLine = wrapText(ctx, input.line, 70, TOP, COL, lineH);
      ctx.fillStyle = "#a1a1aa";
      ctx.font = `500 ${prizeSize}px system-ui, sans-serif`;
      wrapText(ctx, input.prize, 70, afterLine + Math.round(prizeSize * 1.9), COL, prizeH);
      break;
    }
    lineSize -= 1;
    prizeSize = Math.max(15, prizeSize - 1);
  }

  // Footer sits under the portraits, on the right, away from the left column.
  ctx.fillStyle = "#71717a";
  ctx.font = "500 20px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(t.footer, W - 60, H - 30);
  ctx.textAlign = "left";

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("png failed"))), "image/png");
  });
}

/** Opens the native share sheet with the image when supported, otherwise downloads the PNG. `what`: file name and text, when it is not the showcase. */
export async function shareOrDownload(blob: Blob, locale: Locale, what?: { name: string; text: string }): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], what?.name ?? "monster-stage-showcase.png", { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: "Monster Stage", text: what?.text ?? shareText(locale) });
      return "shared";
    } catch {
      return "cancelled";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "downloaded";
}
