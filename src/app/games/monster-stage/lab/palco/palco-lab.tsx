"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getCopy } from "../../copy";
import { stageResult } from "../../phase0";
import { SfxProvider } from "../../sfx/useSfx";
import { castStage } from "../../stage/cast";
import { buildChart, firstPart } from "../../stage/chart";
import type { SongStyle, StageLevel, StageMode, StagePerformance, Venue } from "../../stage/contract";
import { stageFactor } from "../../stage/judge";
import { buildSong } from "../../stage/music/song";
import RhythmStage from "../../stage/RhythmStage";
import StageBreakdown from "../../stage/StageBreakdown";
import { getStageCopy, songCard } from "../../stage/stage-copy";
import { getStageExtraCopy } from "../../stage/stage-ui-copy";
import MotionRoot from "../../ui/MotionRoot";
import RankBadge from "../../ui/RankBadge";
import { LAB_TRAINEES } from "../sample";

/** Three sample trainees: strong, tired (smaller hit window) and in between. */
const CAST = [LAB_TRAINEES[0], LAB_TRAINEES[1], LAB_TRAINEES[3]];

export default function PalcoLab() {
  return (
    <SfxProvider>
      <MotionRoot><Lab /></MotionRoot>
    </SfxProvider>
  );
}

function Lab() {
  const { locale, setLocale } = useLanguage();
  const copy = getCopy(locale);
  const t = getStageCopy(locale);
  const x = getStageExtraCopy(locale).lab;
  const [style, setStyle] = useState<SongStyle>("dance");
  const [venue, setVenue] = useState<Venue>("showcase");
  const [level, setLevel] = useState<StageLevel>("normal");
  const [mode, setMode] = useState<StageMode>("play");
  const [size, setSize] = useState("3");
  const [killingId, setKillingId] = useState(CAST[0].id);
  const [seed, setSeed] = useState(1);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<StagePerformance | null>(null);

  const cast = CAST.slice(0, Number(size));
  const { performers, killing } = castStage(cast, killingId, style);
  const whole = buildSong(style, seed);
  const song = venue === "street" ? firstPart(whole) : whole;
  const notes = buildChart(song, level);
  const score = result ? stageResult(cast, style, result.accuracy) : null;
  const num = (n: number, digits = 1) => n.toLocaleString(locale, { maximumFractionDigits: digits });

  return (
    <main data-testid="palco-lab" className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] text-zinc-100">
      <div className="mx-auto max-w-[44rem] space-y-4 p-4 pb-28">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl tracking-wide text-violet-200">{x.title}</h1>
            <p className="text-sm text-zinc-400">{x.intro}</p>
          </div>
          <div className="flex shrink-0 rounded-full border border-white/15 p-0.5 text-xs" role="group" aria-label="Idioma / Language">
            {(["pt-BR", "en"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setLocale(l)} aria-pressed={locale === l} data-testid={`lab-lang-${l}`}
                className={`h-9 min-w-10 rounded-full px-2 font-semibold ${locale === l ? "bg-violet-600 text-white" : "text-zinc-400"}`}>{l === "pt-BR" ? "PT" : "EN"}</button>
            ))}
          </div>
        </header>

        {result && score ? (
          <section data-testid="lab-result" data-accuracy={result.accuracy} data-score={score.score} className="space-y-3 rounded-2xl border border-[#ff2e88]/40 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <h2 className="flex-1 font-semibold text-pink-100">{x.results}</h2>
              <span className="font-display text-4xl text-amber-200">{score.score}</span><RankBadge rank={score.grade} />
            </div>
            <StageBreakdown score={score.score} training={score.training} performance={result} />
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
              {([
                [x.accuracy, `${num(result.accuracy * 100)}%`], [x.combo, result.maxCombo], [x.perfect, result.perfect], [x.good, result.good], [x.miss, result.miss],
                [x.power, num(score.power)], [x.factor, `× ${num(stageFactor(result.accuracy), 3)}`], [x.score, score.score],
              ] as [string, string | number][]).map(([label, value]) => (
                <div key={label}><dt className="text-xs text-zinc-400">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>
              ))}
            </dl>
          </section>
        ) : null}

        <Pick label={x.style} id="style" value={style} onPick={setStyle} options={{ ballad: copy.songs.ballad, dance: copy.songs.dance, hiphop: copy.songs.hiphop }} />
        <Pick label={x.venue} id="venue" value={venue} onPick={setVenue} options={t.venues} note={venue === "street" ? x.shorter : undefined} />
        <Pick label={x.level} id="level" value={level} onPick={setLevel} options={{ easy: t.start.level.easy.name, normal: t.start.level.normal.name }} />
        <Pick label={x.mode} id="mode" value={mode} onPick={setMode} options={{ play: t.start.mode.play.name, auto: t.start.mode.auto.name }} />
        <Pick label={x.performers} id="size" value={size} onPick={setSize} options={{ "1": "1", "2": "2", "3": "3" }} />
        <Pick label={x.killing} id="killing" value={cast.some((c) => c.id === killingId) ? killingId : cast[0].id} onPick={setKillingId} options={Object.fromEntries(cast.map((c) => [c.id, c.name]))} />
        <div>
          <p className="text-xs font-semibold text-[#ff7ab8]">{x.seed}</p>
          <div className="mt-1 flex items-center gap-2">
            <input type="number" inputMode="numeric" data-testid="lab-seed" aria-label={x.seed} value={seed} min={1} onChange={(e) => setSeed(Math.max(1, Math.trunc(Number(e.target.value)) || 1))}
              className="h-11 w-28 rounded-xl border border-white/15 bg-black/40 px-3 text-base tabular-nums" />
            <button type="button" data-testid="lab-shuffle" onClick={() => setSeed(1 + Math.floor(Math.random() * 9999))} className="h-11 rounded-full border border-white/20 px-4 text-sm font-semibold hover:bg-white/10">{x.shuffle}</button>
          </div>
          <p className="mt-1.5 text-sm text-zinc-300">{songCard(locale, style, seed).title} · {Math.round(song.bpm)} BPM · {x.duration}: {x.seconds(Math.round(song.duration))} · {x.notes}: <span data-testid="lab-notes">{notes.length}</span></p>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0814] via-[#0b0814]/90 to-transparent p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button type="button" data-testid="lab-play" onClick={() => setOpen(true)} className="mx-auto block h-12 w-full max-w-[42rem] rounded-full bg-[#ff2e88] text-lg font-semibold hover:bg-[#ff4d9b]">{result ? x.again : x.play}</button>
      </div>
      {open ? (
        <RhythmStage performers={performers} style={style} seed={seed} venue={venue} killing={killing} level={level} mode={mode}
          onBack={() => setOpen(false)} onDone={(p) => { setResult(p); setOpen(false); }} />
      ) : null}
    </main>
  );
}

function Pick<T extends string>({ label, id, value, options, onPick, note }: {
  label: string; id: string; value: T; options: Record<T, string>; onPick: (v: T) => void; note?: string;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-xs font-semibold text-[#ff7ab8]">{label}</p>
      <div className="mt-1 flex flex-wrap gap-2">
        {(Object.keys(options) as T[]).map((k) => (
          <button key={k} type="button" data-testid={`lab-${id}-${k}`} aria-pressed={value === k} onClick={() => onPick(k)}
            className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${value === k ? "border-violet-400 bg-violet-600 text-white" : "border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10"}`}>{options[k]}</button>
        ))}
      </div>
      {note ? <p className="mt-1 text-xs text-zinc-400">{note}</p> : null}
    </div>
  );
}
