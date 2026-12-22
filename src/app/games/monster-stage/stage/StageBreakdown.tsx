"use client";

import { useLanguage } from "@/components/LanguageProvider";

import type { StagePerformance } from "./contract";
import { STAGE_BASE, STAGE_BONUS } from "./judge";
import { accuracyBand, getStageCopy, trainingBand } from "./stage-copy";
import { getStageExtraCopy } from "./stage-ui-copy";

/**
 * How much of the score is training and how much is the performance, on the same 0..100 bar, so the
 * player sees at a glance that training weighs most. Saves from before the Stage have no split.
 */
export default function StageBreakdown({ score, training, performance }: { score: number; training?: number; performance?: StagePerformance }) {
  const { locale } = useLanguage();
  const t = getStageCopy(locale).result;
  const x = getStageExtraCopy(locale);
  if (training === undefined) return null;
  const stage = score - training;
  const most = Math.max(stage, Math.min(100 - training, Math.round((training / STAGE_BASE) * STAGE_BONUS)));
  const played = performance?.mode === "play" ? performance : null;
  return (
    <div data-testid="stage-breakdown" data-training={training} data-stage={stage} className="rounded-xl border border-white/10 bg-white/5 p-3 text-left text-xs">
      <div className="flex h-3 overflow-hidden rounded-full bg-white/10">
        <span className="bg-violet-500" style={{ width: `${training}%` }} />
        <span className="bg-[#ff2e88]" style={{ width: `${stage}%` }} />
        <span className="bg-[#ff2e88]/25" style={{ width: `${most - stage}%` }} />
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
        <div>
          <dt className="flex items-center gap-1.5 text-zinc-300"><i className="h-2.5 w-2.5 shrink-0 rounded-full bg-violet-500" />{t.training}</dt>
          <dd className="text-lg font-semibold tabular-nums text-violet-200">{training}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-zinc-300"><i className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#ff2e88]" />{t.performance}</dt>
          <dd className="text-lg font-semibold tabular-nums text-pink-200">{x.stagePart(stage, most)}</dd>
        </div>
      </dl>
      {played ? (
        <p className="mt-1 text-zinc-200" data-testid="stage-accuracy">
          {t.accuracy}: <b className="tabular-nums">{Math.round(played.accuracy * 100)}%</b> · {t.maxCombo}: <b className="tabular-nums">{played.maxCombo}</b>{played.miss === 0 ? ` · ${t.noMiss}` : ""}
        </p>
      ) : null}
      <p className="mt-1 text-zinc-400">{t.trainingLine[trainingBand(training)]} {played ? t.performanceLine[accuracyBand(played.accuracy)] : t.autoLine}</p>
    </div>
  );
}
