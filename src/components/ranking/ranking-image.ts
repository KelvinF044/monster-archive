import { createPoster, GAP, MARGIN, WIDTH, type ImageFormat, type PosterItem } from "@/components/fan-image/poster";
import type { RankingKind } from "@/lib/ranking/items";

type Drawing = { kind: RankingKind; format: ImageFormat; title: string; madeByFan: string; items: PosterItem[] };

/** Draws the ranking: the first place big, the others in lines. */
export async function drawRanking({ kind, format, title, madeByFan, items }: Drawing): Promise<Blob> {
  const { draw, box, write, place, frame, shade, finish, start, end } = await createPoster({ format, title, madeByFan, items, address: "/ranking" });
  const height = end - start;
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

  return finish();
}
