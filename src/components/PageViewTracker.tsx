"use client";

import { useSitePath } from "@/lib/i18n/navigation";
import { isLang } from "@/lib/i18n/config";
import { readPath } from "@/lib/i18n/paths";
import { useEffect } from "react";

const VISITOR_KEY = "ma_visitor";
const SESSION_KEY = "ma_session";
const SESSION_IDLE_MS = 30 * 60_000;

function randomId() {
  return crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));
}

function deviceType() {
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
  return /Mobi|iPhone|Android/i.test(ua) ? "mobile" : "desktop";
}

/** The language the site is shown in (the site's own choice, not the phone's). */
function locale() {
  // Same rule as the server: the language of the address, then the saved choice, otherwise English.
  const { lang } = readPath(window.location.pathname);
  if (lang) return lang;
  const saved = decodeURIComponent(document.cookie.match(/(?:^|; )monster_locale=([^;]+)/)?.[1] ?? "");
  return isLang(saved) ? saved : "en";
}

// The same page can mount the counter twice in a row (e.g. a redirect or a remount): count it once.
let lastSent = { path: "", at: 0 };

/**
 * Anonymous page-view counter for the admin's daily traffic e-mail.
 * Keeps a random id in this browser (no cookie, no IP, no personal data).
 */
export default function PageViewTracker() {
  const pathname = useSitePath();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || navigator.webdriver) return;
    if (lastSent.path === pathname && Date.now() - lastSent.at < 2000) return;
    lastSent = { path: pathname, at: Date.now() };
    try {
      let visitor = localStorage.getItem(VISITOR_KEY);
      const isNew = !visitor;
      if (!visitor) {
        visitor = randomId();
        localStorage.setItem(VISITOR_KEY, visitor);
      }

      const now = Date.now();
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null") as { id: string; at: number } | null;
      const freshSession = !saved || now - saved.at > SESSION_IDLE_MS;
      const session = freshSession ? randomId() : saved.id;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: session, at: now }));

      // Where the visit came from: only on its first page, and only other sites.
      let referrer: string | null = null;
      if (freshSession && document.referrer) {
        try {
          const host = new URL(document.referrer).hostname.replace(/^www\./, "");
          // X links arrive through its t.co shortener: count them as x.com.
          if (host && host !== location.hostname.replace(/^www\./, "")) referrer = host === "t.co" || host === "twitter.com" ? "x.com" : host;
        } catch { /* not a URL */ }
      }

      const installed = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
      const body = JSON.stringify({ v: visitor, s: session, p: pathname, r: referrer, d: deviceType(), i: installed, l: locale(), n: isNew });
      const blob = new Blob([body], { type: "application/json" });
      if (!navigator.sendBeacon?.("/api/track", blob)) {
        void fetch("/api/track", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
      }
    } catch {
      // Private mode without storage, etc.: just don't count.
    }
  }, [pathname]);

  return null;
}
