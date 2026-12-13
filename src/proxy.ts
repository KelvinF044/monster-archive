
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { LOCALE_COOKIE } from "@/lib/i18n/config";

// Image and calendar routes read ?lang themselves; it must not change the visitor's language there.
const FILE_ROUTE = /\/(og|story|ics)$|\.ics$/;

export async function proxy(request: NextRequest) {
  // Links shared from the site carry ?lang=pt|en: the page (and its link preview) opens in that language.
  const lang = request.nextUrl.searchParams.get("lang");
  const locale = lang === "pt" ? "pt-BR" : lang === "en" ? "en" : null;
  const applyLocale = locale && !FILE_ROUTE.test(request.nextUrl.pathname);
  if (applyLocale) request.cookies.set(LOCALE_COOKIE, locale);

  const response = await updateSession(request);
  if (applyLocale) response.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 31536000, sameSite: "lax" });
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
