"use client";

import { useTimeMode } from "@/lib/editorial/useTimeMode";
import { useLanguage } from "@/components/LanguageProvider";
import Icon from "@/components/Icon";

/** Two-option switch: show event times in the fan's time zone or in Korea time (KST). */
export default function TimeModeToggle() {
  const { t } = useLanguage();
  const [mode, setMode] = useTimeMode();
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
    <div role="group" aria-label={t("Fuso dos horários", "Time zone for times")} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
      <Icon name="clock" className="ml-1.5 size-4 text-zinc-300" />
      {option("local", t("Meu horário", "My time"))}
      {option("kst", t("Coreia (KST)", "Korea (KST)"))}
    </div>
  );
}
