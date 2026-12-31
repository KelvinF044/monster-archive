import { LANGUAGES, LOCALE_COOKIE, type Lang } from "./i18n/config.ts";
import { localPath } from "./i18n/paths.ts";

/*
 * Pages kept ready for whoever is not signed in. Building a page costs processing of the hosting's monthly allowance, and
 * these are the ones that robots and shared links open the most. src/proxy.ts sends the visitor to /ready/<lang>/<page>
 * (src/app/ready), which answers with a copy of the page. The address in the browser does not change.
 *
 * Only pages that are the same for everybody and do not depend on the hour belong here.
 */

const HOUR = 60 * 60;

/** How long a copy lasts, in seconds. An edit made in the admin takes up to this long to reach who is not signed in. */
const PAGES: [RegExp, number][] = [
  [/^\/which-member$/, 6 * HOUR],
  [/^\/watch\/[\w-]+\/[\w-]+$/, 6 * HOUR],
  // The lists receive new videos, so their copies last less.
  [/^\/watch(\/[\w-]+)?$/, HOUR / 2],
  [/^\/members(\/[\w-]+(\/videos\/[\w-]+)?)?$/, HOUR],
  [/^\/news\/[\w-]+$/, HOUR],
  [/^\/songs\/[\w-]+$/, HOUR],
  [/^\/discography(\/[\w-]+)?$/, HOUR],
  // Every new visitor's browser saves this one.
  [/^\/offline$/, 6 * HOUR],
];

/** Sent when the copy is being made, so that the proxy opens the page itself. */
export const READY_HEADER = "x-ready-copy";
/** In the address when the copy failed: the page itself opens. */
export const LIVE_QUERY = "live";

const queryOf = (lang: Lang) => LANGUAGES.find((item) => item.code === lang)!.query;

/** Seconds a copy of the page lasts (path without language), or null for the pages that are always built. */
export const readySeconds = (path: string) =>
  // "/discography/og" is the share image, not an album.
  path.endsWith("/og") ? null : PAGES.find(([page]) => page.test(path))?.[1] ?? null;

/**
 * Pages that must not be kept although they answered: "not found" (the video may be published in a minute) and a failure to
 * read the archive. Next.js marks an error of the server in the HTML with a digest; "bailout" and the
 * empty one are parts drawn only in the browser, such as the effects of a seasonal theme, which is normal.
 */
export const worthKeeping = (path: string, html: string) =>
  html.trimEnd().endsWith("</html>") && !/data-failed-view|data-dgst="(?!BAILOUT|")/.test(html) &&
  (path === "/offline" || !/<meta name="robots" content="noindex/.test(html));

/**
 * True when the visitor's cookies change nothing on the page. Anything other than the language (a session, a choice about
 * the seasonal theme) means that the page has to be built for them. Vercel's own cookies only open the Preview.
 */
export const sameForEveryone = (cookies: string[]) => cookies.every((name) => name === LOCALE_COOKIE || name.startsWith("_vercel"));

/** "/watch/a/b" in Portuguese -> "/ready/pt/watch/a/b". */
export const readyPath = (path: string, lang: Lang) => `/ready/${queryOf(lang)}${path}`;

/** The page a copy is made from: its language, its path without language and its public address. Null when it is not one. */
export function readyTarget(query: string, segments: string[]) {
  const lang = LANGUAGES.find((item) => item.query === query)?.code;
  const path = `/${segments.join("/")}`;
  const seconds = readySeconds(path);
  return lang && seconds ? { lang, path, seconds, address: localPath(path, lang) } : null;
}
