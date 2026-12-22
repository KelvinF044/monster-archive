/**
 * YouTube keeps every cover in several widths. Offering all of them lets each
 * phone download only the size it shows (about 20 KB on a card instead of
 * 130 KB for the largest one).
 */
const WIDTHS = [["mqdefault", 320], ["hqdefault", 480], ["sddefault", 640], ["maxresdefault", 1280]] as const;

export type ThumbnailSource = { src: string; srcSet?: string };

/** Pictures to try in order: the custom one, the WebP set, then the JPEG that every video has. */
export function thumbnailSources(videoId: string, customUrl?: string | null): ThumbnailSource[] {
  const sources: ThumbnailSource[] = [];
  if (customUrl && !customUrl.startsWith("https://i.ytimg.com/")) sources.push({ src: customUrl });
  if (videoId) {
    const webp = (name: string) => `https://i.ytimg.com/vi_webp/${videoId}/${name}.webp`;
    sources.push(
      { src: webp("hqdefault"), srcSet: WIDTHS.map(([name, width]) => `${webp(name)} ${width}w`).join(", ") },
      { src: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` },
    );
  }
  return sources;
}

/**
 * For a size it does not have, YouTube answers with a tiny gray picture
 * instead of an error. With `srcset`, its width comes out far below the box.
 */
export const isMissingThumbnail = (naturalWidth: number, boxWidth: number) =>
  naturalWidth > 0 && boxWidth > 0 && naturalWidth < boxWidth / 3;
