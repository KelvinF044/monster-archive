"use client";

import * as m from "motion/react-m";
import { useEffect, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "./backdrops";
import { getLaunchCopy } from "./content/launch-copy";
import { getP4Copy } from "./content/p4-copy";
import { RANKS, dateOf, type GameState, type Rank, type TeacherRole, type Trainee } from "./engine";
import { bestType, evalStageOpen, forecastScore, gradeOf, type EvalPlan, type EvalStage, type EvalType } from "./phase1";
import { isDebuted } from "./launch";
import { judged } from "./plot";
import { bandOf, getPhase1Copy } from "./phase1-copy";
import Confetti from "./fx/Confetti";
import CountUp from "./fx/CountUp";
import MonthSeal from "./fx/MonthSeal";
import Stamp from "./fx/Stamp";
import { getFxUiCopy } from "./fx/ui-copy";
import { getFxCopy } from "./fx-copy";
import { IconEnergy, IconFlame, IconMic, IconMood, IconSkip, IconTrophy } from "./icons";
import { DUR, EASE, SPRING } from "./motion-tokens";
import { expressionOf, type Expression } from "./expressions";
import MoodMarks from "./mood-marks";
import Portrait from "./portrait";
import { RankTag } from "./proposal";
import { getR4Copy } from "./r4-copy";
import EvalStageScreen from "./screens/EvalStageScreen";
import { useSfx } from "./sfx/useSfx";
import { EvalSong, JudgesHall } from "./sheets/road/judges-hall";

const TYPES: EvalType[] = ["vocal", "dance", "rap", "free"];
const JUDGE: Record<EvalType, { look: TeacherRole | "mentor"; name: string }> = {
  vocal: { look: "vocal", name: "Choi Hana" },
  dance: { look: "dance", name: "Lee Dongmin" },
  rap: { look: "rap", name: "Oh Taeyang" },
  free: { look: "mentor", name: "Han Seol" },
};

/** How a grade feels. The middle of the table keeps a straight face. */
const FELT: Record<Rank, Expression> = { SS: "excited", S: "excited", A: "happy", B: "happy", C: "normal", D: "sad" };

const monthName = (game: GameState, locale: Locale) => {
  const d = dateOf(game.day);
  return `${getPhase1Copy(locale).months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

export function EvalSetup({ game, locale, onStart }: { game: GameState; locale: Locale; onStart: (plan: EvalPlan) => void }) {
  const p = getPhase1Copy(locale), song = getP4Copy(locale).evalStage;
  // After the debut only the reserves perform, and it can go on by itself: the agency has other things to do.
  const people = judged(game), reserves = isDebuted(game) ? getLaunchCopy(locale).reserves : null, best = () => Object.fromEntries(people.map((t) => [t.id, bestType(t)]));
  const [types, setTypes] = useState<Record<string, EvalType>>(() => Object.fromEntries(people.map((t) => [t.id, bestType(t)])));
  /** P4: the song before the judges. It lives here until the scores: a reload just asks again. */
  const [singing, setSinging] = useState(false);
  const [stage, setStage] = useState<EvalStage>();
  if (singing) return <EvalStageScreen game={game} locale={locale} onBack={() => setSinging(false)} onDone={(done) => { setStage(done); setSinging(false); }} />;
  const offer = evalStageOpen(game) && !stage;
  return (
    <section data-testid="eval-setup" className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="studio" />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 p-3 lg:p-5">
        <div>
          <h1 className="font-display text-2xl text-violet-100 drop-shadow lg:text-3xl">{reserves ? reserves.title(monthName(game, locale)) : p.setupTitle(monthName(game, locale))}</h1>
          <p className="text-sm text-zinc-200 drop-shadow">{reserves ? reserves.hint : p.setupHint}</p>
        </div>
        <ul className="grid min-h-0 flex-1 content-start gap-2 overflow-y-auto overscroll-contain sm:grid-cols-2 xl:grid-cols-3">
          {people.map((t) => {
            const type = types[t.id];
            const forecast = Math.round(forecastScore(game, t, type));
            return (
              <li key={t.id} data-testid="eval-trainee" data-trainee-id={t.id} className="flex gap-3 rounded-2xl border border-white/15 bg-black/70 p-3">
                <Portrait look={t.look} expression={expressionOf(t)} className="h-20 w-16 shrink-0 rounded-xl bg-violet-500/20" title={t.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{t.name}</p>
                  <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-zinc-400"><IconEnergy size={14} duo={false} className="text-emerald-400" /> {Math.round(t.energy)} · <IconMood size={14} duo={false} className="text-sky-400" /> {Math.round(t.mood)} · {p.expected}: <span className="font-semibold text-zinc-100">{forecast}</span> <RankTag rank={gradeOf(forecast)} /></p>
                  <div className="mt-2 grid grid-cols-4 gap-1" role="group" aria-label={t.name}>
                    {TYPES.map((k) => (
                      <button key={k} type="button" data-testid={`eval-type-${k}`} onClick={() => setTypes({ ...types, [t.id]: k })} aria-pressed={type === k} title={p.typeHint[k]}
                        className={`rounded-lg px-1 py-1 text-xs ${type === k ? "bg-violet-600 font-semibold text-white" : "bg-white/10 text-zinc-300 hover:bg-white/15"}`}>
                        {p.types[k]}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-[0.65rem] text-zinc-500">{p.typeHint[type]}</p>
                </div>
              </li>
            );
          })}
        </ul>
        {offer || stage ? (
          <div data-testid="eval-stage-offer" data-done={stage ? "true" : undefined} className="flex shrink-0 flex-wrap items-center gap-3 rounded-2xl border border-[#ff7ab8]/40 bg-gradient-to-r from-[#3a0f2c]/95 to-[#1c1038]/95 p-3">
            <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ff2e88] text-white"><IconMic size={22} /></span>
            <div className="min-w-0 flex-1 basis-52">
              <p className="font-display text-lg leading-tight text-white">{stage ? song.done : song.title}</p>
              {stage ? (
                <span className="mt-1 flex -space-x-2">{stage.trio.map((id) => { const t = game.trainees.find((x) => x.id === id); return t ? <Portrait key={id} look={t.look} title={t.name} expression="happy" className="h-8 w-8 rounded-full border-2 border-[#2a0f30] bg-violet-500/30" /> : null; })}</span>
              ) : <p className="text-xs text-zinc-200">{song.hint}</p>}
            </div>
            {offer ? (
              <div className="flex w-full gap-2 sm:w-auto">
                <button type="button" data-testid="eval-stage-skip" onClick={() => onStart({ types })} className="h-11 flex-1 whitespace-nowrap rounded-full border border-white/30 px-5 text-sm font-semibold hover:bg-white/10">{song.skip}</button>
                <button type="button" data-testid="eval-stage-go" onClick={() => setSinging(true)} className="h-11 flex-1 whitespace-nowrap rounded-full bg-[#ff2e88] px-5 text-sm font-semibold text-white hover:bg-[#ff4d9b]">{song.go}</button>
              </div>
            ) : <button type="button" data-testid="eval-begin" onClick={() => onStart({ types, stage })} className="h-11 w-full rounded-full bg-violet-600 px-8 font-semibold hover:bg-violet-500 sm:w-auto">{p.begin} ▸</button>}
          </div>
        ) : (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {reserves ? <><p className="min-w-0 flex-1 basis-52 text-xs text-zinc-200">{reserves.autoHint}</p><button type="button" data-testid="eval-auto" onClick={() => onStart({ types: best() })} className="rounded-full border border-white/30 bg-black/50 px-6 py-2.5 font-semibold hover:bg-white/10">{reserves.auto}</button></> : null}
            <button type="button" data-testid="eval-begin" onClick={() => onStart({ types })} className="rounded-full bg-violet-600 px-8 py-2.5 font-semibold hover:bg-violet-500">{p.begin} ▸</button>
          </div>
        )}
      </div>
    </section>
  );
}

/** She waits with her face of the day and reacts when the stamp lands (1 s, after the number has counted). */
function Reaction({ trainee: t, grade, first }: { trainee: Trainee; grade: Rank; first: boolean }) {
  const [told, setTold] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setTold(true), 1000);
    return () => window.clearTimeout(id);
  }, []);
  const face = !told ? expressionOf(t) : first ? "excited" : FELT[grade];
  return (
    <m.span initial={{ x: "85%", opacity: 0 }} animate={{ x: 0, opacity: 1, transition: { duration: 0.6, ease: EASE.out } }} className="relative block aspect-[448/608] h-[min(26dvh,15rem)] lg:h-[min(48dvh,30rem)] short:h-[36dvh]">
      <Portrait look={t.look} crop="full" cutout title={t.name} expression={face} className="h-full w-full drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_80%,transparent)]" />
      {told ? <MoodMarks key={face} look={t.look} expression={face} className="ms-fade" /> : null}
    </m.span>
  );
}

export function EvalResult({ game, locale, onDone }: { game: GameState; locale: Locale; onDone: () => void }) {
  const p = getPhase1Copy(locale);
  const fx = getFxCopy(locale);
  const ui = getFxUiCopy(locale);
  const record = (game.evals ?? [])[0];
  const [shown, setShown] = useState(0);
  const { play } = useSfx();
  const allShown = record ? shown >= record.entries.length : false;
  const [skipped, setSkipped] = useState(false);
  const good = record ? RANKS.indexOf(record.grade) >= RANKS.indexOf("B") : false;

  // The group result is revealed: a cheer for B or better, a softer sound below.
  useEffect(() => {
    if (allShown) play(record && (record.grade === "S" || record.grade === "SS") ? "fanfare" : good ? "evalGood" : "evalBad");
  }, [allShown, good, play, record]);

  // The grade stamp lands 1 s after each reveal (after the number has counted).
  const revealing = record && !allShown ? record.entries[record.entries.length - 1 - shown] : undefined;
  useEffect(() => {
    if (!revealing || skipped) return;
    const id = window.setTimeout(() => {
      if (revealing.grade === "S" || revealing.grade === "SS") play("rankHigh");
    }, 1000);
    return () => window.clearTimeout(id);
  }, [revealing, skipped, play]);

  if (!record) return null;
  const entries = [...record.entries].reverse(); // reveal from last place to first
  // Trainee of the month: the official id once the rules store it, else first place (same person).
  const topId = (record as { traineeOfMonthId?: string }).traineeOfMonthId ?? record.entries.find((e) => e.place === 1)?.traineeId;
  const top = game.trainees.find((t) => t.id === topId);
  const monthTitle = getR4Copy(locale).traineeOfMonthTitle;
  const current = !allShown ? entries[shown] : null;
  const ct = current ? game.trainees.find((t) => t.id === current.traineeId) : null;

  return (
    <section data-testid="eval-result" className="relative flex min-h-0 flex-1 flex-col">
      <JudgesHall gold={allShown || current?.place === 1} />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 p-3 lg:flex-row lg:p-5">
        {/* Ranking board */}
        <div className="flex min-h-0 flex-col rounded-2xl border-2 border-white/30 bg-[#120a26]/90 p-3 max-lg:max-h-[36%] lg:w-[25rem] lg:shrink-0">
          <h1 className="font-display text-xl text-violet-100">{p.resultTitle(monthName(game, locale))}</h1>
          <ol className="mt-2 min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain">
            {record.entries.map((e) => {
              const t = game.trainees.find((x) => x.id === e.traineeId);
              const visible = entries.indexOf(e) < shown;
              const move = e.prevPlace ? e.prevPlace - e.place : null;
              return (
                <m.li key={e.traineeId} data-testid="eval-rank-entry" data-place={e.place} layout="position" animate={{ opacity: visible ? 1 : 0.4, scale: 1 }} transition={SPRING.layout}
                  className={`flex items-center gap-2 rounded-xl px-2 py-1.5 ${visible ? (e.place === 1 ? "bg-amber-400/15" : "bg-white/5") : "bg-white/5"}`}>
                  <span className="w-8 text-center font-display text-lg text-amber-200">{p.place(e.place)}</span>
                  {t && visible ? <Portrait look={t.look} expression={e.place === 1 ? "excited" : FELT[e.grade]} className="h-9 w-9 shrink-0 rounded-full bg-violet-500/20" title={t.name} /> : <span className="h-9 w-9 shrink-0 rounded-full bg-white/10" />}
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                    <span className="w-full truncate text-sm">{visible ? t?.name : "???"}</span>
                    {visible && e.traineeId === topId ? <MonthSeal title={monthTitle} testId="eval-trainee-of-month" className="max-sm:w-[1.35rem] max-sm:pr-0" /> : null}
                  </span>
                  {visible ? (
                    <>
                      <span className={`text-xs text-zinc-300 ${e.traineeId === topId ? "max-sm:hidden" : ""}`}>{p.types[e.type]}</span>
                      <span className="w-7 text-right font-semibold tabular-nums">{e.score}</span>
                      <RankTag rank={e.grade} />
                      <span className={`w-9 text-right text-xs ${move === null ? "text-zinc-500" : move > 0 ? "text-emerald-300" : move < 0 ? "text-orange-300" : "text-zinc-400"}`}>
                        {move === null ? p.newEntry : move > 0 ? `▲${move}` : move < 0 ? `▼${-move}` : "="}
                      </span>
                    </>
                  ) : null}
                </m.li>
              );
            })}
          </ol>
          {allShown ? (
            <div data-testid="eval-summary" data-grade={record.grade} className="mt-2 rounded-xl bg-violet-950/60 p-2 text-sm">
              <p className="flex items-center justify-between"><span className="text-zinc-300">{p.groupAverage}</span><span className="flex items-center gap-2 font-semibold"><CountUp value={record.average} instant={skipped} duration={1} /> <RankTag rank={record.grade} /></span></p>
              <p className="mt-1 text-xs text-zinc-300">{p.prize(record.fame, record.fans)}</p>
            </div>
          ) : null}
        </div>

        {/* Stage: one trainee at a time, with the judge's comment */}
        <div className="relative flex min-h-0 flex-1 flex-col items-center justify-end gap-3">
          {/* On a phone the song has its moment first and at the end; in between, the space belongs to whoever is called. */}
          <div className={`w-full justify-center lg:mb-auto lg:flex ${shown === 0 || allShown ? "flex" : "hidden"}`}><EvalSong record={record} game={game} locale={locale} /></div>
          {current && ct && (current.grade === "S" || current.grade === "SS") && !skipped ? <Confetti key={`c-${current.traineeId}`} light delay={0.8} /> : null}
          {current && ct ? (
            <>
              <div className={`-mb-5 items-end gap-2 lg:-mb-8 lg:flex ${record.stage && shown === 0 ? "hidden" : "flex"}`}>
                <Reaction key={ct.id} trainee={ct} grade={current.grade} first={current.place === 1} />
              </div>
              <m.button key={current.traineeId} type="button" data-testid="eval-reveal-next" onClick={() => setShown(shown + 1)}
                initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.panel, ease: EASE.out } }}
                className="relative w-full max-w-[40rem] rounded-2xl border-2 border-white/40 bg-[#120a26]/93 p-4 text-left hover:border-[#ff9fcb]">
                <p className="flex items-center gap-2 text-sm font-bold text-[#ff9fcb]">
                  {p.place(current.place)} · {ct.name} · {p.types[current.type]} <span className="ml-auto font-display text-3xl normal-case tracking-normal text-amber-200"><CountUp value={current.score} instant={skipped} duration={0.8} delay={0.15} /></span>
                  <m.span initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: { ...SPRING.pop, delay: 1 } }} className="inline-flex origin-center"><RankTag rank={current.grade} /></m.span>
                </p>
                <div className="mt-2 flex items-start gap-3">
                  <Portrait look={JUDGE[current.type].look} className="h-16 w-16 shrink-0 rounded-full border-[3px] border-white bg-violet-500/40 lg:h-20 lg:w-20" title={JUDGE[current.type].name} />
                  <p className="text-sm leading-relaxed text-zinc-100 lg:text-base"><b className="text-violet-200">{JUDGE[current.type].name}:</b> {p.comments[bandOf(current.score)][current.line % p.comments.high.length].replaceAll("{n}", ct.name)}</p>
                </div>
                <m.p initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 1.1, duration: DUR.panel } }} className="mt-2 text-right text-xs italic text-[#ffb3d6]">
                  {fx.judgeSignature[current.type][bandOf(current.score)]} — {JUDGE[current.type].name}
                </m.p>
                {current.traineeId === topId ? (
                  <div className="mt-2 flex justify-center"><Stamp tone="gold" rotate={-5} delay={1.3} instant={skipped} testId="eval-month-stamp">{monthTitle}</Stamp></div>
                ) : null}
                {current.place === 1 ? <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-200"><IconTrophy size={14} duo={false} />{p.pressure}</p> : null}
                {current.place === record.entries.length && record.entries.length >= 3 ? <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-200"><IconFlame size={14} duo={false} />{p.drive}</p> : null}
                <p className="mt-2 text-right text-xs text-zinc-400">{shown + 1}/{entries.length} ▸</p>
              </m.button>
              <button type="button" data-testid="eval-skip" onClick={() => { setSkipped(true); setShown(entries.length); }}
                className="flex min-h-11 items-center gap-2 rounded-full border border-white/50 bg-black/75 px-5 text-sm text-zinc-100 hover:bg-white/10">
                <IconSkip size={16} duo={false} />{ui.skipEval}
              </button>
            </>
          ) : (
            <>
              {record.grade === "S" || record.grade === "SS" ? <Confetti key="group" delay={0.5} /> : null}
              {top ? (
                <m.div data-testid="eval-month-winner" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1, transition: { ...SPRING.pop, delay: skipped ? 0 : 0.2 } }}
                  className="relative flex flex-col items-center">
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-6 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(251,191,36,0.4),transparent)]" />
                  <Portrait look={top.look} crop="full" cutout title={top.name} expression="excited"
                    className={`relative aspect-[336/456] ${record.stage ? "h-[17dvh]" : "h-[min(24dvh,12rem)]"} w-auto lg:h-[min(44dvh,26rem)] !object-contain drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_78%,transparent)]`} />
                  <span className="relative -mt-4 flex flex-col items-center gap-1">
                    <MonthSeal title={monthTitle} size="md" />
                    <span className="font-display text-lg text-amber-100 drop-shadow">{top.name}</span>
                  </span>
                </m.div>
              ) : null}
              <m.div data-testid="eval-verdict" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.panel * 1.5, ease: EASE.out } }}
                className="flex w-full max-w-[40rem] items-center gap-3 rounded-2xl border-2 border-amber-300/60 bg-[#120a26]/93 p-4">
                <Portrait look="mentor" className="h-14 w-14 shrink-0 rounded-full bg-violet-500/20" title="Han Seol" />
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#ff7ab8]">{ui.verdict} · Han Seol</p>
                  <p className="text-base leading-snug text-zinc-50">{fx.evalVerdict[record.grade]}</p>
                </div>
                <span className="ml-auto"><RankTag rank={record.grade} /></span>
              </m.div>
              <button type="button" data-testid="eval-back" onClick={onDone} className="min-h-14 rounded-full bg-[#e01b74] px-9 text-lg font-extrabold text-white shadow-[0_0.5rem_1.6rem_rgba(255,46,136,0.5)] hover:bg-[#f0338a]">{p.back}</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
