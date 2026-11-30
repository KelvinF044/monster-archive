import { load } from "cheerio/slim";

export const ygLifeAvatarArchive = "https://yg-life.com/archive?format=image&tag=babymonster&lang=en";

export type AvatarEra = { id: string; slug: string; name: string };
type AvatarMember = { id: string; slug: string; name: string };
export type GalleryPhoto = { memberId: string; eraId: string; sourceUrl: string };

type VisualPost = { title: string; date: string; sourceUrl: string };

const ygLifeHosts = new Set(["yg-life.com", "www.yg-life.com", "cms.yg-life.com"]);
const individualVisualPhoto = /^(.*?)\s*\bvisual\s+photos?(?:\s+(?:#\s*)?\d{1,2})?\s*\|\s*([\p{L}]+)\s*$/iu;
const excludedCampaign = /\b(?:fan\s*concert|anniversary|world\s*tour)\b/i;

function ygLifeUrl(value: string | undefined, base?: string) {
  if (!value) return null;
  try {
    const url = new URL(value, base);
    return url.protocol === "https:" && !url.username && !url.password &&
      !url.port && ygLifeHosts.has(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

function imageUrl(value: string | undefined, base?: string) {
  const url = ygLifeUrl(value, base);
  return url && /^\/wp-content\/uploads\/\d{4}\/\d{2}\/[^/]+\.(?:jpe?g|png|webp)$/i.test(url.pathname) ? url : null;
}

function postUrl(value: string | undefined, base?: string) {
  const url = ygLifeUrl(value, base);
  return url && /^\/archives\/\d+\/?$/.test(url.pathname) ? url : null;
}

export function isYgLifeAvatarPost(source: string) {
  return Boolean(postUrl(source));
}

export function ygLifeAvatarPage(page: number) {
  const url = new URL(ygLifeAvatarArchive);
  if (page > 1) url.pathname += `/page/${page}`;
  return url.href;
}

function avatarImageSource(src: string | undefined, srcset: string | undefined, pageUrl: string) {
  const renditions = (srcset ?? "").split(",").flatMap((entry) => {
    const [, value, width] = entry.trim().match(/^(\S+)\s+(\d+)w$/) ?? [];
    const url = imageUrl(value, pageUrl);
    return url && Number(width) >= 512 && Number(width) <= 1200 ? [{ url, width: Number(width) }] : [];
  });
  renditions.sort((left, right) => Math.abs(left.width - 768) - Math.abs(right.width - 768));
  return renditions[0]?.url ?? imageUrl(src, pageUrl);
}

export function readYgLifeVisualPosts(html: string, pageUrl: string) {
  const $ = load(html);
  const cards = $(".blog-post:has(h3.post-title > a)");
  const total = Number($(".archive-count").first().text().replace(/[^\d]/g, ""));
  if (!total || !cards.length) throw new Error("YG LIFE image archive was not found");

  const posts = cards.toArray().flatMap((card): VisualPost[] => {
    const element = $(card);
    const heading = element.find("h3.post-title > a").first();
    const title = heading.text().replace(/\s+/g, " ").trim();
    if (!individualVisualPhoto.test(title) || excludedCampaign.test(title)) return [];

    const source = postUrl(heading.attr("href"), pageUrl);
    if (!source) return [];

    const date = element.find(".post-meta").first().text().match(/\d{4}\.\d{2}\.\d{2}/)?.[0] ?? "";
    source.search = "?lang=en";
    source.hash = "";
    return [{ title, date, sourceUrl: source.href }];
  });
  return { posts, total, pageSize: cards.length };
}

export function readYgLifePortraitImage(html: string, source: string) {
  if (!isYgLifeAvatarPost(source)) return null;
  const $ = load(html);
  const title = $(".single-title h1").first().text().replace(/\s+/g, " ").trim();
  if (!individualVisualPhoto.test(title) || excludedCampaign.test(title)) return null;

  // The archive tiles and social sharing images often use a landscape crop.
  for (const picture of $(".single-content img").toArray()) {
    const element = $(picture);
    if (element.parents(".yarpp-related, .related-posts").length) continue;
    const original = avatarImageSource(element.attr("data-src") ?? element.attr("src"), element.attr("srcset"), source);
    if (original) return original.href;
  }
  return null;
}

function eraKey(label: string) {
  return label.normalize("NFKD").replace(/\p{Diacritic}/gu, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function campaignKey(prefix: string, date: string, eras: Map<string, string>) {
  const match = prefix.match(/^\s*\[([^\]]+)\](.*)$/);
  if (match) {
    const [, label, extra] = match;
    const key = eraKey(label);
    const specific = eraKey(extra);
    if (specific && eras.has(specific)) return specific;
    if (specific && !/^(?:day|night|original|special|white horizon|neon storm)(?: ver(?:sion)?)?$/.test(specific)) return null;
    return key === "babymons7er" ? "sheesh" : key;
  }

  const key = eraKey(prefix.replace(/^babymonster\s*[–—-]?\s*/i, ""));
  if (key) return key === "babymons7er" ? "sheesh" : key;
  // The November 2023 debut portraits precede the BATTER UP title reveal.
  return /^babymonster\s*[–—-]?\s*$/i.test(prefix) && date >= "2023.11.13" && date <= "2023.11.26"
    ? "batter up" : null;
}

export function selectYgLifeAvatars(posts: VisualPost[], members: AvatarMember[], eras: AvatarEra[]) {
  const byEra = new Map(eras.flatMap(({ id, slug, name }) => [[eraKey(slug), id], [eraKey(name), id]]));
  const byMember = new Map(members.flatMap(({ id, slug, name }) => [[eraKey(slug), id], [eraKey(name), id]]));
  const photos = new Map<string, GalleryPhoto>();
  for (const post of posts) {
    const match = post.title.match(individualVisualPhoto);
    if (!match || excludedCampaign.test(post.title)) continue;
    const key = campaignKey(match[1], post.date, byEra);
    const eraId = key && byEra.get(key);
    const memberId = byMember.get(eraKey(match[2]));
    if (!eraId || !memberId) continue;
    const pair = `${memberId}/${eraId}`;
    if (!photos.has(pair)) photos.set(pair, { memberId, eraId, sourceUrl: post.sourceUrl });
  }
  return [...photos.values()];
}
