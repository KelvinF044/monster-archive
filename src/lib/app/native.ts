"use client";

import { isStandalone } from "@/lib/app/install";

/** iPhone or iPad (iPadOS reports itself as a Mac with a touch screen). */
export function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/** True while the site runs as the installed app on a touch screen. */
export function isTouchApp() {
  return typeof window !== "undefined" && isStandalone() && window.matchMedia("(pointer: coarse)").matches;
}

/**
 * A short buzz, like native apps give on taps. Android only: iPhones don't let websites vibrate.
 * Fans who ask for less motion don't get it either.
 */
export function haptic(kind: "tap" | "success" = "tap") {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    navigator.vibrate(kind === "success" ? [12, 40, 18] : 10);
  } catch {
    // some browsers block vibration until the first tap: ignore
  }
}

/** Main sections reached from the bottom bar: the app shows no back arrow there. */
const ROOTS = new Set(["/", "/watch", "/schedule", "/members", "/status/charts", "/status/trophies", "/news", "/whats-new", "/votes", "/start-here", "/discography", "/on-this-day", "/games", "/games/daily-archive", "/which-member", "/app", "/account", "/library", "/offline"]);

export function isRootPath(pathname: string) {
  return ROOTS.has(pathname);
}

/** Where the back arrow goes when the app was opened straight on an inner page (from a notification, say). */
export function parentPath(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] === "watch" && parts.length === 3) return `/watch/${parts[1]}`;
  if (parts[0] === "members" && parts.length >= 3) return `/members/${parts[1]}`;
  if (parts[0] === "lists" || parts[0] === "u") return "/";
  if (parts[0] === "library") return "/library";
  if (parts.length <= 1) return "/";
  return `/${parts[0]}`;
}

const DEPTH_KEY = "ma-nav-depth";

/** Counts pages opened inside the app in this session, so "back" knows if there is a page to go back to. */
export function trackNavigation(pathname: string) {
  try {
    const seen = JSON.parse(sessionStorage.getItem(DEPTH_KEY) ?? "[]") as string[];
    if (seen[seen.length - 1] !== pathname) seen.push(pathname);
    sessionStorage.setItem(DEPTH_KEY, JSON.stringify(seen.slice(-50)));
  } catch {
    // private mode: back falls back to the parent page
  }
}

export function canGoBack() {
  try {
    const seen = JSON.parse(sessionStorage.getItem(DEPTH_KEY) ?? "[]") as string[];
    return seen.length > 1 && window.history.length > 1;
  } catch {
    return false;
  }
}

export function forgetLastPage() {
  try {
    const seen = JSON.parse(sessionStorage.getItem(DEPTH_KEY) ?? "[]") as string[];
    seen.pop();
    sessionStorage.setItem(DEPTH_KEY, JSON.stringify(seen));
  } catch {
    // ignore
  }
}
