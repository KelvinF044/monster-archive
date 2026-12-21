
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { LOCALE_COOKIE } from "@/lib/i18n/config";
import { SEASON_COOKIE } from "@/lib/season";

// Image and calendar routes read ?lang themselves; it must not change the visitor's language there.
const FILE_ROUTE = /\/(og|story|ics)$|\.ics$/;

export async function proxy(request: NextRequest) {
  // Links shared from the site carry ?lang=pt|en: the page (and its link preview) opens in that language.
  const lang = request.nextUrl.searchParams.get("lang");
  const locale = lang === "pt" ? "pt-BR" : lang === "en" ? "en" : null;
  const applyLocale = locale && !FILE_ROUTE.test(request.nextUrl.pathname);
  if (applyLocale) request.cookies.set(LOCALE_COOKIE, locale);

  // Preview/dev only: ?season=christmas|off pins a seasonal theme for testing; ?season=auto follows the date again.
  const season = process.env.VERCEL_ENV === "production" ? null : request.nextUrl.searchParams.get("season");
  const seasonValue = season === "christmas" || season === "off" ? season : null;
  if (seasonValue) request.cookies.set(SEASON_COOKIE, seasonValue);
  if (season === "auto") request.cookies.delete(SEASON_COOKIE);

  const response = await updateSession(request);
  if (applyLocale) response.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 31536000, sameSite: "lax" });
  if (seasonValue) response.cookies.set(SEASON_COOKIE, seasonValue, { path: "/", sameSite: "lax" });
  if (season === "auto") response.cookies.delete(SEASON_COOKIE);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
