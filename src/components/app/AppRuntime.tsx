"use client";

import { useEffect } from "react";
import { useOffline } from "next/offline";

import LanguageHint from "@/components/LanguageHint";
import { useLanguage } from "@/components/LanguageProvider";
import AppGestures from "@/components/app/AppGestures";
import InstallPrompt from "@/components/app/InstallPrompt";
import NotifyPrompt from "@/components/app/NotifyPrompt";
import { captureInstallPrompt } from "@/lib/app/install";
import type { Translate } from "@/lib/i18n/translate";

// Listen for the one-tap install offer before React even renders.
if (typeof window !== "undefined") captureInstallPrompt();

/**
 * App behaviour shared by every page:
 * - registers the service worker (offline page, faster reopen) on the published site;
 * - shows a small banner while the phone has no connection;
 * - invites phone visitors to install the app.
 */
export default function AppRuntime() {
  const { t } = useLanguage();
  const offline = useOffline();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => undefined);
  }, []);

  // Opening the app counts as reading the news: clear the number on the app icon.
  useEffect(() => {
    const clear = () => {
      if (document.visibilityState !== "visible" || !("clearAppBadge" in navigator)) return;
      navigator.clearAppBadge().catch(() => undefined);
    };
    clear();
    document.addEventListener("visibilitychange", clear);
    return () => document.removeEventListener("visibilitychange", clear);
  }, []);

  return (
    <>
      <AppGestures />
      <LanguageHint />
      <InstallPrompt />
      <NotifyPrompt />
      {offline && <OfflineBanner t={t} />}
    </>
  );
}

function OfflineBanner({ t }: { t: Translate }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[60] flex justify-center px-4 lg:bottom-6"
    >
      <p className="rounded-full border border-white/10 bg-zinc-900/95 px-4 py-2 text-xs font-semibold text-zinc-100 shadow-lg backdrop-blur">
        {t("Sem conexão. Tentamos de novo quando a internet voltar.", "You're offline. We'll retry once you're back online.")}
      </p>
    </div>
  );
}
