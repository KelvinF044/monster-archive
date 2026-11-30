import { load } from "cheerio";

export const fandomGalleries: Record<string, string> = {
  ruka: "https://kpop.fandom.com/wiki/Ruka_(BABYMONSTER)/Gallery",
  pharita: "https://kpop.fandom.com/wiki/Pharita/Gallery",
  asa: "https://kpop.fandom.com/wiki/Asa/Gallery",
  ahyeon: "https://kpop.fandom.com/wiki/Ahyeon_(BABYMONSTER)/Gallery",
  rami: "https://kpop.fandom.com/wiki/Rami/Gallery",
  rora: "https://kpop.fandom.com/wiki/Rora_(BABYMONSTER)/Gallery",
  chiquita: "https://kpop.fandom.com/wiki/Chiquita/Gallery",
};

export type AvatarEra = { id: string; slug: string; name: string };
export type GalleryPhoto = { eraId: string; imageUrl: string; sourceUrl: string };

function eraKey(label: string) {
  return label.normalize("NFKD").replace(/\p{Diacritic}/gu, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function captionEra(caption: string, erasByName: Map<string, string>) {
  const title = caption.trim().replace(/(?:\s+\(\d{1,2}\))+\s*$/, "");
  const key = eraKey(title);
  if (/\b(?:fan concert|anniversary|world tour)\b/.test(key)) return;
  if (["profile photo babymonster", "babymonster"].includes(key)) return erasByName.get("pre debut");
  if (key === "babymons7er") return erasByName.get("sheesh");
  return erasByName.get(key);
}

function fandomUrl(value: string | undefined, origin?: string) {
  if (!value) return;
  try {
    const url = new URL(value, origin);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port) return url;
  } catch {
    return;
  }
}

export function allowedFandomPhoto(imageUrl: string, sourceUrl: string) {
  const file = fandomUrl(sourceUrl);
  const image = fandomUrl(imageUrl);
  return file?.hostname === "kpop.fandom.com" && file.pathname.startsWith("/wiki/File:") &&
    image?.hostname === "static.wikia.nocookie.net" && image.pathname.startsWith("/kpop/images/");
}

export function parsePromotionalGallery(html: string, source: string, eras: AvatarEra[]) {
  const $ = load(html);
  const headline = $("#Promotional");
  const wrapper = headline.closest(".mw-heading");
  const heading = wrapper.length ? wrapper : headline.closest("h2");
  if (!heading.length) throw new Error("Promotional section missing");
  const entries = heading.nextUntil("h1,h2,h3,.mw-heading")
    .find(".wikia-gallery-item, .gallerybox").toArray();
  if (!entries.length) throw new Error("Promotional photos missing");

  const erasByName = new Map(eras.flatMap(({ id, slug, name }) => [[eraKey(slug), id], [eraKey(name), id]]));
  const photos = new Map<string, GalleryPhoto>();
  const seen = new Set<string>();
  for (const entry of entries) {
    const item = $(entry);
    const image = item.find(".thumb img, .gallery-image-wrapper img").first();
    const caption = image.attr("alt") || item.find(".lightbox-caption,.gallerytext").first().text();
    const eraId = captionEra(caption, erasByName);
    if (!eraId || seen.has(eraId)) continue;
    // A later photo should never replace the first entry, even if it is unavailable.
    seen.add(eraId);
    const file = fandomUrl(item.find("a.image, a.mw-file-description").first().attr("href"), source);
    const original = fandomUrl(image.attr("data-src") ?? image.attr("src"), source);
    if (!file || !original || !allowedFandomPhoto(original.href, file.href)) continue;
    original.pathname = original.pathname.replace(/\/scale-to-width-down\/\d+\/?$/, "/scale-to-width-down/800");
    photos.set(eraId, { eraId, imageUrl: original.href, sourceUrl: file.href });
  }
  return Array.from(photos.values());
}
