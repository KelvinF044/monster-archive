"use client";

import { haptic } from "@/lib/app/native";
import { useSnow } from "@/lib/design/season-prefs";
import { useLanguage } from "@/components/LanguageProvider";

/** "Tema de Natal" switch: snow, sleigh, header lights, Santa hat and tab icon (remembered on this device). */
export default function SnowToggle({ className = "" }: { className?: string }) {
  const [snow, setSnow] = useSnow();
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const on = snow === "on";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => {
        haptic();
        const next = on ? "off" : "on";
        document.documentElement.dataset.snow = next;
        setSnow(next);
      }}
      className={`tap-target inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition sm:text-sm ${
        on ? "border-sky-200/40 bg-sky-300/10 text-sky-50" : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-zinc-200"
      } ${className}`}
    >
      <SnowflakeIcon className={`h-4 w-4 ${on ? "text-sky-200" : "text-zinc-500"}`} />
      {pt ? "Tema de Natal" : "Christmas theme"}
      <span aria-hidden="true" className={`relative h-4 w-7 rounded-full transition ${on ? "bg-sky-300/70" : "bg-zinc-700"}`}>
        <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-[left] ${on ? "left-3.5" : "left-0.5"}`} />
      </span>
      <span className="sr-only">{on ? (pt ? "ligada" : "on") : (pt ? "desligada" : "off")}</span>
    </button>
  );
}

export function SnowflakeIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="m9 4 3 2 3-2M9 20l3-2 3 2M4.2 10.5l3.4-.4-1.3-3.2M19.8 13.5l-3.4.4 1.3 3.2M4.2 13.5l3.4.4-1.3 3.2M19.8 10.5l-3.4-.4 1.3-3.2" />
    </svg>
  );
}
