import { createPoster, GAP, MARGIN, WIDTH, type ImageFormat, type PosterItem } from "@/components/fan-image/poster";

type Drawing = {
  format: ImageFormat; title: string; madeByFan: string;
  /** The closest member, the runner-up and the most different one. */
  items: [PosterItem, PosterItem, PosterItem];
  /** "87%", and the small line above each of the two others. */
  match: string; labels: [string, string];
};

/** Draws the result: the closest member big, the runner-up and the opposite below. */
export async function drawResult({ format, title, madeByFan, items, match, labels }: Drawing): Promise<Blob> {
  const { draw, box, write, place, frame, shade, finish, start, end } = await createPoster({ format, title, madeByFan, items, address: "/which-member", words: labels.join("") });
  const width = WIDTH - 2 * MARGIN, small = format === "post" ? 230 : 300, big = end - start - small - GAP;
  place(0, MARGIN, start, width, big, 36);
  shade(MARGIN, start, width, big, 36);
  frame(0, MARGIN, start, width, big, 36, 6);
  const bottom = start + big - 92;
  write(items[0].name, MARGIN + 40, bottom, 170, width - 330, "#ffffff");
  write(match, WIDTH - MARGIN - 40, bottom, 110, 230, items[0].accent, "right");

  const half = (width - GAP) / 2, side = small * 0.72, top = end - small;
  labels.forEach((label, index) => {
    const x = MARGIN + index * (half + GAP), item = items[index + 1];
    draw.fillStyle = "#ffffff12";
    box(x, top, half, small, 28);
    draw.fill();
    place(index + 1, x, top, side, small, 28);
    write(label, x + side + 24, top + small / 2 - 34, 30, half - side - 44, "#d4d4d8");
    write(item.name, x + side + 24, top + small / 2 + 24, 62, half - side - 44, item.accent);
  });
  return finish();
}
