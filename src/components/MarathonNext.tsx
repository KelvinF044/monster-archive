"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

export const AUTOSTART_KEY = "ma-marathon-autostart";

/** After a video ends in marathon mode: a 5-second countdown card, then the next video opens and plays. */
export default function MarathonNext({ next, onCancel }: { next: { href: string; title: string }; onCancel: () => void }) {
  const router = useRouter();
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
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

  return (
    <div role="status" className="mt-3 flex items-center gap-3 rounded-2xl border border-violet-400/40 bg-violet-600/15 p-3 sm:p-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-hot font-display text-xl text-white">{seconds}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-widest text-violet-200">{pt ? "Modo maratona · próximo vídeo" : "Marathon mode · next video"}</p>
        <p className="truncate text-sm font-bold">{next.title}</p>
      </div>
      <button type="button" onClick={() => { try { window.sessionStorage.setItem(AUTOSTART_KEY, next.href); } catch { /* ignore */ } router.push(next.href); }} className="tap-target hidden rounded-full bg-white px-4 py-2 text-xs font-bold text-black sm:inline-flex">
        {pt ? "Ir agora" : "Play now"}
      </button>
      <button type="button" onClick={onCancel} className="tap-target rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white hover:bg-white/10">
        {pt ? "Cancelar" : "Cancel"}
      </button>
    </div>
  );
}
