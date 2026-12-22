"use client";

import { useEffect, useState } from "react";
import { useSiteRouter } from "@/lib/i18n/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import Icon from "@/components/Icon";

export const AUTOSTART_KEY = "ma-marathon-autostart";

/** After a video ends in marathon mode: a 5-second countdown popup over the page, then the next video opens and plays. */
export default function MarathonNext({ next, onCancel }: { next: { href: string; title: string }; onCancel: () => void }) {
  const router = useSiteRouter();
  const { t } = useLanguage();
  const [seconds, setSeconds] = useState(5);

  useEffect(() => {
    if (seconds <= 0) {
      try { window.sessionStorage.setItem(AUTOSTART_KEY, next.href); } catch { /* ignore */ }
      router.push(next.href);
      return;
    }
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds, next.href, router]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const goNow = () => {
    try { window.sessionStorage.setItem(AUTOSTART_KEY, next.href); } catch { /* ignore */ }
    router.push(next.href);
  };
  const progress = Math.max(0, Math.min(1, seconds / 5));

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 p-4 pb-24 backdrop-blur-[2px] sm:items-center sm:pb-4">
      <div
        role="alertdialog"
        aria-live="assertive"
        aria-label={t("Modo maratona: próximo vídeo", "Marathon mode: next video")}
        className="w-full max-w-md animate-[ma-pop_220ms_ease-out] rounded-3xl border border-violet-400/40 bg-night-800/95 p-5 shadow-[0_0_60px_-10px_rgba(139,92,246,0.7)]"
      >
        <div className="flex items-center gap-4">
          <span className="relative grid h-16 w-16 shrink-0 place-items-center">
            <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
              <circle cx="18" cy="18" r="16" fill="none" stroke="url(#ma-marathon-ring)" strokeWidth="3" strokeLinecap="round"
                strokeDasharray={`${progress * 100.5} 100.5`} className="transition-[stroke-dasharray] duration-1000 ease-linear" />
              <defs>
                <linearGradient id="ma-marathon-ring" x1="0" x2="1">
                  <stop offset="0" stopColor="#8b5cf6" />
                  <stop offset="1" stopColor="#ff2e88" />
                </linearGradient>
              </defs>
            </svg>
            <span className="font-display text-2xl text-white">{seconds}</span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-widest text-violet-200"><Icon name="marathon" /> {t("Modo maratona · próximo vídeo", "Marathon mode · next video")}</p>
            <p className="mt-1 line-clamp-2 text-base font-bold leading-snug">{next.title}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={onCancel} className="tap-target rounded-full border border-white/20 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10">
            {t("Cancelar", "Cancel")}
          </button>
          <button type="button" autoFocus onClick={goNow} className="tap-target rounded-full bg-white px-4 py-2.5 text-sm font-bold text-black hover:bg-violet-100">
            {t("Ir agora", "Play now")}
          </button>
        </div>
      </div>
    </div>
  );
}
