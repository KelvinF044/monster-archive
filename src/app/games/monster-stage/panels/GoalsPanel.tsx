import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../content/debut-copy";
import { getWallCopy } from "../content/fan-wall";
import { debutText } from "../content/debut-news";
import { p2Text } from "../content/p2-copy";
import { getLaunchCopy } from "../content/launch-copy";
import { getMvCopy } from "../content/mv-copy";
import { getPromoCopy } from "../content/promo-copy";
import { getP4Copy } from "../content/p4-copy";
import { finalTip, getP5Copy } from "../content/p5-copy";
import { p4Text } from "../content/p4-news";
import { getTeaserCopy } from "../content/teaser-copy";
import { formatDate } from "../copy";
import { debutGoals, debutTodo, debutWork, isPhase2, type DebutGoal } from "../debut";
import { dateOf, type GameState } from "../engine";
import { expressionOf } from "../expressions";
import { PHASE0_FANS_GOAL, TEAM_GOAL } from "../phase0";
import { finalStatus, debutOf } from "../final";
import { isDebuted, phase2Goals, type Phase2Goal } from "../launch";
import { closingLine, getMeetingLines, meetingLine } from "../hud/meeting-text";
import { meetingOf, meetingOpen } from "../meeting";
import { judged } from "../plot";
import { promoOpen, promoStarted } from "../promo";
import { mvStep } from "../mv";
import { PLACES, countdownOf } from "../teasers";
import { financeText } from "../finance-copy";
import { EVAL_GOAL, TEAM_GOAL_P1, daysToEval, isPhase1, startPhase1 } from "../phase1";
import { getPhase1Copy } from "../phase1-copy";
import { phase2Over } from "../phase2";
import { VIDEO_GOAL, songStep, videosOut } from "../road";
import { WEEKLY_REWARD, WEEKLY_TARGET, getWeeklyCopy, goalOfWeek, isGoalDone } from "../weekly";
import Portrait from "../portrait";
import type { Sheet } from "../sheets/Sheets";
import { getP3ExtraCopy } from "../sheets/p3-extra-copy";
import { givenName } from "../stage/cast";
import { finalCountdown, getP5StageCopy } from "../stage/p5-stage-copy";
import { getStageCopy } from "../stage/stage-copy";
import type { Copy, MoneyFn } from "../ui/shared";
import { IconGoals, IconSparkle } from "../icons";
import PanelFade from "../ui/PanelFade";

