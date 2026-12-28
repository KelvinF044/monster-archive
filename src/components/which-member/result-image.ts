import { createPoster, GAP, MARGIN, WIDTH, type ImageFormat, type PosterItem } from "@/components/fan-image/poster";

type Drawing = {
  format: ImageFormat; title: string; madeByFan: string;
  /** The closest member, the runner-up and the most different one. */
  items: [PosterItem, PosterItem, PosterItem];
  /** "87%", and the small line above each of the two others. */
  match: string; labels: [string, string];
};

/** Draws the result: the closest member in a tall photo, the runner-up and the opposite beside her. */
export async function drawResult({ format, title, madeByFan, items, match, labels }: Drawing): Promise<Blob> {
  const { write, place, frame, shade, finish, start, end } = await createPoster({ format, title, madeByFan, items, address: "/which-member", words: labels.join("") });
  const height = end - start, big = 646;
  place(0, MARGIN, start, big, height, 36);
  shade(MARGIN, start, big, height, 36);
  frame(0, MARGIN, start, big, height, 36, 6);
  write(match, MARGIN + 38, end - 216, 84, 300, items[0].accent);
  write(items[0].name, MARGIN + 38, end - 96, 168, big - 76, "#ffffff");

  const x = MARGIN + big + GAP, width = WIDTH - MARGIN - x, small = (height - GAP) / 2;
  labels.forEach((label, index) => {
    const y = start + index * (small + GAP), item = items[index + 1];
    place(index + 1, x, y, width, small, 28);
    shade(x, y, width, small, 28);
    write(label, x + 24, y + small - 92, 30, width - 48, "#e4e4e7");
    write(item.name, x + 24, y + small - 44, 58, width - 48, item.accent);
  });
  return finish();
}
