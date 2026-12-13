"use client";

import { useSyncExternalStore } from "react";

/** The event Chrome/Edge/Samsung Internet fire when the site can be installed with one tap. */
export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallPlatform =
  | "installed" // already running as the installed app
  | "android" // can install with one tap (beforeinstallprompt available)
  | "android-manual" // Android browser without the one-tap prompt (use the browser menu)
  | "ios-safari" // iPhone/iPad: Share -> Add to Home Screen
  | "ios-other" // Chrome/Firefox/Edge on iPhone: Share (in the address bar) -> Add to Home Screen
  | "in-app" // Instagram, TikTok, X, Facebook... browsers: open in Safari/Chrome first
  | "desktop";

let deferred: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

/** Called once, as early as possible, so the one-tap prompt is never missed. */
export function captureInstallPrompt() {
  if (typeof window === "undefined" || (window as { __maInstall?: boolean }).__maInstall) return;
  (window as { __maInstall?: boolean }).__maInstall = true;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // we show our own, friendlier invitation
    deferred = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    notify();
  });
}

export function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    installed ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

export function detectPlatform(): InstallPlatform {
  if (isStandalone()) return "installed";
  const ua = navigator.userAgent;
  if (/Instagram|FBAN|FBAV|FB_IAB|Twitter|TikTok|musical_ly|Bytedance|Line\/|Snapchat|Threads|WhatsApp/i.test(ua)) return "in-app";
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios) return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua) ? "ios-other" : "ios-safari";
  if (deferred) return "android";
  if (/Android/i.test(ua)) return "android-manual";
  return "desktop";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
  };
}

/** Current platform; "unknown" during server rendering and the first paint. */
export function useInstallPlatform(): InstallPlatform | "unknown" {
  return useSyncExternalStore(subscribe, detectPlatform, () => "unknown");
}

/** Opens the browser's own install dialog. Returns true when the fan accepted. */
export async function promptInstall() {
  if (!deferred) return false;
  const event = deferred;
  deferred = null;
  await event.prompt();
  const { outcome } = await event.userChoice;
  notify();
  return outcome === "accepted";
}

const DISMISS_KEY = "ma-install-dismissed";
const VISITS_KEY = "ma-install-visits";
const QUIET_DAYS = 14;

/** The invitation appears on the first page a fan opens (a few seconds in), and rests 14 days after "Agora não". */
export function shouldInvite() {
  try {
    const dismissed = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
    if (dismissed && Date.now() - dismissed < QUIET_DAYS * 86_400_000) return false;
    const visits = Number(sessionStorage.getItem(VISITS_KEY) ?? 0) + 1;
    sessionStorage.setItem(VISITS_KEY, String(visits));
    return visits >= 1;
  } catch {
    return false;
  }
}

export function dismissInvite() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    // private mode: the invitation simply comes back next time
  }
}
