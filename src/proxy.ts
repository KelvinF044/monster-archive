
import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { isLang, langFromQuery, LOCALE_COOKIE, type Lang } from "@/lib/i18n/config";
import { hasLanguageAddress, localPath, readPath } from "@/lib/i18n/paths";
import { cleanQuery } from "@/lib/crawlers";
import { READY_HEADER, readyPath, readySeconds, sameForEveryone } from "@/lib/ready-pages";
import { SEASON_COOKIE, isThemeOverride } from "@/lib/season";

// Image and calendar routes read ?lang themselves; it must not change the visitor's language there.
const FILE_ROUTE = /\/(og|story|ics)$|\.ics$/;

const saveLang = (response: NextResponse, lang: Lang) =>
  response.cookies.set(LOCALE_COOKIE, lang, { path: "/", maxAge: 31536000, sameSite: "lax" });

/** Temporary on purpose: where an address without language leads depends on the visitor's choice. */
function redirectTo(request: NextRequest, path: string, lang?: Lang) {
  const target = request.nextUrl.clone();
  target.pathname = path;
  target.searchParams.delete("lang");
  const response = NextResponse.redirect(target, 307);
  if (lang) saveLang(response, lang);
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  // English has no prefix, but someone may type it.
  if (/^\/en(\/|$)/.test(pathname)) return redirectTo(request, pathname.slice(3) || "/", "en");

  // The copies kept ready are opened from here, at the address of the page.
  if (pathname.startsWith("/ready/")) return redirectTo(request, pathname.replace(/^\/ready(\/en(?=\/))?/, ""));

  const address = readPath(pathname);
  const localized = hasLanguageAddress(address.path);
  const reading = request.method === "GET" || request.method === "HEAD";
  // The browser opening an address asks for HTML. The requests an open page makes (links, refresh, actions) do not, and
  // they get the language of their address: with two tabs open in different languages, each one stays in its own.
  // (Sec-Fetch-Dest would not do: it is "empty" for both when the service worker passes the request on.)
  const opening = (request.headers.get("accept") ?? "").includes("text/html");

  // Before anything else: this answer costs almost nothing, the page it avoids does not.
  const clean = reading ? cleanQuery(address.path, searchParams, request.headers.get("user-agent"), new Date()) : null;
  if (clean) {
    const target = request.nextUrl.clone();
    target.search = clean.toString();
    return NextResponse.redirect(target, 307);
  }

  // Links shared before the languages had their own address carry ?lang=pt|en|ko|ja.
  const asked = FILE_ROUTE.test(pathname) ? null : langFromQuery(searchParams.get("lang"));
  if (localized && reading) {
    if (asked) return redirectTo(request, localPath(address.path, asked), asked);
    // An address without language opens in the language the visitor chose before, never in a guessed one.
    const saved = request.cookies.get(LOCALE_COOKIE)?.value;
    if (!address.lang && opening && isLang(saved) && saved !== "en") return redirectTo(request, localPath(address.path, saved));
  }
  // /pt/account and the like: these pages have a single address and follow the saved choice.
  if (address.lang && !localized) return redirectTo(request, address.path, address.lang);

  // Whoever is not signed in gets the copy of the page that is kept ready, when there is one.
  const saving = address.path === "/offline"; // the service worker, which saves this page, does not ask for HTML
  const robot = !opening && !request.headers.has("sec-fetch-mode"); // browsers always send it; Bing, for one, does not ask for HTML
  if (
    request.method === "GET" && (opening || saving || robot) && !request.headers.has("rsc") && !request.headers.has(READY_HEADER) &&
    !request.nextUrl.search && readySeconds(address.path) && sameForEveryone(request.cookies.getAll().map(({ name }) => name))
  ) {
    const saved = request.cookies.get(LOCALE_COOKIE)?.value;
    const target = request.nextUrl.clone();
    target.pathname = readyPath(address.path, address.lang ?? (isLang(saved) ? saved : "en"));
    const ready = NextResponse.rewrite(target);
    if (address.lang && opening) saveLang(ready, address.lang);
    return ready;
  }

  const lang = address.lang ?? asked ?? (localized && !opening ? "en" : null);
  if (lang) request.cookies.set(LOCALE_COOKIE, lang);

  // Preview/dev only: ?season=christmas|new-year|new-year-midnight|off pins a seasonal theme for testing; ?season=auto follows the date again.
  const season = process.env.VERCEL_ENV === "production" ? null : searchParams.get("season");
  const seasonValue = isThemeOverride(season) ? season : null;
  if (seasonValue) request.cookies.set(SEASON_COOKIE, seasonValue);
  if (season === "auto") request.cookies.delete(SEASON_COOKIE);

  let page: URL | undefined;
  if (address.lang) {
    page = request.nextUrl.clone();
    page.pathname = address.path;
  }
  const response = await updateSession(request, page);
  // Opening a page saves its language.
  if (lang && (asked || opening)) saveLang(response, lang);
  if (seasonValue) response.cookies.set(SEASON_COOKIE, seasonValue, { path: "/", sameSite: "lax" });
  if (season === "auto") response.cookies.delete(SEASON_COOKIE);
  return response;
}

export const config = {
  matcher: [
    // Also outside: files, the page counter, the member photos of the menus and the scheduled jobs, which use neither the language nor the session refresh.
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|maintenance.html|api/track|api/member-images|api/cron/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
