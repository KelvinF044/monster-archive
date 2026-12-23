import { useState, type CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../../content/p4-copy";
import { FINAL_COMMENTS, getP5Copy } from "../../content/p5-copy";
import type { GameState, TeacherRole, Trainee } from "../../engine";
import { expressionOf } from "../../expressions";
import { FINAL_BAR, FINAL_TYPES, FINAL_WEIGHT, finalBar, finalForecast, finalHarmony, finalOutlook, finalType, runFinal } from "../../final";
import { IconDance, IconEnergy, IconMic, IconMood, IconRap, IconSkip, IconSparkle, IconTrainees, IconVan, IconVocal, type IconComponent } from "../../icons";
import { stageScore } from "../../phase0";
import { gradeOf, type EvalType } from "../../phase1";
import { getPhase1Copy } from "../../phase1-copy";
import Portrait from "../../portrait";
import { RankTag } from "../../proposal";
import { fanTones, songMembers } from "../../road";
import { givenName } from "../../stage/cast";
import { newTally, performanceOf } from "../../stage/judge";
import { ownSongView } from "../../stage/own-song";
import { getP5StageCopy } from "../../stage/p5-stage-copy";
import type { SongPart, SongRole } from "../../stage/RhythmStage";
import SingleCover from "../../stage/SingleCover";
import StageFlow from "../../stage/StageFlow";
import type { StagePerformance } from "../../stage/contract";
import StageRoom from "../StageRoom";

const ROLES: SongRole[] = ["verse", "chorus", "killing"];
const TYPE_ICON: Record<EvalType, IconComponent> = { vocal: IconVocal, dance: IconDance, rap: IconRap, free: IconSparkle };
const JUDGE: Record<EvalType, { look: TeacherRole | "mentor"; name: string }> = {
  vocal: { look: "vocal", name: "Choi Hana" }, dance: { look: "dance", name: "Lee Dongmin" }, rap: { look: "rap", name: "Oh Taeyang" }, free: { look: "mentor", name: "Han Seol" },
};
/** The debut line on the scale of the scores (gradeOf). */
const LINE = 42;

/**
 * The night of the final evaluation (step "final-setup"), in two acts: what each one does alone in front of the panel,
 * and who sings the group's song. Then the Stage, or nobody's hands but theirs (automatic). Nothing is written in the
 * save before the last note: leaving or reloading comes back here with the same people and the same forecast.
 */
export default function FinalSetupScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const c = getP5Copy(locale).final, x = getP5StageCopy(locale).setup, own = ownSongView(game, locale);
  const [act, setAct] = useState<"solo" | "song">("solo");
  const [types, setTypes] = useState<Record<string, EvalType>>(() => Object.fromEntries(game.trainees.map((t) => [t.id, finalType(game, t)])));
  const [focus, setFocus] = useState<string | undefined>(game.trainees[0]?.id);
  const [trio, setTrio] = useState<string[]>(() => songMembers(game).map((t) => t.id));
  const [part, setPart] = useState(0);
  const [onStage, setOnStage] = useState(false);
  const singers = trio.flatMap((id) => game.trainees.find((t) => t.id === id) ?? []), soloist = game.trainees.find((t) => t.id === focus) ?? game.trainees[0];
  // save.ts sends a night without a song back to the agency; this is only for the types.
  if (!own || !soloist || !singers.length) return null;

  const labels = getP4Copy(locale).studio.voices;
  const parts: SongPart[] = singers.map((t, i) => ({ id: t.id, role: ROLES[i], label: labels[i] }));
  const outlook = finalOutlook(game, types, trio);
  const strongest = [...game.trainees].sort((a, b) => stageScore(b, own.style) - stageScore(a, own.style)).slice(0, trio.length).map((t) => t.id);
  const recorded = songMembers(game).map((t) => t.id);
  const same = (ids: string[]) => ids.every((id) => trio.includes(id));
  const finish = (performance: StagePerformance, killing?: string) => setGame(runFinal(game, { types, trio, performance, killing: killing ?? trio[trio.length - 1] }, FINAL_COMMENTS));
  /** Gives the open part to her. If she had another one, the two change places. */
  const give = (id: string) => {
    const had = trio.indexOf(id);
    setTrio(trio.map((other, i) => (i === part ? id : i === had ? trio[part] : other)));
    if (had < 0) setPart((part + 1) % trio.length);
  };
  const pick = (t: Trainee, type: EvalType) => { setFocus(t.id); setTypes({ ...types, [t.id]: type }); };
  const someoneCame = game.trainees.some((t) => t.activity.kind === "job");

  return (
    <StageRoom venue="hall" style={own.style} lights={!onStage} testId="final-setup">
      <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* The hall: whoever is in the light now. */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden max-lg:max-h-[38%]">
          <header className="ms-rise relative z-20 flex items-start gap-3 px-3 pt-2 lg:px-8 lg:pt-6">
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl leading-tight text-white drop-shadow-lg lg:text-5xl">{c.title}</h1>
              <p className="mt-1 hidden max-w-2xl text-sm text-zinc-100 drop-shadow lg:block lg:text-base">{c.hint}</p>
            </div>
            <Judges type={act === "solo" ? types[soloist.id] : null} label={x.judge} />
          </header>
          <div className="relative mt-1 min-h-24 flex-1">
            <i aria-hidden="true" className="ms-floor" />
            {act === "solo" ? <Soloist key={soloist.id} game={game} trainee={soloist} type={types[soloist.id]} locale={locale} />
              : (
                <ul className="absolute inset-0 flex items-end justify-center px-2 lg:px-6">
                  {/* Left, center, right: the same places as on the Stage. */}
                  {(singers.length === 3 ? [0, 2, 1] : singers.map((_, i) => i)).map((i) => <Singer key={parts[i].role} trainee={singers[i]} part={parts[i]} open={part === i} onOpen={() => setPart(i)} />)}
                </ul>
              )}
            <i aria-hidden="true" className="ms-floor-edge" />
          </div>
        </div>

        {/* The table of the panel. */}
        <div className="flex min-h-0 flex-col border-t border-white/10 bg-[#0d0817]/88 max-lg:flex-1 lg:w-[31rem] lg:shrink-0 lg:border-l lg:border-t-0">
          <div role="tablist" aria-label={c.title} className="grid shrink-0 grid-cols-2 gap-1.5 p-2 lg:px-4 lg:pt-4">
            {(["solo", "song"] as const).map((id, i) => (
              <button key={id} type="button" role="tab" aria-selected={act === id} data-testid={`final-act-${id}`} onClick={() => setAct(id)}
                className={`flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl text-sm font-semibold lg:h-12 lg:text-base ${act === id ? "bg-gradient-to-r from-[#ff2e88] to-[#8b3dff] text-white" : "bg-white/10 text-zinc-200 hover:bg-white/15"}`}>
                <b className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs ${act === id ? "bg-white text-[#a3125a]" : "bg-white/15"}`}>{i + 1}</b><span className="truncate">{x.acts[id]}</span>
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2 lg:px-4">
            {act === "solo" ? (
              <>
                <p className="px-1 pb-2 text-xs text-zinc-200 lg:text-sm">{x.soloHint}{someoneCame ? <span className="block text-amber-200">{x.fromJobHint}</span> : null}</p>
                <ul className="grid gap-1.5">
                  {game.trainees.map((t) => <SoloRow key={t.id} game={game} trainee={t} type={types[t.id]} on={t.id === soloist.id} locale={locale} onFocus={() => setFocus(t.id)} onPick={(type) => pick(t, type)} />)}
                </ul>
              </>
            ) : (
              <>
                <figure className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-2.5">
                  <SingleCover genre={own.style} theme={own.theme} title={own.title} group={own.group} faces={own.faces} className="w-20 shrink-0 rounded-xl shadow-[0_0_2rem_-0.4rem_var(--ms-c1)] lg:w-28" />
                  <figcaption className="min-w-0">
                    <b className="block text-balance font-display text-lg font-normal leading-tight text-white lg:text-2xl">{own.title}</b>
                    <span className="mt-0.5 block text-xs italic text-amber-200 lg:text-sm">“{own.chorus[3]}”</span>
                    <span className="mt-1 block text-xs text-zinc-200">{c.songHint}</span>
                  </figcaption>
                </figure>
                <p className="px-1 pb-1.5 pt-2.5 text-xs text-zinc-200 lg:text-sm">{x.partHint}</p>
                <div role="group" aria-label={x.acts.song} className="grid grid-cols-3 gap-1.5">
                  {parts.map((p, i) => (
                    <button key={p.role} type="button" data-testid={`final-part-${p.role}`} data-trainee-id={p.id} aria-pressed={part === i} onClick={() => setPart(i)}
                      className={`min-w-0 rounded-xl border px-2 py-1.5 text-center text-xs ${part === i ? "border-[#ff7ab8] bg-[#ff2e88]/30 text-white" : "border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10"}`}>
                      <span className={`block truncate ${p.role === "killing" ? "text-amber-200" : ""}`}>{p.label}</span><b className="block truncate text-sm">{givenName(singers[i])}</b>
                    </button>
                  ))}
                </div>
                <ul className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-5">
                  {[...game.trainees].sort((a, b) => stageScore(b, own.style) - stageScore(a, own.style)).map((t) => {
                    const has = trio.indexOf(t.id);
                    return (
                      <li key={t.id}>
                        <button type="button" data-testid={`final-sing-${t.id}`} aria-pressed={has >= 0} onClick={() => give(t.id)} title={t.name}
                          className={`relative flex w-full min-w-0 flex-col items-center rounded-xl border p-1 text-xs ${has >= 0 ? "border-[#ff7ab8] bg-[#ff2e88]/20" : "border-white/10 bg-white/5 hover:bg-white/10"}`}>
                          <Portrait look={t.look} title={t.name} expression={expressionOf(t)} className="h-14 w-full rounded-lg bg-violet-500/20" />
                          <span className="mt-0.5 max-w-full truncate font-semibold text-white">{givenName(t)}</span>
                          <span className="flex items-center gap-1 tabular-nums text-zinc-200"><IconMic size={12} duo={false} />{Math.round(stageScore(t, own.style))}</span>
                          {has >= 0 ? <span className="absolute left-1 top-1 rounded-full bg-[#ff2e88] px-1.5 text-[0.65rem] font-bold text-white">{has + 1}</span> : null}
                          {t.activity.kind === "job" ? <IconVan size={16} duo={false} className="absolute right-1 top-1 text-amber-200" /> : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs font-semibold">
                  <button type="button" data-testid="final-recorded" disabled={same(recorded)} onClick={() => { setTrio(recorded); setPart(0); }} className="min-h-10 rounded-full border border-white/25 px-2 enabled:hover:bg-white/10 disabled:opacity-45">{x.recorded}</button>
                  <button type="button" data-testid="final-strongest" disabled={same(strongest)} onClick={() => { setTrio(strongest); setPart(0); }} className="min-h-10 rounded-full border border-white/25 px-2 enabled:hover:bg-white/10 disabled:opacity-45">{x.strongest}</button>
                </div>
              </>
            )}
          </div>

          <footer className="shrink-0 border-t border-white/10 bg-black/45 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2 lg:px-4 lg:pb-4">
            <Outlook {...outlook} x={x} />
            <p className="mt-1.5 text-[0.7rem] leading-snug text-zinc-300 lg:text-xs">{finalBar(game) < FINAL_BAR ? x.again(FINAL_BAR - finalBar(game)) : x.bar}{finalHarmony(game) >= 1 ? <span className="max-lg:hidden"> {x.harmony(`+${finalHarmony(game).toLocaleString(locale)}`)}</span> : null}</p>
            <div className="mt-2 flex gap-2">
              <button type="button" data-testid="final-auto" title={x.autoHint} onClick={() => finish(performanceOf(newTally(), "auto", "easy"))}
                className="flex h-12 min-w-0 items-center justify-center gap-1.5 rounded-full border border-white/30 px-3 text-sm font-semibold hover:bg-white/10 lg:px-5"><IconSkip size={16} duo={false} className="shrink-0" /><span className="truncate">{x.auto}</span></button>
              <button type="button" data-testid="final-go" onClick={() => setOnStage(true)}
                className="ms-ready flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#ff2e88] font-semibold text-white hover:bg-[#ff4d9b]"><IconMic size={18} className="shrink-0" /><span className="truncate">{c.go}</span></button>
            </div>
          </footer>
        </div>
      </div>
      {onStage ? (
        <StageFlow trainees={singers} style={own.style} seed={own.seed} venue="hall" own={own} sticks={fanTones(game)} parts={parts} onBack={() => setOnStage(false)} onDone={finish} />
      ) : null}
    </StageRoom>
  );
}

/** The four at the table. The one who knows the subject of the solo is in the light. */
function Judges({ type, label }: { type: EvalType | null; label: string }) {
  return (
    <ul aria-label={label} className="flex shrink-0 -space-x-2 rounded-full bg-black/55 p-1 lg:p-1.5">
      {FINAL_TYPES.map((k) => (
        <li key={k} data-on={type === null || type === k ? "" : undefined} title={JUDGE[k].name} className={`rounded-full border-2 transition ${type === null ? "border-white/60" : type === k ? "z-10 scale-110 border-amber-300 shadow-[0_0_1rem_rgba(252,211,77,0.7)]" : "border-white/25 opacity-55"}`}>
          <Portrait look={JUDGE[k].look} title={JUDGE[k].name} className="h-9 w-9 rounded-full bg-violet-500/40 lg:h-14 lg:w-14" />
        </li>
      ))}
    </ul>
  );
}

/** Act 1: she is alone on the mark. */
function Soloist({ game, trainee: t, type, locale }: { game: GameState; trainee: Trainee; type: EvalType; locale: Locale }) {
  const p = getPhase1Copy(locale), x = getP5StageCopy(locale).setup, forecast = Math.round(finalForecast(game, t, type)), Icon = TYPE_ICON[type];
  return (
    <div data-testid="final-soloist" data-trainee-id={t.id} className="ms-fade absolute inset-0 flex items-end justify-center">
      <span className="relative flex h-full w-[60%] max-w-[34rem] items-end justify-center lg:w-[52%]">
        <i aria-hidden="true" data-on="" className="ms-mark" />
        <span className="ms-live-sing flex h-full items-end" style={{ "--k": 1 } as CSSProperties}>
          <Portrait look={t.look} crop="full" cutout title={t.name} expression={expressionOf(t)} className="ms-rimlight aspect-[448/608] h-full max-w-none" />
        </span>
      </span>
      <div className="absolute bottom-2 left-2 z-20 max-w-[46%] rounded-2xl border border-white/20 bg-black/75 px-3 py-1.5 lg:bottom-6 lg:left-8 lg:max-w-[15rem] lg:px-5 lg:py-3">
        <b className="block truncate font-display text-lg font-normal leading-tight text-white lg:text-3xl">{givenName(t)}</b>
        <span className="flex items-center gap-1.5 text-xs text-[#ffb3d6] lg:text-base"><Icon size={16} className="shrink-0" />{p.types[type]}</span>
        <span className="hidden text-xs text-zinc-300 lg:block">{p.typeHint[type]}</span>
        {t.activity.kind === "job" ? <span className="mt-0.5 flex items-center gap-1 text-[0.7rem] text-amber-200"><IconVan size={13} duo={false} className="shrink-0" />{x.fromJob}</span> : null}
      </div>
      <div className="absolute bottom-2 right-2 z-20 rounded-2xl border border-amber-200/50 bg-[#2a1a08]/90 px-3 py-1.5 text-center lg:bottom-6 lg:right-8 lg:px-5 lg:py-3">
        <span className="block text-[0.7rem] text-amber-100 lg:text-sm">{x.forecast}</span>
        <span className="flex items-center justify-center gap-1.5 font-display text-2xl leading-none text-white lg:text-5xl">{forecast}<RankTag rank={gradeOf(forecast)} /></span>
      </div>
    </div>
  );
}

function SoloRow({ game, trainee: t, type, on, locale, onFocus, onPick }: { game: GameState; trainee: Trainee; type: EvalType; on: boolean; locale: Locale; onFocus: () => void; onPick: (type: EvalType) => void }) {
  const p = getPhase1Copy(locale), forecast = Math.round(finalForecast(game, t, type));
  return (
    <li data-testid="final-trainee" data-trainee-id={t.id} className={`flex gap-2.5 rounded-2xl border p-2 ${on ? "border-[#ff7ab8] bg-[#ff2e88]/12" : "border-white/10 bg-white/5"}`}>
      <button type="button" onClick={onFocus} aria-label={t.name} className="shrink-0"><Portrait look={t.look} title={t.name} expression={expressionOf(t)} className="h-16 w-14 rounded-xl bg-violet-500/20" /></button>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5">
          <b className="min-w-0 flex-1 truncate text-sm text-white lg:text-base">{t.name}</b>
          {t.activity.kind === "job" ? <IconVan size={16} duo={false} className="shrink-0 text-amber-200" /> : null}
          <span className="flex shrink-0 items-center gap-1 text-xs tabular-nums text-zinc-200"><IconEnergy size={13} duo={false} className="text-emerald-300" />{Math.round(t.energy)} <IconMood size={13} duo={false} className="text-sky-300" />{Math.round(t.mood)}</span>
          <span className="flex shrink-0 items-center gap-1 text-base font-bold tabular-nums text-white">{forecast}<RankTag rank={gradeOf(forecast)} /></span>
        </p>
        <div role="group" aria-label={t.name} className="mt-1 grid grid-cols-4 gap-1">
          {FINAL_TYPES.map((k) => {
            const Icon = TYPE_ICON[k];
            return (
              <button key={k} type="button" data-testid={`final-type-${k}`} aria-pressed={type === k} title={p.typeHint[k]} onClick={() => onPick(k)}
                className={`flex h-9 min-w-0 items-center justify-center gap-1 rounded-lg text-xs ${type === k ? "bg-violet-600 font-semibold text-white" : "bg-white/10 text-zinc-200 hover:bg-white/15"}`}><Icon size={14} duo={false} className="shrink-0" /><span className="truncate">{p.types[k]}</span></button>
            );
          })}
        </div>
      </div>
    </li>
  );
}

/** Act 2: one of the three, on her mark. The killing part stands in front. */
function Singer({ trainee: t, part, open, onOpen }: { trainee: Trainee; part: SongPart; open: boolean; onOpen: () => void }) {
  const star = part.role === "killing";
  return (
    <li className={`relative flex h-full min-w-0 items-end justify-center ${star ? "z-10 -mx-[3%] w-[40%] max-w-[26rem]" : "w-[34%] max-w-[22rem]"}`}>
      <button type="button" onClick={onOpen} aria-pressed={open} className="absolute inset-0 flex items-end justify-center">
        <i aria-hidden="true" data-on={open ? "" : undefined} className="ms-mark" />
        <span className={`absolute inset-x-0 bottom-0 flex justify-center ${star ? "h-[97%] lg:h-[88%]" : "h-[86%] lg:h-[76%]"}`}>
          <span className="ms-live-idle flex h-full items-end" style={{ "--k": star ? 0.9 : 1.1 } as CSSProperties}>
            <Portrait look={t.look} crop="full" cutout title={t.name} expression={expressionOf(t)} className="ms-rimlight aspect-[448/608] h-full max-w-none" />
          </span>
        </span>
        <span className={`relative z-10 mb-2 flex max-w-full flex-col items-center rounded-2xl border px-3 py-1 text-center text-xs leading-tight ${open ? "border-[#ff7ab8] bg-[#5a0f38]/95 text-white" : star ? "border-amber-200/70 bg-[#2a1a08]/90 text-amber-100" : "border-white/20 bg-black/80 text-white"}`}>
          <span className="flex max-w-full items-center gap-1 text-[0.7rem]">{star ? <IconSparkle size={12} duo={false} className="shrink-0" /> : null}<span className="truncate">{part.label}</span></span>
          <b className="max-w-full truncate text-sm lg:text-base">{givenName(t)}</b>
        </span>
      </button>
    </li>
  );
}

/** The forecast of the night on the scale of the grades, with the debut line. */
function Outlook({ solo, song, average, grade, x }: ReturnType<typeof finalOutlook> & { x: ReturnType<typeof getP5StageCopy>["setup"] }) {
  const ok = average >= LINE, share = (n: number) => `${Math.round(n * 100)}%`;
  return (
    <div data-testid="final-outlook" data-average={average}>
      <p className="flex items-end gap-3 text-xs text-zinc-200">
        <span className="min-w-0"><span className="flex items-center gap-1"><IconTrainees size={13} duo={false} className="shrink-0" /><span className="truncate">{x.soloAverage}</span></span><b className="text-lg tabular-nums leading-none text-white">{solo}</b> <span className="text-zinc-400">{share(FINAL_WEIGHT.solo)}</span></span>
        <span className="min-w-0"><span className="flex items-center gap-1"><IconMic size={13} duo={false} className="shrink-0" /><span className="truncate">{x.song}</span></span><b className="text-lg tabular-nums leading-none text-white">{song}</b> <span className="text-zinc-400">{share(FINAL_WEIGHT.song)}</span></span>
        <span className="ml-auto text-right"><span className="block">{x.average}</span><span className="flex items-center justify-end gap-1.5 font-display text-2xl leading-none text-white">{average}<RankTag rank={grade} /></span></span>
      </p>
      <div className="relative mt-1.5 h-2.5 rounded-full bg-white/15">
        <i className={`ms-power block h-full w-full origin-left rounded-full ${ok ? "bg-gradient-to-r from-[#ff2e88] to-amber-300" : "bg-gradient-to-r from-[#5b6cff] to-[#ff2e88]"}`} style={{ transform: `scaleX(${average / 100})` }} />
        <i aria-hidden="true" className="absolute -inset-y-1 w-0.5 bg-white" style={{ left: `${LINE}%` }} />
      </div>
      <p className="relative mt-0.5 h-4 text-[0.7rem] font-semibold text-white"><span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${LINE}%` }}>{x.line}</span></p>
    </div>
  );
}
