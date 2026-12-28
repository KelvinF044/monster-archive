import { LANGUAGES, languageOf, type Lang } from "./config.ts";

/*
 * One address per language: English has no prefix (/members) and the others do (/pt/members, /ko/members, /ja/members).
 * The pages live in src/app without the prefix. src/proxy.ts reads it, tells the page the language and opens the
 * page itself, so inside the site every path is written without prefix and localPath() adds it to the links.
 */

/**
 * Public sections with one address per language. The others (account, admin, API, files) follow the saved choice.
 * The Daily Archive too: its progress cookies belong to /games/daily-archive.
 */
const SECTIONS = new Set([
  "app", "discography", "members", "news", "on-this-day", "schedule", "shows", "songs", "start-here", "status", "votes", "watch", "whats-new", "which-member",
]);

/** Images and calendars: they read ?lang themselves. */
const FILE_ROUTE = /\/(og|story|ics)$|\.[a-z0-9]+$/i;

/** True for a page (path without prefix) that has one address per language. */
export function hasLanguageAddress(path: string) {
  return path === "/" || (!FILE_ROUTE.test(path) && SECTIONS.has(path.split("/")[1] ?? ""));
}

/** "/pt/members" -> { lang: "pt-BR", path: "/members" }. Without prefix, lang is null. */
export function readPath(pathname: string): { lang: Lang | null; path: string } {
  const [, first = ""] = pathname.split("/");
  const language = LANGUAGES.find((item) => item.query === first && item.code !== "en");
  return language ? { lang: language.code, path: pathname.slice(first.length + 1) || "/" } : { lang: null, path: pathname };
}

/** Address of an internal link in a language: "/members?x=1" -> "/pt/members?x=1". Outside links and account pages stay the same. */
export function localPath(href: string, lang: Lang) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const end = href.search(/[?#]/);
  const rest = end < 0 ? "" : href.slice(end);
  const { path } = readPath(end < 0 ? href : href.slice(0, end));
  if (lang === "en" || !hasLanguageAddress(path)) return path + rest;
  return `/${languageOf(lang).query}${path === "/" ? "" : path}${rest}`;
}

export const SITE_URL = "https://www.themonsterarchive.com";

/** Full address of a page (path without prefix) in a language. */
export function pageUrl(path: string, lang: Lang) {
  const local = localPath(path, lang);
  return local === "/" ? SITE_URL : `${SITE_URL}${local}`;
}

/** The same page in each language, for search engines. "x-default" is for who speaks none of them. */
export function languageUrls(path: string, langs: readonly Lang[] = LANGUAGES.map((item) => item.code)): Record<string, string> {
  return { ...Object.fromEntries(langs.map((lang) => [languageOf(lang).query, pageUrl(path, lang)])), "x-default": pageUrl(path, "en") };
}