/** Goals tab: phase goals, the weekly goal with last week's report, tutorial goals and the log. */
export default function GoalsPanel({ game, setGame, copy, locale, money, onOpen }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; money: MoneyFn; onOpen: (s: Sheet) => void }) {
  const goals = ["teacher", "week", "job"] as const;
  const p1 = getPhase1Copy(locale);
  const wk = getWeeklyCopy(locale);
  const week = game.week ?? { index: 0, start: 0, train: 0, jobs: 0, exhausted: 0 };
  const weekGoal = goalOfWeek(week.index);
  const weekGoalDone = isGoalDone(weekGoal, week);
  const weekCurrent = weekGoal === "train" ? week.train : weekGoal === "jobs" ? week.jobs : week.train;
  const report = game.weekReport ?? null;
  const extra = getP3ExtraCopy(locale);
  const p4 = getP4Copy(locale).road, song = songStep(game), online = Math.min(videosOut(game), VIDEO_GOAL);
  const evalCount = (game.evals ?? []).length, final = finalStatus(game);
  return (
    <PanelFade className="space-y-3">
      {game.phaseDone && !isPhase1(game) ? (
        <button type="button" data-testid="goals-start-phase1" onClick={() => setGame(startPhase1(game))} className="w-full rounded-xl bg-violet-600 p-3 text-sm font-semibold hover:bg-violet-500">{p1.start} ▸</button>
      ) : null}
      {isDebuted(game) ? <Phase2Goals game={game} locale={locale} onOpen={onOpen} /> : isPhase2(game) ? <DebutGoals game={game} locale={locale} onOpen={() => onOpen({ id: "debut" })} /> : null}
      {isPhase1(game) ? (
        <section className="rounded-xl border border-violet-400/30 bg-violet-950/30 p-3">
          <h2 className="font-semibold text-violet-200">{p1.goalsTitle}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {[
              { done: game.trainees.length >= TEAM_GOAL_P1, text: p1.goals.team(game.trainees.length) },
              { done: evalCount >= EVAL_GOAL, text: p1.goals.evals(Math.min(evalCount, EVAL_GOAL)) },
              { id: "song", done: song === "out", text: p1.goals.studio, state: song === "out" ? null : p4.songSteps[song] },
              { id: "videos", done: online >= VIDEO_GOAL, text: `${p1.goals.videos} (${online}/${VIDEO_GOAL})` },
            ].map((g: { id?: string; done: boolean; text: string; state?: string | null }) => (
              <li key={g.text} data-testid={g.id ? `goal-${g.id}` : undefined} data-done={g.done} className="flex items-center gap-2">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${g.done ? "bg-emerald-500 text-black" : "border border-white/30"}`}>{g.done ? "✓" : ""}</span>
                <span className={g.done ? "text-zinc-500 line-through" : ""}>{g.text}{g.state ? <span className="block text-xs text-violet-200/80">{g.state}</span> : null}</span>
              </li>
            ))}
          </ul>
          <FinalGoalCard game={game} locale={locale} label={p1.goals.final} />
          {isDebuted(game) ? <p data-testid="goals-reserves" className="mt-3 text-xs text-amber-200"><IconGoals size={14} duo={false} className="mr-1 inline-block align-[-0.15em]" />{judged(game).length ? getLaunchCopy(locale).reserves.inDays(daysToEval(game)) : getLaunchCopy(locale).reserves.none}</p> : final.ready && !final.passed && final.daysLeft === daysToEval(game) ? null : <p className="mt-3 text-xs text-amber-200"><IconGoals size={14} duo={false} className="mr-1 inline-block align-[-0.15em]" />{p1.evalIn(daysToEval(game))}</p>}
        </section>
      ) : null}
      <section className="rounded-xl border border-amber-300/30 bg-amber-950/20 p-3" data-testid="weekly-goal">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-semibold text-amber-200">{wk.title}</h2>
          <span className="text-xs text-zinc-400">{wk.thisWeek(week.index)} · {Math.max(0, 7 - (game.day - week.start))} d</span>
        </div>
        <p className="mt-2 text-sm">{wk.goal[weekGoal]}</p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-amber-400 transition-all" style={{ width: `${Math.min(100, (weekCurrent / (weekGoal === "jobs" ? WEEKLY_TARGET.jobs : weekGoal === "calm" ? WEEKLY_TARGET.calmTrain : WEEKLY_TARGET.train)) * 100)}%` }} />
        </div>
        <p className="mt-1 text-xs text-zinc-300">{wk.progress[weekGoal](weekCurrent)} {weekGoalDone ? "✓" : ""}</p>
        <p className="mt-1 text-xs text-zinc-400">{wk.reward(WEEKLY_REWARD[weekGoal].fans, WEEKLY_REWARD[weekGoal].fame)}</p>
        {report ? (
          <div className="mt-3 rounded-lg border border-white/10 bg-black/20 p-2 text-xs">
            <p className="font-semibold text-zinc-200">{wk.lastWeek}: {report.done ? wk.done : wk.missed}</p>
            <p className="mt-1 text-zinc-400">{wk.goal[report.goal]}</p>
            <p className="mt-1 text-zinc-400">{wk.stats(report.train, report.jobs, report.exhausted)}</p>
            <p className="mt-1 text-zinc-300">{wk.reward(report.fans, report.fame)}</p>
            {/* How the week left them: a face says it before the numbers. */}
            {game.trainees.length ? (
              <ul data-testid="week-faces" className="mt-2 flex flex-wrap gap-1.5">
                {game.trainees.map((t) => (
                  <li key={t.id} title={`${t.name}: ${extra.mood[expressionOf(t)]}`} className="flex w-11 flex-col items-center gap-0.5">
                    <Portrait look={t.look} title={t.name} expression={expressionOf(t)} className="h-10 w-10 rounded-full border border-white/25 bg-violet-300/25" />
                    <span className="w-full truncate text-center text-[0.65rem] leading-tight text-zinc-300">{givenName(t)}</span><span className="sr-only">{extra.mood[expressionOf(t)]}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <p className="mt-3 text-xs text-zinc-400">{wk.none}</p>
        )}
      </section>
      <section className="rounded-xl border border-white/10 bg-white/5 p-3">
        <h2 className="font-semibold text-violet-200">{copy.goalsTitle}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {goals.map((g) => (
            <li key={g} className="flex items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${game.objectives[g] ? "bg-emerald-500 text-black" : "border border-white/30"}`}>{game.objectives[g] ? "✓" : ""}</span>
              <span className={game.objectives[g] ? "text-zinc-500 line-through" : ""}>{copy.goals[g]}</span>
            </li>
          ))}
          {[
            { done: game.trainees.length >= TEAM_GOAL, text: `${copy.goalTeam(TEAM_GOAL)} (${game.trainees.length}/${TEAM_GOAL})` },
            { done: game.fans >= PHASE0_FANS_GOAL, text: `${copy.goalFans(PHASE0_FANS_GOAL.toLocaleString(locale))} (${game.fans.toLocaleString(locale)}/${PHASE0_FANS_GOAL.toLocaleString(locale)})` },
            { done: game.seen.includes("showcase"), text: copy.goalShowcase },
          ].map((g) => (
            <li key={g.text} className="flex items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${g.done ? "bg-emerald-500 text-black" : "border border-white/30"}`}>{g.done ? "✓" : ""}</span>
              <span className={g.done ? "text-zinc-500 line-through" : ""}>{g.text}</span>
            </li>
          ))}
          <li className="flex items-center gap-2">
            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${game.phaseDone ? "bg-emerald-500 text-black" : "border border-white/30"}`}>{game.phaseDone ? "✓" : ""}</span>
            <span className={game.phaseDone ? "text-zinc-500 line-through" : ""}>{copy.goalYearEnd}</span>
          </li>
        </ul>
        <p className="mt-4 text-sm text-zinc-300">{copy.groupProgress(game.trainees.length)}</p>
      </section>
      <section className="rounded-xl border border-white/10 bg-white/5 p-3">
        <h2 className="font-semibold text-violet-200">{copy.logTitle}</h2>
        <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto text-xs text-zinc-400">
          {game.log.slice(0, 40).map((entry, i) => {
            const fn = copy.log[entry.key as keyof typeof copy.log] as (v: Record<string, string | number>, m: MoneyFn) => string;
            return <li key={i}><span className="text-zinc-500">{formatDate(dateOf(entry.day), locale)}</span> · {entry.key === "logStreet" ? getStageCopy(locale).street.log(String(entry.vars?.grade), Number(entry.vars?.fans)) : (entry.vars?.chart !== undefined ? debutText(locale, entry, money) : null) ?? financeText(locale, entry, money) ?? p2Text(locale, entry, money) ?? p4Text(locale, entry, money) ?? debutText(locale, entry, money) ?? (fn ? fn(entry.vars ?? {}, money) : entry.key)}</li>;
          })}
        </ul>
      </section>
    </PanelFade>
  );
}

/** Fase 2: what the debut still needs, and the door to the room. */
function DebutGoals({ game, locale, onOpen }: { game: GameState; locale: Locale; onOpen: () => void }) {
  const c = getDebutCopy(locale), mv = getMvCopy(locale), t = getTeaserCopy(locale), { concept, single, best, video } = debutWork(game), left = single ? single.readyDay - game.day : 0, todo = debutTodo(game);
  const { plan, posted, closed } = countdownOf(game), step = mvStep(game), placed = PLACES.filter((_, i) => plan[i] || posted.some((p) => p.place === i)).length;
  const text: Record<DebutGoal, string> = { concept: c.room.pieces.concept, single: c.single.title, video: c.room.pieces.video, countdown: t.title, rehearsal: c.rehearsal.title };
  const state: Record<DebutGoal, string | null> = {
    video: step === "single" ? mv.wall.locked : step === "free" ? mv.wall.free : step === "editing" ? mv.studio.editing(video!.readyDay - game.day) : video!.watched ? `${mv.premiere.score}: ${video!.score} (${video!.grade})` : mv.wall.ready,
    countdown: closed ? t.over : placed ? `${placed}/${PLACES.length}` : null,
    concept: concept ? c.concept.list[concept].name : c.room.empty.concept, single: single ? (left > 0 ? c.room.recording(left) : c.room.ready) : c.room.empty.single,
    rehearsal: best ? `${c.rehearsal.best}: ${best.score} (${best.grade})` : null,
  };
  return (
    <section data-testid="goals-debut" className="rounded-xl border border-[#ff7ab8]/40 bg-gradient-to-br from-[#ff2e88]/15 to-violet-600/15 p-3">
      <div className="flex items-baseline justify-between gap-2"><h2 className="font-semibold text-pink-200">{c.room.title}</h2><span className="text-xs font-semibold text-amber-200">{finalCountdown(game, locale)}</span></div>
      <ul className="mt-3 space-y-2 text-sm">
        {debutGoals(game).map(({ id, done }) => (
          <li key={id} data-testid={`goal-debut-${id}`} data-done={done} className="flex items-center gap-2">
            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${done ? "bg-emerald-500 text-black" : "border border-white/30"}`}>{done ? "✓" : ""}</span>
            <span className="min-w-0"><span className={done ? "text-zinc-400 line-through" : ""}>{text[id]}</span>{state[id] ? <span className="block text-xs text-pink-100/90">{state[id]}</span> : null}</span>
          </li>
        ))}
      </ul>
      <button type="button" data-testid="goals-debut-open" onClick={onOpen} className={`mt-3 h-11 w-full rounded-full text-sm font-semibold ${todo ? "bg-[#e01b74] text-white hover:bg-[#f0338a]" : "border border-white/25 hover:bg-white/10"}`}>{c.room.open} ▸</button>
    </section>
  );
}

