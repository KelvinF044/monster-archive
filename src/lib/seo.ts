import type { Metadata } from "next";

import { LANGUAGES, languageOf, type Lang, type Locale } from "@/lib/i18n/config";
import { hasLanguageAddress, languageUrls, pageUrl, SITE_URL } from "@/lib/i18n/paths";
import { getLang } from "@/lib/i18n/server";

export { SITE_URL };
export const SITE_NAME = "MONSTER ARCHIVE";

/** Plain-text description of at most `max` characters, cut at a word boundary. */
export function describe(text: string | null | undefined, max = 160) {
  const clean = (text ?? "").replace(/<[^>]+>/g, " ").replace(/[#*_>`[\]]/g, "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

export const youtubeThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

type PageMeta = {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article" | "profile" | "video.other";
  robots?: Metadata["robots"];
  /** Languages this page has. In the others it shows in English, and search engines are sent to the English address. */
  languages?: readonly Lang[];
};

const ogLocale = (lang: Lang) => languageOf(lang).tag.replace("-", "_");

/** Address of this page in the visitor's language, plus the same page in the other languages. */
export function pageAddresses(path: string, lang: Lang, languages?: readonly Lang[]) {
  const known = languages ?? LANGUAGES.map((item) => item.code);
  const url = pageUrl(path, known.includes(lang) ? lang : "en");
  return { url, alternates: { canonical: url, ...(hasLanguageAddress(path) ? { languages: languageUrls(path, known) } : {}) } };
}

/** og:locale of the page and of its other languages. */
export const socialLocales = (lang: Lang) => ({
  locale: ogLocale(lang), alternateLocale: LANGUAGES.filter((item) => item.code !== lang).map((item) => ogLocale(item.code)),
});

/** Adds ?lang=pt to one of our own preview image routes when the page is in Portuguese. */
export const localizedImage = (path: string, locale: Locale | undefined) => (locale === "pt-BR" ? `${path}?lang=pt` : path);

/** Site-wide share card (1200x630), used when a page has no image of its own. */
export const DEFAULT_SOCIAL_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "MONSTER ARCHIVE — BABYMONSTER fan archive" };

/** Title, description, addresses and social cards for one page, in the visitor's language. */
export async function pageMetadata({ title, description, path, image, imageAlt, type = "website", robots, languages }: PageMeta): Promise<Metadata> {
  const lang = await getLang();
  const { url, alternates } = pageAddresses(path, lang, languages);
  // A page's openGraph replaces the layout's, so fall back to the site card instead of sharing no image.
  // Our own preview routes (/.../og) draw 1200x630 cards.
  const images = image ? [{ url: image, alt: imageAlt ?? title, ...(image.startsWith("/") ? { width: 1200, height: 630 } : {}) }] : [DEFAULT_SOCIAL_IMAGE];
  return {
    title,
    description,
    alternates,
    openGraph: {
      type, url, siteName: SITE_NAME, title: `${title} | ${SITE_NAME}`, description, images,
      ...socialLocales(lang),
    },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE_NAME}`, description, images: [images[0].url] },
    ...(robots ? { robots } : {}),
  };
}

export const babymonster = {
  "@type": "MusicGroup",
  name: "BABYMONSTER",
  url: "https://ygfamily.com/en/artists/babymonster/profile",
};
