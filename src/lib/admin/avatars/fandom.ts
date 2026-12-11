/**
 * Reads the "Promotional" gallery of each member page on the K-pop Fandom wiki through the
 * MediaWiki API and turns it into era photo suggestions. Used from the admin page in the browser. The photos are official promotional
 * images by YG Entertainment; the wiki is only where we find them. Nothing is shown to fans
 * until an admin chooses a suggestion.
 */
const API = "https://kpop.fandom.com/api.php";

export const fandomGalleries: Record<string, string> = {
  ruka: "Ruka_(BABYMONSTER)/Gallery",
  pharita: "Pharita/Gallery",
  asa: "Asa/Gallery",
  ahyeon: "Ahyeon_(BABYMONSTER)/Gallery",
  rami: "Rami/Gallery",
  rora: "Rora_(BABYMONSTER)/Gallery",
  chiquita: "Chiquita/Gallery",
};

// Gallery labels that are not the era name in our catalog.
const eraAliases: Record<string, string> = {
  babymons7er: "sheesh",
  // Profile photos labelled just "BABYMONSTER" are the pre-debut era.
  babymonster: "pre-debut",
};

export type FandomPhoto = { file: string; label: string; caption: string; position: number };

export function eraSlugFromLabel(label: string) {
  const slug = label.toLowerCase()
    .replace(/\(babymonster\)/g, "")
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return eraAliases[slug] ?? slug;
}

/** Parses `<gallery>` lines such as `File.png|"[[Drip (BABYMONSTER)|Drip]]" (2)`. */
export function parseGallery(wikitext: string): FandomPhoto[] {
  const photos: FandomPhoto[] = [];
  for (const line of wikitext.split("\n")) {
    const separator = line.indexOf("|");
    if (separator < 1 || /^[<={]/.test(line)) continue;
    const file = line.slice(0, separator).trim();
    if (!/\.(png|jpe?g|webp)$/i.test(file)) continue;
    const rawCaption = line.slice(separator + 1);
    const link = rawCaption.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
    const label = (link ? link[2] ?? link[1] : rawCaption.replace(/<.*$/, "")).trim();
    const caption = rawCaption
      .replace(/\{\{small\|(.*?)\}\}/g, "$1")
      .replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, "$1")
      .replace(/<br\s*\/?>/g, " ")
      .replace(/['"]{1,3}/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 300);
    photos.push({ file, label, caption, position: photos.length });
  }
  return photos;
}

// Runs in the admin's browser: the wiki API and its image CDN allow cross-origin reads, while
// the image CDN blocks requests from cloud servers such as Vercel functions.
async function api(params: Record<string, string>) {
  const url = `${API}?${new URLSearchParams({ ...params, format: "json", formatversion: "2", origin: "*" })}`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Fandom API ${response.status}`);
  return response.json();
}

export async function readPromotionalGallery(page: string) {
  const sections = await api({ action: "parse", page, prop: "sections" });
  const section = (sections?.parse?.sections ?? [])
    .find((entry: { line?: string }) => /^promotional$/i.test(entry.line ?? ""));
  if (!section) return [];
  const text = await api({ action: "parse", page, prop: "wikitext", section: String(section.index) });
  return parseGallery(String(text?.parse?.wikitext ?? ""));
}

/** Resolves file names to a resized image (max 640px wide) and the file's page on the wiki. */
export async function resolveFiles(files: string[]) {
  const found = new Map<string, { image: string; page: string }>();
  for (let start = 0; start < files.length; start += 40) {
    const batch = files.slice(start, start + 40);
    const data = await api({
      action: "query", prop: "imageinfo", iiprop: "url", iiurlwidth: "640",
      titles: batch.map((file) => `File:${file}`).join("|"),
    });
    const normalized = new Map<string, string>((data?.query?.normalized ?? [])
      .map((entry: { from: string; to: string }) => [entry.to, entry.from]));
    for (const page of data?.query?.pages ?? []) {
      const info = page?.imageinfo?.[0];
      const image = info?.thumburl ?? info?.url;
      if (!image || !info?.descriptionurl) continue;
      const title = normalized.get(page.title) ?? page.title;
      found.set(String(title).replace(/^File:/, "").replace(/_/g, " "), { image, page: info.descriptionurl });
    }
  }
  return found;
}

export async function readFandomImage(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Fandom image ${response.status}`);
  const blob = await response.blob();
  if (blob.size > 5 * 1024 * 1024) throw new Error("Image too large");
  return new Uint8Array(await blob.arrayBuffer());
}
