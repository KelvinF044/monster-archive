"use client";

import { useEffect, useRef, useState } from "react";
import { useSitePath } from "@/lib/i18n/navigation";

import { useLanguageHint } from "@/components/LanguageHint";
import { useLanguage } from "@/components/LanguageProvider";
import InstallGuide from "@/components/app/InstallGuide";
import { dismissInvite, promptInstall, shouldInvite, useInstallPlatform } from "@/lib/app/install";
import type { Translate } from "@/lib/i18n/translate";

const HIDDEN_ON = /^\/(admin|app|offline|login|signup|forgot-password|reset-password|auth|which-member)(\/|$)/;

/**
 * Friendly "Install the app" card for phones. Shows a few seconds after a fan opens the site,
 * never inside the installed app, and rests 14 days after "Agora não".
 * Android gets the browser's one-tap install; iPhone gets an illustrated guide.
 */
export default function InstallPrompt() {
  const { t } = useLanguage();
  const pathname = useSitePath();
  const platform = useInstallPlatform();
  const [visible, setVisible] = useState(false);
  const guide = useRef<HTMLDialogElement>(null);
  const checked = useRef<string | null>(null);

  useEffect(() => {
    if (checked.current === pathname) return;
    checked.current = pathname;
    if (HIDDEN_ON.test(pathname) || !window.matchMedia("(pointer: coarse)").matches) return;
    if (shouldInvite()) {
      // First page: give the fan a moment to see the site before inviting.
      const timer = window.setTimeout(() => setVisible(true), sessionStorage.getItem("ma-install-visits") === "1" ? 4000 : 1500);
      return () => window.clearTimeout(timer);
    }
  }, [pathname]);

  // One card at a time: the language comes first, so this invitation is read in the right one.
  const askingLanguage = useLanguageHint() !== null;
  const show = visible && !askingLanguage && platform !== "unknown" && platform !== "installed" && platform !== "desktop" && !HIDDEN_ON.test(pathname);
  function close() {
    dismissInvite();
    setVisible(false);
  }

  async function install() {
    if (platform === "android") {
      const accepted = await promptInstall();
      if (accepted) setVisible(false);
      return;
    }
    guide.current?.showModal();
  }

  return (
    <>
      {show && (
        <aside
          aria-label={t("Instalar o app", "Install the app")}
          className="install-card fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[55] mx-auto max-w-md rounded-3xl border border-white/10 bg-night-800/95 p-4 shadow-2xl shadow-black/60 backdrop-blur-xl lg:bottom-6"
        >
          <div className="flex items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon-192.png" alt="" width={52} height={52} className="h-13 w-13 shrink-0 rounded-[14px]" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white">{t("Leve o Monster Archive no celular", "Get Monster Archive on your phone")}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                {t("Abre em tela cheia, direto da tela inicial, e funciona até sem internet. Grátis e sem loja.", "Opens full screen from your home screen and even works offline. Free, no app store.")}
              </p>
            </div>
            <button type="button" onClick={close} aria-label={t("Fechar", "Close")} className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:text-white">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={close} className="flex-1 rounded-full border border-white/10 px-4 py-2.5 text-sm font-bold text-zinc-300">
              {t("Agora não", "Not now")}
            </button>
            <button type="button" onClick={install} className="flex-[1.4] rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-bold text-white shadow-[0_0_20px_rgba(139,92,246,0.35)]">
              {platform === "android" ? t("Instalar app", "Install app") : platform === "in-app" ? t("Como abrir", "How to") : t("Como instalar", "How to install")}
            </button>
          </div>
        </aside>
      )}
      <GuideDialog refEl={guide} platform={platform} t={t} />
    </>
  );
}

function GuideDialog({ refEl, platform, t }: { refEl: React.RefObject<HTMLDialogElement | null>; platform: string; t: Translate }) {
  if (platform === "unknown" || platform === "installed") return null;
  return (
    <dialog
      ref={refEl}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      className="m-0 mt-auto w-full max-w-none rounded-t-3xl border-t border-white/10 bg-night-800 p-0 text-white backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:m-auto sm:max-w-md sm:rounded-3xl sm:border"
    >
      <div className="px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3">
        <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
        <h2 className="text-2xl uppercase tracking-wide">{t("Instalar o app", "Install the app")}</h2>
        <p className="mb-4 mt-1 text-sm text-zinc-400">{t("Leva menos de 10 segundos:", "Takes less than 10 seconds:")}</p>
        <InstallGuide platform={platform as Parameters<typeof InstallGuide>[0]["platform"]} />
        <form method="dialog" className="mt-4">
          <button className="w-full rounded-full bg-white/10 px-4 py-3 text-sm font-bold">{t("Entendi", "Got it")}</button>
        </form>
      </div>
    </dialog>
  );
}
