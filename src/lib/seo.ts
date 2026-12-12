import type { Metadata } from "next";

import type { Locale } from "@/lib/i18n/config";

export const SITE_URL = "https://www.themonsterarchive.com";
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
  /** Language of the title and description. Shared links carry ?lang=pt so previews come out in Portuguese. */
  locale?: Locale;
};

/** Adds ?lang=pt to one of our own preview image routes when the page is in Portuguese. */
export const localizedImage = (path: string, locale: Locale | undefined) => (locale === "pt-BR" ? `${path}?lang=pt` : path);

/** Site-wide share card (1200x630), used when a page has no image of its own. */
export const DEFAULT_SOCIAL_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "MONSTER ARCHIVE — BABYMONSTER fan archive" };

/** Title, description, canonical URL and social cards for one page. */
export function pageMetadata({ title, description, path, image, imageAlt, type = "website", robots, locale = "en" }: PageMeta): Metadata {
  const url = `${SITE_URL}${path}`;
  // A page's openGraph replaces the layout's, so fall back to the site card instead of sharing no image.
  // Our own preview routes (/.../og) draw 1200x630 cards.
  const images = image ? [{ url: image, alt: imageAlt ?? title, ...(image.startsWith("/") ? { width: 1200, height: 630 } : {}) }] : [DEFAULT_SOCIAL_IMAGE];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type, url, siteName: SITE_NAME, title: `${title} | ${SITE_NAME}`, description, images,
      locale: locale === "pt-BR" ? "pt_BR" : "en_US", alternateLocale: [locale === "pt-BR" ? "en_US" : "pt_BR"],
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
