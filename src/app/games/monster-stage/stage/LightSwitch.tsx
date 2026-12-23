"use client";

import { useLanguage } from "@/components/LanguageProvider";

import { getStageExtraCopy } from "./stage-ui-copy";

/** Full or light picture of the stage, for computers and phones that stutter. The notes never change. */
export default function LightSwitch({ value, onChange }: { value: boolean; onChange: (light: boolean) => void }) {
  const { locale } = useLanguage();
  const t = getStageExtraCopy(locale).visual;
  return (
    <div role="group" aria-label={t.title} data-testid="stage-visual" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">
      <div className="flex min-h-9 items-center justify-between gap-2">
        <span>{t.title}</span>
        <span className="flex gap-1 rounded-full bg-black/40 p-1">
          {[false, true].map((light) => (
            <button key={String(light)} type="button" data-testid={`stage-visual-${light ? "light" : "full"}`} aria-pressed={value === light} onClick={() => onChange(light)}
              className={`h-9 rounded-full px-3.5 text-xs font-semibold ${value === light ? "bg-violet-600 text-white" : "text-zinc-300 hover:bg-white/10"}`}>{light ? t.light : t.full}</button>
          ))}
        </span>
      </div>
      <p className="mt-1 text-xs text-zinc-400">{t.hint}</p>
    </div>
  );
}
