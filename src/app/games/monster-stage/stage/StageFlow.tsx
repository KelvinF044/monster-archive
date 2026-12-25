"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { PARTS } from "../debut";
import type { Trainee } from "../engine";
import Portrait from "../portrait";
import { castStage } from "./cast";
import type { OwnSong, SongStyle, StageLevel, StageMode, StagePerformance, Venue } from "./contract";
import { getP4StageCopy } from "./p4-stage-copy";
import { loadStagePrefs, saveStagePrefs, type StagePrefs } from "./prefs";
import RhythmStage, { type SongPart } from "./RhythmStage";
import type { SevenShow } from "./seven";
import { getSevenCopy } from "./seven-copy";
import { getStageCopy } from "./stage-copy";

/**
 * From "who is going" to the result: the start window (level, play or automatic, killing part) over
 * the live stage, then the song. Nothing is saved in the game until onDone: closing the page in the
 * middle of the song goes back to choosing the line-up.
 */
export default function StageFlow({ trainees, style, seed, venue, own, sticks, parts, star, seven, onDone, onBack }: {
  /** One to three trainees (with `seven`, the seven of the group). */
  trainees: Trainee[]; style: SongStyle; seed: number; venue: Venue;
  /** P4: the group's own song, the colours of the fan club, and who has each part (then nobody picks the killing part here). */
  own?: OwnSong; sticks?: [string, string, string]; parts?: SongPart[];
  /** P4: the killing part of this song is hers, when she is on stage. */
  star?: string;
  /** Fase 2: the debut single. Who sings what comes from the studio, and there are four more behind the three lanes. */
  seven?: SevenShow;
  onDone: (performance: StagePerformance, killing?: string) => void; onBack: () => void;
}) {
  const { locale } = useLanguage();
  const t = getStageCopy(locale).start;
  const { howTo, mentorBefore } = getStageCopy(locale);
  const lines = mentorBefore[style];
  const [prefs, setPrefs] = useState<StagePrefs>(loadStagePrefs);
  const change = (next: Partial<StagePrefs>) => { setPrefs((p) => ({ ...p, ...next })); saveStagePrefs(next); };
  const fixed = parts?.find((p) => p.role === "killing")?.id ?? trainees.find((p) => p.id === star)?.id;
  const trio = castStage(trainees, fixed ?? prefs.killing, style);
  // The last of the list sings the last part: the killing one. (frontsOf: whoever stands in the middle there.)
  const performers = seven?.performers ?? trio.performers, killing = seven ? seven.fronts.killing?.[1] ?? 0 : trio.killing;
  const how = seven ? getSevenCopy(locale).howTo : howTo;
  const owner = performers[killing]?.id;
  // Last time's owner of the killing part may not be on stage today: then it is whoever stands in the center.
  const hasKilling = venue !== "street" && performers.length > 1;

  return (
    <RhythmStage performers={performers} style={style} seed={seed} venue={venue} killing={killing} level={prefs.level} mode={prefs.mode} own={own} sticks={sticks} parts={parts} seven={seven} onDone={(performance) => onDone(performance, hasKilling ? owner : undefined)} onBack={onBack}
      setup={(
        <>
          <p className="flex items-center gap-2.5 text-sm italic text-zinc-200">
            <Portrait look="mentor" className="h-10 w-10 shrink-0 rounded-full border border-white/20" />“{lines[seed % lines.length]}”
          </p>
          <Choice title={t.modeTitle} testId="stage-mode" value={prefs.mode} onPick={(mode) => change({ mode })}
            options={(["play", "auto"] as StageMode[]).map((id) => ({ id, ...t.mode[id] }))} />
          {prefs.mode === "play" ? (
            <Choice title={t.levelTitle} testId="stage-level" value={prefs.level} onPick={(level) => change({ level })}
              options={(["easy", "normal"] as StageLevel[]).map((id) => ({ id, ...t.level[id] }))} />
          ) : null}
          {seven ? (
            <div data-testid="stage-parts">
              <p className="text-xs font-semibold text-[#ff7ab8]">{getSevenCopy(locale).parts}</p>
              <ul className="mt-1.5 grid grid-cols-4 gap-1.5">
                {PARTS.map((part, i) => {
                  const her = performers[seven.sings[i]];
                  return her ? (
                    <li key={part} className={`flex min-w-0 flex-col items-center gap-0.5 rounded-xl border p-1 text-xs ${part === "killing" ? "border-amber-300 bg-amber-300/15 text-amber-100" : "border-white/10 bg-white/5 text-zinc-200"}`}>
                      <Portrait look={her.look} className="h-10 w-10 rounded-full" />
                      <span className="max-w-full truncate font-semibold">{her.given}</span><span className="max-w-full truncate text-[0.7rem] text-zinc-300">{seven.parts[part]}</span>
                    </li>
                  ) : null;
                })}
              </ul>
              <p className="mt-1.5 text-xs text-zinc-400">{getSevenCopy(locale).change}</p>
            </div>
          ) : parts ? (
            <div data-testid="stage-parts">
              <p className="text-xs font-semibold text-[#ff7ab8]">{getP4StageCopy(locale).parts}</p>
              <ul className="mt-1.5 grid grid-cols-3 gap-2">
                {parts.map((part) => {
                  const her = performers.find((p) => p.id === part.id);
                  return her ? (
                    <li key={part.role} className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border p-1.5 text-xs ${part.role === "killing" ? "border-amber-300 bg-amber-300/15 text-amber-100" : "border-white/10 bg-white/5 text-zinc-200"}`}>
                      <Portrait look={her.look} className="h-12 w-12 rounded-full" />
                      <span className="max-w-full truncate font-semibold">{her.given}</span><span className="max-w-full truncate text-[0.7rem] text-zinc-300">{part.label}</span>
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          ) : hasKilling && !fixed ? (
            <div role="group" aria-label={t.killingPick}>
              <p className="text-xs font-semibold text-[#ff7ab8]">{t.killingPick}</p>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {/* Line-up order, not stage order: the buttons do not jump when someone moves to the center. */}
                {trainees.map((p) => (
                  <button key={p.id} type="button" data-testid={`stage-killing-${p.id}`} aria-pressed={p.id === owner} onClick={() => change({ killing: p.id })}
                    className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border p-1.5 text-xs ${p.id === owner ? "border-amber-300 bg-amber-300/15 text-amber-100" : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"}`}>
                    <Portrait look={p.look} className="h-12 w-12 rounded-full" />
                    <span className="max-w-full truncate font-semibold">{performers.find((q) => q.id === p.id)?.given}</span>
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-zinc-400">{t.killingHint}</p>
            </div>
          ) : null}
          {prefs.mode === "play" ? (
            <details open={!prefs.played} data-testid="stage-how-to" className="rounded-xl border border-white/10 bg-white/5 px-3 text-sm">
              <summary className="flex min-h-11 cursor-pointer items-center">{howTo.title}</summary>
              <ol className="list-decimal space-y-1 pb-3 pl-4 text-xs text-zinc-300">
                {(window.matchMedia("(pointer: coarse)").matches ? how.touch : how.keyboard).slice(0, hasKilling ? 3 : 2).map((line) => <li key={line}>{line}</li>)}
              </ol>
            </details>
          ) : null}
        </>
      )} />
  );
}

function Choice<T extends string>({ title, testId, value, options, onPick }: {
  title: string; testId: string; value: T; options: { id: T; name: string; hint: string }[]; onPick: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={title}>
      <p className="text-xs font-semibold text-[#ff7ab8]">{title}</p>
      <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-full bg-black/40 p-1">
        {options.map((o) => (
          <button key={o.id} type="button" data-testid={`${testId}-${o.id}`} aria-pressed={value === o.id} onClick={() => onPick(o.id)}
            className={`h-10 rounded-full text-sm font-semibold ${value === o.id ? "bg-violet-600 text-white" : "text-zinc-300 hover:bg-white/10"}`}>{o.name}</button>
        ))}
      </div>
      <p className="mt-1 text-xs text-zinc-400">{options.find((o) => o.id === value)?.hint}</p>
    </div>
  );
}
