"use client";

import { haptic } from "@/lib/app/native";
import { useMarathon } from "@/lib/design/bias";
import { saveAccountPref } from "@/lib/design/accountPrefs";
import { useLanguage } from "@/components/LanguageProvider";
import Icon from "@/components/Icon";

/** Marathon mode switch: on = vivid purple with a green light; off = muted purple with the light out. */
export default function MarathonToggle({ className = "" }: { className?: string }) {
  const [mode, setMode] = useMarathon();
  const { t } = useLanguage();
  const on = mode === "on";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => {
        haptic();
        setMode(on ? "off" : "on");
        void saveAccountPref({ marathon: !on });
      }}
      title={t("Ao terminar um vídeo, o próximo começa sozinho", "When a video ends, the next one starts by itself")}
      className={`tap-target inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition sm:text-sm ${
        on
          ? "border-violet-300/60 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_0_22px_-4px_rgba(167,139,250,0.8)]"
          : "border-white/10 bg-violet-950/40 text-zinc-400 hover:text-zinc-200"
      } ${className}`}
    >
      <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full transition ${on ? "bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.8)] animate-[ma-blink_1.6s_ease-in-out_infinite]" : "bg-zinc-600"}`} />
      <Icon name="marathon" className="size-4" />
      <span className="sm:hidden">{t("Maratona", "Marathon")}</span>
      <span className="hidden sm:inline">{t("Modo maratona", "Marathon mode")}</span>
      <span className="sr-only">{on ? t("ligado", "on") : t("desligado", "off")}</span>
    </button>
  );
}
