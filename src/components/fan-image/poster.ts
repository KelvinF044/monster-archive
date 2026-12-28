import type { RankingItem } from "@/lib/ranking/items";

/** Post is 4:5 (X and Instagram feed) and story is 9:16. */
export type ImageFormat = "post" | "story";
export type PosterItem = RankingItem & { picture: string | null };

export const WIDTH = 1080, MARGIN = 60, GAP = 14;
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

/**
 * Starts an image to share: background, title and the address of the site. The rest goes between `start` and `end`.
 * It is drawn in the browser: no server work, and the fan's answers never leave the device.
 */
export async function createPoster({ format, title, madeByFan, items, address, words = "" }: {
  format: ImageFormat; title: string; madeByFan: string; items: PosterItem[]; address: string;
  /** Other texts of the image, so their letters are loaded too. */
  words?: string;
}) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = format === "post" ? 1350 : 1920;
  const draw = canvas.getContext("2d");
  if (!draw) throw new Error("No canvas");

  // The body has the fonts of the language on the screen.
  const styles = getComputedStyle(document.body);
  const family = [styles.getPropertyValue("--font-anton"), styles.getPropertyValue("--font-korean"), "Impact", "sans-serif"].filter((name) => name.trim()).join(", ");
  const letters = title + madeByFan + words + items.map((item) => item.name).join("");
  const [pictures] = await Promise.all([
    Promise.all(items.map((item) => loadPicture(item.picture))),
    document.fonts.load(`80px ${family}`, letters).catch(() => []),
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
    const { accent, videoId, focus, face, used = 1 } = items[index];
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
      const full = videoId ? picture.naturalHeight * 0.75 : picture.naturalHeight * used;
      const scale = Math.max(width / picture.naturalWidth, height / full);
      const w = width / scale, h = height / scale;
      const left = face === undefined ? (picture.naturalWidth - w) * focus : Math.min(Math.max(face * picture.naturalWidth - w / 2, 0), picture.naturalWidth - w);
      draw.drawImage(picture, left, top + (videoId ? (full - h) / 2 : 0), w, h, x, y, width, height);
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
  write(`themonsterarchive.com${address}`, MARGIN, bottom - 58, 34, 640, "#ffffff");
  write(madeByFan, WIDTH - MARGIN, bottom - 58, 28, 300, "#a1a1aa", "right");

  const finish = () => new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Empty image"))), "image/png"));
  return { draw, box, write, place, frame, shade, finish, start: top + 270, end: bottom - 116 };
}
