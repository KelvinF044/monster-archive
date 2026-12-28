import type { RankingItem, RankingKind } from "@/lib/ranking/items";

/** Post is 4:5 (X and Instagram feed) and story is 9:16. */
export type RankingFormat = "post" | "story";
type Item = RankingItem & { picture: string | null };
type Drawing = { kind: RankingKind; format: RankingFormat; title: string; madeByFan: string; items: Item[] };

const WIDTH = 1080, MARGIN = 60, GAP = 14;
const PINK = "#ff2e88", VIOLET = "#a78bfa";

const loadPicture = (src: string | null) => new Promise<HTMLImageElement | null>((resolve) => {
  if (!src) return resolve(null);
  const image = new Image();
  // Without this the browser refuses to save a canvas with a picture of another address.
  image.crossOrigin = "anonymous";
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = src;
});

/** Draws the ranking in the browser: no server work, and the fan's choices never leave the device. */
export async function drawRanking({ kind, format, title, madeByFan, items }: Drawing): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = format === "post" ? 1350 : 1920;
  const draw = canvas.getContext("2d");
  if (!draw) throw new Error("No canvas");

  // The body has the fonts of the language on the screen.
  const styles = getComputedStyle(document.body);
  const family = [styles.getPropertyValue("--font-anton"), styles.getPropertyValue("--font-korean"), "Impact", "sans-serif"].filter((name) => name.trim()).join(", ");
  const words = title + madeByFan + items.map((item) => item.name).join("");
  const [pictures] = await Promise.all([
    Promise.all(items.map((item) => loadPicture(item.picture))),
    document.fonts.load(`80px ${family}`, words).catch(() => []),
  ]);

  const box = (x: number, y: number, width: number, height: number, radius: number) => { draw.beginPath(); draw.roundRect(x, y, width, height, radius); };
  const glow = (x: number, y: number, radius: number, color: string) => {
    const light = draw.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, `${color.slice(0, 7)}00`);
    draw.fillStyle = light;
    draw.fillRect(0, 0, WIDTH, canvas.height);
  };
  /** Writes in one line, in the biggest size up to `size` that fits. */
  const write = (text: string, x: number, middle: number, size: number, width: number, color: string | CanvasGradient, align: CanvasTextAlign = "left") => {
    // The poster font only exists in Latin letters, so Korean and Japanese need a heavier weight to match it.
    const weight = /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]/.test(text) ? 800 : 400;
    draw.font = `${weight} ${size}px ${family}`;
    draw.font = `${weight} ${Math.floor(size * Math.min(1, width / draw.measureText(text).width))}px ${family}`;
    draw.fillStyle = color;
    draw.textAlign = align;
    const shape = draw.measureText(text);
    draw.textBaseline = "alphabetic";
    draw.fillText(text, x, middle + (shape.actualBoundingBoxAscent - shape.actualBoundingBoxDescent) / 2);
    return shape.width;
  };
  /** Picture cut to the box. Members keep the top, where the face is. */
  const place = (index: number, x: number, y: number, width: number, height: number, radius: number) => {
    const { accent, videoId, focus } = items[index];
    const picture = pictures[index];
    draw.save();
    box(x, y, width, height, radius);
    draw.clip();
    const color = draw.createLinearGradient(x + width, y, x, y + height);
    color.addColorStop(0, accent);
    color.addColorStop(1, "#1d1230");
    draw.fillStyle = color;
    draw.fillRect(x, y, width, height);
    if (picture) {
      // The frames of YouTube come with black bars above and below.
      const top = videoId ? picture.naturalHeight * 0.125 : 0;
      const full = videoId ? picture.naturalHeight * 0.75 : picture.naturalHeight;
      const scale = Math.max(width / picture.naturalWidth, height / full);
      const w = width / scale, h = height / scale;
      draw.drawImage(picture, (picture.naturalWidth - w) * focus, top + (videoId ? (full - h) / 2 : 0), w, h, x, y, width, height);
    }
    draw.restore();
  };
  const frame = (index: number, x: number, y: number, width: number, height: number, radius: number, line: number) => {
    box(x, y, width, height, radius);
    draw.strokeStyle = items[index].accent;
    draw.lineWidth = line;
    draw.stroke();
  };
  const shade = (x: number, y: number, width: number, height: number, radius: number) => {
    const dark = draw.createLinearGradient(0, y + height * 0.45, 0, y + height);
    dark.addColorStop(0, "#07060b00");
    dark.addColorStop(1, "#07060bee");
    draw.fillStyle = dark;
    box(x, y, width, height, radius);
    draw.fill();
  };

  draw.fillStyle = "#07060b";
  draw.fillRect(0, 0, WIDTH, canvas.height);
  glow(WIDTH, 0, 900, `${items[0].accent}77`);
  glow(0, canvas.height, 800, `${PINK}44`);

  // Phones cover the top and the bottom of a story with their own buttons.
  const top = format === "post" ? 0 : 190, bottom = canvas.height - (format === "post" ? 0 : 210);
  write("BABYMONSTER", MARGIN, top + 78, 40, 500, items[0].accent);
  const ink = draw.createLinearGradient(MARGIN, 0, 800, 0);
  ink.addColorStop(0, "#ffffff");
  ink.addColorStop(1, VIOLET);
  write(title.toUpperCase(), MARGIN, top + 176, 120, WIDTH - 2 * MARGIN, ink);
  write("themonsterarchive.com/ranking", MARGIN, bottom - 58, 34, 640, "#ffffff");
  write(madeByFan, WIDTH - MARGIN, bottom - 58, 28, 300, "#a1a1aa", "right");

  const start = top + 270, end = bottom - 116, height = end - start;
  if (kind === "members") {
    const width = 490;
    place(0, MARGIN, start, width, height, 36);
    shade(MARGIN, start, width, height, 36);
    frame(0, MARGIN, start, width, height, 36, 6);
    write("1", MARGIN + 34, end - 210, 150, 200, items[0].accent);
    write(items[0].name, MARGIN + 34, end - 76, 110, width - 68, "#ffffff");
    const x = MARGIN + width + 24, rowWidth = WIDTH - MARGIN - x, rows = items.length - 1;
    const row = (height - GAP * (rows - 1)) / rows;
    for (let index = 1; index <= rows; index += 1) {
      const y = start + (index - 1) * (row + GAP), side = Math.min(row, 150);
      draw.fillStyle = "#ffffff12";
      box(x, y, rowWidth, row, 28);
      draw.fill();
      place(index, x, y, side, row, 28);
      write(String(index + 1), x + side + 26, y + row / 2, 58, 60, items[index].accent);
      write(items[index].name, x + side + 82, y + row / 2, 54, rowWidth - side - 104, "#ffffff");
    }
  } else {
    const width = WIDTH - 2 * MARGIN, first = height * 0.42, rows = items.length - 1;
    place(0, MARGIN, start, width, first, 36);
    shade(MARGIN, start, width, first, 36);
    frame(0, MARGIN, start, width, first, 36, 6);
    const number = write("1", MARGIN + 38, start + first - 82, 130, 200, items[0].accent);
    write(items[0].name, MARGIN + 72 + number, start + first - 82, 88, width - 120 - number, "#ffffff");
    const row = (height - first - GAP * rows) / rows;
    for (let index = 1; index <= rows; index += 1) {
      const y = start + first + GAP + (index - 1) * (row + GAP), side = Math.round(row * 1.7);
      draw.fillStyle = "#ffffff12";
      box(MARGIN, y, width, row, 28);
      draw.fill();
      place(index, MARGIN, y, side, row, 28);
      write(String(index + 1), MARGIN + side + 32, y + row / 2, 64, 70, items[index].accent);
      write(items[index].name, MARGIN + side + 100, y + row / 2, 56, width - side - 130, "#ffffff");
    }
  }

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Empty image"))), "image/png"));
}
