"use client";

import type { Locale } from "@/lib/i18n/config";
import { useTimeMode } from "@/lib/editorial/useTimeMode";

/** Two-option switch: show event times in the fan's time zone or in Korea time (KST). */
export default function TimeModeToggle({ locale }: { locale: Locale }) {
  const [mode, setMode] = useTimeMode();
  const pt = locale === "pt-BR";
  const option = (value: "local" | "kst", text: string) => (
    <button
      type="button"
      onClick={() => setMode(value)}
      aria-pressed={mode === value}
      className={`tap-target rounded-full px-3 py-2 text-[11px] font-bold transition ${
        mode === value ? "bg-white text-black" : "text-zinc-300 hover:text-white"
      }`}
    >
      {text}
    </button>
  );
  return (
    <div role="group" aria-label={pt ? "Fuso dos horários" : "Time zone for times"} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
      <span aria-hidden="true" className="pl-1.5 text-xs">🕒</span>
      {option("local", pt ? "Meu horário" : "My time")}
      {option("kst", pt ? "Coreia (KST)" : "Korea (KST)")}
    </div>
  );
}