/** After the debut: the four goals of Fase 2, what is missing and when the story ends, and the doors to the meeting, to the agenda and to the wall. */
function Phase2Goals({ game, locale, onOpen }: { game: GameState; locale: Locale; onOpen: (s: Sheet) => void }) {
  const c = getLaunchCopy(locale).phase2, m = getMeetingLines(locale), plan = meetingOpen(game), booked = meetingOf(game)?.booked, close = closingLine(game, locale), soon = meetingLine(game, locale), n = (x: number) => x.toLocaleString(locale);
  const text = (id: Phase2Goal, current: number, of: number) => (id === "stages" ? c.goals.stages(current, of) : id === "fans" ? c.goals.fans(n(current), n(of)) : c.goals[id]);
  return (
    <section data-testid="goals-phase2" className="rounded-xl border border-[#ff7ab8]/40 bg-gradient-to-br from-[#ff2e88]/15 to-violet-600/15 p-3">
      <h2 className="font-semibold text-pink-200">{c.title}</h2>
      <ul className="mt-3 space-y-2.5 text-sm">
        {phase2Goals(game).map(({ id, done, current, target }) => (
          <li key={id} data-testid={`goal-phase2-${id}`} data-done={done} className="flex items-start gap-2">
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${done ? "bg-emerald-500 text-black" : "border border-white/30"}`}>{done ? "✓" : ""}</span>
            <span className="min-w-0 flex-1">
              <span className={done ? "text-zinc-400 line-through" : ""}>{text(id, current, target)}</span>
              {target > 1 && !done ? <span aria-hidden="true" className="mt-1 block h-1.5 overflow-hidden rounded-full bg-black/40"><i className="block h-full rounded-full bg-[#ff5fa2]" style={{ width: `${(current / target) * 100}%` }} /></span> : null}
              {id === "meeting" && soon ? <span data-testid="goals-meeting-line" className="mt-0.5 block text-xs text-amber-200">{soon}</span> : null}
            </span>
          </li>
        ))}
      </ul>
      {close ? <p data-testid="goals-phase2-close" data-over={phase2Over(game) !== null} className="mt-3 rounded-lg border border-amber-200/30 bg-amber-300/10 px-2.5 py-2 text-xs leading-relaxed text-amber-100">{close}</p> : null}
      {plan ? <button type="button" data-testid="goals-meeting-open" onClick={() => onOpen({ id: "meeting" })} className={`mt-3 h-11 w-full rounded-full text-sm font-semibold ${booked ? "border border-white/25 hover:bg-white/10" : "bg-[#d81b78] text-white hover:bg-[#ec2f8b]"}`}>{booked ? m.goal.see : m.goal.open} ▸</button> : null}
      {promoStarted(game) ? <button type="button" data-testid="goals-promo-open" onClick={() => onOpen({ id: "promo" })} className={`mt-3 h-11 w-full rounded-full text-sm font-semibold ${promoOpen(game) && (!plan || booked) ? "bg-[#d81b78] text-white hover:bg-[#ec2f8b]" : "border border-white/25 hover:bg-white/10"}`}>{getPromoCopy(locale).week.open} ▸</button> : null}
      <button type="button" data-testid="goals-fans-open" onClick={() => onOpen({ id: "fans" })} className="mt-3 h-11 w-full rounded-full border border-white/25 text-sm font-semibold hover:bg-white/10">{getWallCopy(locale).open} ▸</button>
    </section>
  );
}

/** P5: the goal all the others lead to. The night it can happen, what is still missing for it, and the debut once it is decided. */
function FinalGoalCard({ game, locale, label }: { game: GameState; locale: Locale; label: string }) {
  const c = getP5Copy(locale).goals, x = getP5StageCopy(locale).goals, { passed, missing, ready, daysLeft, day } = finalStatus(game), debut = debutOf(game);
  const countdown = finalCountdown(game, locale), date = (d: number) => dateOf(d).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const tip = ready && !passed ? finalTip(locale, daysLeft) : null;
  return (
    <div data-testid="goal-final" data-done={passed} data-ready={ready} className={`mt-3 rounded-xl border p-3 text-sm ${passed ? "border-emerald-300/40 bg-emerald-400/10" : "border-amber-300/50 bg-gradient-to-br from-amber-400/15 to-[#ff2e88]/15"}`}>
      <p className="flex items-start gap-2">
        <span aria-hidden="true" className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${passed ? "bg-emerald-500 text-black" : "bg-amber-300 text-black"}`}>{passed ? "✓" : <IconSparkle size={12} duo={false} />}</span>
        <span className="min-w-0"><b className="block text-white">{debut ? c.passed : label}</b>
          <span className="block text-xs text-amber-100">{debut ? x.debut(date(debut.date)) : date(day)}{countdown ? ` · ${countdown}` : ""}</span></span>
      </p>
      {passed ? null : ready ? <p className="mt-2 text-xs font-semibold text-emerald-200">{c.ready}</p> : (
        <ul data-testid="goal-final-missing" className="mt-2 space-y-1 text-xs text-zinc-200">
          {missing.map((g) => <li key={g.id} data-goal={g.id} className="flex gap-1.5"><span aria-hidden="true" className="text-amber-200">•</span>{c.missing[g.id](g.target - g.current)}</li>)}
        </ul>
      )}
      {tip ? <p className="mt-2 text-xs italic text-zinc-100">“{tip}”</p> : null}
      {passed || ready ? null : <p className="mt-2 text-xs text-zinc-400">{x.late}</p>}
    </div>
  );
}
