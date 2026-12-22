"use client";

import { useLanguage } from "@/components/LanguageProvider";

import { OFFSET_MAX, OFFSET_STEP, clampOffset } from "./prefs";
import { getStageCopy } from "./stage-copy-temp";

/** Timing for headphones that deliver the sound late (Bluetooth): moves the notes, not the music. */
export default function OffsetControl({ value, onChange }: { value: number; onChange: (ms: number) => void }) {
  const { locale } = useLanguage();
  const t = getStageCopy(locale).start;
  const button = "h-11 flex-1 rounded-full border border-white/20 px-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-40";
  return (
    <details data-testid="stage-offset" className="rounded-xl border border-white/10 bg-white/5 px-3 text-sm">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2">
        <span>{t.offsetTitle}</span><span data-testid="stage-offset-value" className="text-xs tabular-nums text-zinc-400">{t.offsetValue(value)}</span>
      </summary>
      <div className="space-y-2 pb-3">
        <p className="text-xs text-zinc-400">{t.offsetHint}</p>
        <div className="flex gap-2">
          <button type="button" data-testid="stage-offset-less" disabled={value <= -OFFSET_MAX} onClick={() => onChange(clampOffset(value - OFFSET_STEP))} className={button}>{t.offsetEarlier}</button>
          <button type="button" data-testid="stage-offset-reset" disabled={value === 0} onClick={() => onChange(0)} className={button}>{t.offsetReset}</button>
          <button type="button" data-testid="stage-offset-more" disabled={value >= OFFSET_MAX} onClick={() => onChange(clampOffset(value + OFFSET_STEP))} className={button}>{t.offsetLater}</button>
        </div>
      </div>
    </details>
  );
}
