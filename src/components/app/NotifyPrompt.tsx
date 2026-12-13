"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { useLanguage } from "@/components/LanguageProvider";
import NavigationLink from "@/components/NavigationLink";
import { currentSubscription, enablePush, pushSupport } from "@/lib/push/client";

const DISMISS_KEY = "ma-notify-dismissed";
const QUIET_DAYS = 14;
const HIDDEN_ON = /^\/(admin|app|offline|login|signup|forgot-password|reset-password|auth)(\/|$)/;

/**
 * Inside the installed app: a one-time card offering notifications (never the browser's
 * permission pop-up out of the blue). Rests 14 days after "Agora não".
 */
export default function NotifyPrompt() {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);
  const pages = useRef(0);

  useEffect(() => {
    pages.current += 1;
    if (pages.current < 2 || HIDDEN_ON.test(pathname) || pushSupport() !== "supported") return;
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    if (!standalone || Notification.permission !== "default") return;
    try {
      const dismissed = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
      if (dismissed && Date.now() - dismissed < QUIET_DAYS * 86_400_000) return;
    } catch {
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      currentSubscription().then((subscription) => { if (!cancelled && !subscription) setVisible(true); }).catch(() => undefined);
    }, 2500);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [pathname]);

  if (!visible || HIDDEN_ON.test(pathname)) return null;

  function later() {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
    setVisible(false);
  }

  async function turnOn() {
    const result = await enablePush(pt ? "pt-BR" : "en").catch(() => null);
    if (result?.ok) {
      setDone(true);
      window.setTimeout(() => setVisible(false), 3500);
    } else {
      later();
    }
  }

  return (
    <aside className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[55] mx-auto max-w-md rounded-3xl border border-white/10 bg-night-800/95 p-4 shadow-2xl shadow-black/60 backdrop-blur-xl lg:bottom-6">
      {done ? (
        <p className="text-sm font-semibold text-emerald-300">
          {pt ? "Pronto! Você pode escolher os temas em " : "Done! You can pick topics in "}
          <NavigationLink href="/app#notificacoes" className="underline underline-offset-4">{pt ? "Notificações" : "Notifications"}</NavigationLink>.
        </p>
      ) : (
        <>
          <p className="text-sm font-bold text-white">{pt ? "Quer receber avisos? 🔔" : "Want alerts? 🔔"}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
            {pt ? "Vídeos novos, notícias, eventos 1 hora antes e aniversários das integrantes. Você escolhe os temas." : "New videos, news, events 1 hour before and member birthdays. You pick the topics."}
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={later} className="flex-1 rounded-full border border-white/10 px-4 py-2.5 text-sm font-bold text-zinc-300">{pt ? "Agora não" : "Not now"}</button>
            <button type="button" onClick={turnOn} className="flex-[1.4] rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-bold text-white">{pt ? "Ativar" : "Turn on"}</button>
          </div>
        </>
      )}
    </aside>
  );
}
