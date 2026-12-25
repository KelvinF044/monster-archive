import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Building from "../building";
import { debutText } from "../content/debut-news";
import { getLaunchCopy } from "../content/launch-copy";
import { p2Text } from "../content/p2-copy";
import { p4Text } from "../content/p4-news";
import { getRoadWindows } from "../content/road-copy";
import { formatWon } from "../copy";
import {
  M, ROSTER_MAX, acceptSuggestion, advanceDay, loanStatus, monthlyCost, assignJob, closeProposal, declineJob, dismissAudition, dismissSuggestion, hireCandidates,
  nationalOpen, rosterRoom, togglePopups, trainedAttr,
  type DayEvent, type GameState, type JobOffer,
} from "../engine";
import { poachedPerson, workBlocked } from "../facilities";
import { dayText, getMeetingLines, meetingNext } from "../hud/meeting-text";
import NewsDock from "../hud/NewsDock";
import PhoneDock from "../hud/PhoneDock";
import RoadDock from "../hud/RoadDock";
import TabRail from "../hud/TabRail";
import TimeBar from "../hud/TimeBar";
import Toasts from "../hud/Toasts";
import WeekStrip from "../hud/WeekStrip";
import EventModal from "../modals/EventModal";
import AgencyPanel from "../panels/AgencyPanel";
import AuditionsPanel from "../panels/AuditionsPanel";
import GoalsPanel from "../panels/GoalsPanel";
import JobsPanel from "../panels/JobsPanel";
import MentorTip from "../panels/MentorTip";
import TraineePanel from "../panels/TraineePanel";
import { debutOf, nextFinalDay } from "../final";
import { finalCountdown } from "../stage/p5-stage-copy";
import { GUIDE_HINT_DAY } from "../guide";
import { PHASE2, endOfDay, isDebuted, phase2Goals } from "../launch";
import { meetingOf, meetingOpen, seeMeeting } from "../meeting";
import { INVITE_DAY, TEAM_GOAL, resolveEvent } from "../phase0";
import { daysToEval, isPhase1 } from "../phase1";
import { getPhase1Copy } from "../phase1-copy";
import { phase2EndDay, phase2Over } from "../phase2";
import { judged } from "../plot";
import { promoOf, promoOpen } from "../promo";
import { freshClimb, roadOf } from "../road";
import { plannerOpen } from "../routine";
import { getR4Copy } from "../r4-copy";
import { getR4ExtraCopy } from "../r4-extra-copy";
import ProposalModal, { TipModal } from "../proposal";
import { useSfx } from "../sfx/useSfx";
import { getScene } from "../story";
import { financeText } from "../finance-copy";
import { FirstTimeHint, TUT_STEPS, TutorialOverlay } from "../tutorial";
import { getTutorialCopy, type HintId } from "../tutorial-copy";
import { SPEED_MS, TAB_ICON, type Copy, type HelpKey, type Tab } from "../ui/shared";
import AuditionScreen from "./AuditionScreen";
import Sheets, { type Sheet } from "../sheets/Sheets";
import StoryScene from "./StoryScene";
import StreetStageScreen from "./StreetStageScreen";

/** From a month before the final evaluation on, the clock counts down to it; after the choice, to the debut. */
const finalNear = (game: GameState, locale: Locale) => (debutOf(game) || nextFinalDay(game) - game.day <= 30 ? finalCountdown(game, locale) : null);

/** The agency: time controls, tabs, management panel, building and the popups on top. */
export default function HubScreen({ game, setGame, copy, locale, reset, frozen = false, openSave, openFeedback }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; reset: () => void; frozen?: boolean; openSave?: () => void; openFeedback?: () => void;
}) {
  const [tab, setTab] = useState<Tab>("trainees");
  const [speed, setSpeed] = useState(0);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [openJob, setOpenJob] = useState<JobOffer | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  /** The street stage is open over the agency (never saved: a reload comes back to the agency). */
  const [street, setStreet] = useState(false);
  /** Window of the routine or of the building that is open. */
  const [sheet, setSheet] = useState<Sheet | null>(null);
  /** One-time hints set off by something the player did (clicked the building, a trainee got exhausted). */
  const [triggered, setTriggered] = useState<HintId[]>([]);
  const trigger = useCallback((id: HintId) => setTriggered((list) => (list.includes(id) ? list : [...list, id])), []);
  const gameRef = useRef(game);
  const money = useCallback((n: number) => formatWon(n, locale), [locale]);
  const { play } = useSfx();

  useEffect(() => { gameRef.current = game; }, [game]);

  const tutorialDone = game.objectives.teacher && game.objectives.week && game.objectives.job;
  const showTutorialScene = tutorialDone && !game.seen.includes("tutorialDone");
  const auditionOpen = game.candidates.length > 0 && game.auditionKind !== "first";
  const proposal = game.proposal ? game.jobs.find((j) => j.id === game.proposal) ?? null : null;
  const modalJob = proposal ?? openJob;
  const showEvent = Boolean(game.event);
  const showTip = !modalJob && !showEvent && Boolean(game.suggestion);
  // Guided tutorial on a fresh game (old saves past the first days skip it; it can be replayed in Agency).
  const tutStep = typeof game.tutorial === "number" ? game.tutorial : game.tutorial === undefined && game.day < 3 ? 0 : null;
  const tutorialOn = tutStep !== null && !showTutorialScene && !auditionOpen && !modalJob && !showEvent && !showTip;
  const helpSeen = game.helpSeen ?? [];
  const popupHelp: HelpKey | null = tutStep !== null ? null
    : showEvent ? "event" : proposal && !showEvent ? "proposal" : showTip ? "tip" : auditionOpen ? "audition" : null;
  // One-time hints of the short tutorial, when nothing else is on screen (first match wins).
  const mentorWarns = game.trainees.some((x) => x.energy < 25 && trainedAttr(x.activity))
    || game.jobs.some((j) => !j.solo && j.expiresDay - game.day <= 1) || (game.teachers.length > 0 && game.money < monthlyCost(game));
  const hintWhen: [HintId, boolean][] = [
    // R4: Han Seol's line when national auditions open (after the YG news), once per save.
    ["nationalOpen", nationalOpen(game)],
    ["loanSoon", loanStatus(game).stage === "soon"],
    // P2: the planner opens after the first week, the café when it can be paid for.
    ["planner", plannerOpen(game) && tab === "trainees"],
    ["cafe", workBlocked(game, "cafe") === null],
    ["tired", triggered.includes("tired")],
    ["money", game.money < 20 * M],
    ["building", triggered.includes("building")],
    ["jobsRank", tab === "jobs"],
    ["auditionsTab", tab === "auditions"],
    ["goalsTab", tab === "goals"],
    ["speedKeys", speed >= 2],
    ["mentor", mentorWarns],
    // P6: once the first days are over (and in the saves of before), Han Seol says that everything is written down.
    ["guide", game.day >= GUIDE_HINT_DAY],
  ];
  // Scenes that wait for the player: a new room opens, Vanta calls someone of the team (P2), a video goes online (P4).
  const waiting = Boolean(game.building?.opening) || poachedPerson(game) !== null || roadOf(game).premieres.length > 0;
  // Each window of P2 and P3 explains itself the first time it opens.
  const sheetKey: HintId | "guide" | null = sheet?.id === "meeting" ? "meetingPlan" : sheet?.id ?? null;
  const sheetHint = sheetKey && tutStep === null && !waiting && sheetKey !== "guide" && !helpSeen.includes(sheetKey) ? sheetKey : null;
  const quiet = tutStep === null && !sheet && !waiting && !showTutorialScene && !auditionOpen && !modalJob && !showEvent && !showTip;
  const contextHint = quiet ? hintWhen.find(([id, on]) => on && !helpSeen.includes(id))?.[0] ?? null : null;
  const mentorHint: HintId | null = sheetHint ?? contextHint;
  // The first agenda of the promotion opens by itself, once: when it opens, it writes in the save that it was seen.
  if (quiet && !contextHint && !street && !frozen && promoOpen(game) && promoOf(game)?.week === 1 && promoOf(game)?.seen === false) setSheet({ id: "promo" });
  // So does the invitation of the fan club.
  else if (quiet && !contextHint && !street && !frozen && meetingOpen(game) && meetingOf(game)?.seen === false) setSheet({ id: "meeting" });
  const planning = sheet?.id === "meeting" && meetingOf(game)?.seen === false;
  useEffect(() => { if (planning) setGame(seeMeeting(gameRef.current)); }, [planning, setGame]);
  const help: string | null = popupHelp && !helpSeen.includes(popupHelp) ? popupHelp : mentorHint;
  const showHelp = help !== null;
  const paused = frozen || street || sheet !== null || waiting || speed === 0 || tutorialOn || showTutorialScene || auditionOpen || modalJob !== null || showTip || showEvent || contextHint !== null;
  const lastSpeed = useRef(1);
  useEffect(() => { if (speed) lastSpeed.current = speed; }, [speed]);

  // Keyboard: space pauses/resumes, 1-3 pick a speed. On the street stage the keys belong to the song.
  useEffect(() => {
    if (street) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [role=dialog], [role=alertdialog]")) return;
      if (e.code === "Space") { e.preventDefault(); setSpeed((sp) => (sp ? 0 : lastSpeed.current)); }
      if (e.key === "1" || e.key === "2" || e.key === "3") setSpeed(Number(e.key));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [street]);

  const pushToasts = useCallback((events: DayEvent[]) => {
    if (!events.length) return;
    if (events.some((e) => e.key === "eventExhausted")) trigger("tired");
    // Only two fit at a time: what the bank says never loses its place to a finished job.
    const first = (e: DayEvent) => (e.key.startsWith("eventLoan") ? 0 : 1);
    const texts = [...events].sort((a, b) => first(a) - first(b)).map((e) => {
      const text = financeText(locale, e, money) ?? p2Text(locale, e, money) ?? p4Text(locale, e, money) ?? debutText(locale, e, money);
      if (text) return text;
      const fn = copy.events[e.key as keyof typeof copy.events] as (v: Record<string, string | number>, m: (n: number) => string) => string;
      return fn ? fn(e.vars ?? {}, money) : e.key;
    });
    setToasts((list) => [...texts.map((text) => ({ id: Math.random(), text })), ...list].slice(0, 2));
  }, [copy, money, locale, trigger]);
  const pushText = useCallback((text: string) => setToasts((list) => [{ id: Math.random(), text }, ...list].slice(0, 2)), []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      const before = gameRef.current;
      const ticked = advanceDay(before);
      const events = ticked.events;
      const state = endOfDay(ticked.state);
      gameRef.current = state;
      setGame(state);
      pushToasts(events);
      // End of the week: the weekly report is ready.
      if (state.weekReport && state.weekReport.index !== before.weekReport?.index) play("week");
      if (state.step !== "hub") setSpeed(0);
    }, SPEED_MS[speed]);
    return () => window.clearInterval(timer);
  }, [paused, speed, setGame, pushToasts, play]);

  useEffect(() => {
    if (!toasts.length) return;
    const timer = window.setTimeout(() => setToasts((list) => list.slice(0, -1)), 3500);
    return () => window.clearTimeout(timer);
  }, [toasts]);

  if (showTutorialScene) {
    return <StoryScene lines={getScene(locale, "tutorialDone", { agency: game.agencyName, manager: game.managerName })} copy={copy}
      onDone={() => setGame({ ...game, seen: [...game.seen, "tutorialDone"] })} />;
  }

  if (street) return <StreetStageScreen game={game} setGame={setGame} copy={copy} locale={locale} onClose={() => setStreet(false)} />;

  const markHelp = () => { if (help) setGame({ ...game, helpSeen: [...helpSeen, help] }); };
  const helpText = help === popupHelp && popupHelp ? copy.tut.help[popupHelp] : mentorHint ? getTutorialCopy(locale).hints[mentorHint] : "";
  const helpCard = showHelp && help ? <FirstTimeHint id={help} text={helpText} copy={copy} onClose={markHelp} /> : null;

  if (auditionOpen) {
    // R4 roster limit: the hall still opens when the agency is full, but only free places can be signed.
    const room = rosterRoom(game);
    const r4 = getR4Copy(locale);
    const onHire = (ids: string[]) => {
      if (ids.length > room) { pushText(room === 0 ? r4.rosterFull(ROSTER_MAX) : getR4ExtraCopy(locale).rosterRoom(room)); return; }
      setGame(hireCandidates(game, ids));
    };
    return (
      <>
        <AuditionScreen game={game} copy={copy} locale={locale} onHire={onHire} onLeave={() => setGame(dismissAudition(game))} />
        {room === 0 ? (
          <p data-testid="roster-full-banner" role="status" className="pointer-events-none fixed inset-x-0 bottom-20 z-[55] mx-auto w-fit max-w-[92vw] rounded-full border border-amber-400/50 bg-[#1d1407]/95 px-4 py-1.5 text-center text-xs font-semibold text-amber-100 shadow-lg">
            {r4.rosterFull(ROSTER_MAX)}
          </p>
        ) : null}
        {helpCard}
        <Toasts toasts={toasts} />
      </>
    );
  }

  const labels = {
    office: copy.rooms.office, practice: copy.rooms.practice, rest: copy.rooms.rest, studio: copy.rooms.studio,
    entrance: copy.rooms.entrance, locked: copy.rooms.locked, away: copy.rooms.away, vocalRoom: copy.rooms.vocalRoom, rapRoom: copy.rooms.rapRoom,
    dorm: copy.rooms.dorm, cafe: copy.rooms.cafe, attrs: copy.attrs,
  };
  const climb = freshClimb(game);
  const select = (id: string) => { setSelected(id); setTab("trainees"); };
  const onBuildingClick = () => { if (tutStep === null) trigger("building"); };
  const nextGoal = (["teacher", "week", "job"] as const).find((g) => !game.objectives[g]);
  // After the debut only the reserves are judged: without them, the next thing is the goal of the Fase: the stages first, then the fans.
  const debuted = isDebuted(game), reserves = debuted && judged(game).length > 0, launch = getLaunchCopy(locale), stages = debuted ? phase2Goals(game).find((g) => g.id === "stages") : undefined;
  const closing = debuted ? phase2EndDay(game) : null, allDone = debuted && phase2Goals(game).every((g) => g.done), late = getMeetingLines(locale).next;
  const nextGoalText = debuted ? (reserves && daysToEval(game) <= 3 ? launch.reserves.inDays(daysToEval(game)) : meetingNext(game, locale) ?? (phase2Over(game) !== null ? (reserves ? launch.reserves.inDays(daysToEval(game)) : late.over)
    : allDone && closing !== null ? late.close(dayText(closing, locale)) : reserves ? launch.reserves.inDays(daysToEval(game)) : stages && !stages.done && promoOpen(game) ? launch.phase2.goals.stages(stages.current, stages.target) : launch.phase2.goals.fans(game.fans.toLocaleString(locale), PHASE2.fans.toLocaleString(locale)))) : isPhase1(game) ? finalNear(game, locale) ?? getPhase1Copy(locale).evalIn(daysToEval(game))
    : nextGoal ? copy.goals[nextGoal]
    : game.trainees.length < TEAM_GOAL ? copy.goalTeam(TEAM_GOAL)
      : game.day >= INVITE_DAY && !game.seen.includes("showcase") ? copy.goalShowcase : copy.goalYearEnd;

  return (
    <div data-testid="hub" className="flex min-h-0 flex-1 flex-col">
      <TimeBar game={game} copy={copy} locale={locale} speed={speed} paused={paused} nextGoalText={nextGoalText}
        onSpeed={setSpeed} onTogglePopups={() => setGame(togglePopups(game))} />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <TabRail game={game} copy={copy} tab={tab} tutorialDone={tutorialDone} onTab={setTab} />

        {/* Management panel (scrolls inside; the page never scrolls) */}
        <section data-tut="panel" data-testid="hub-panel" data-tab={tab} className="order-3 flex min-h-0 flex-1 flex-col border-white/10 bg-[#100b1c]/90 lg:order-2 lg:w-[25rem] lg:flex-none lg:border-r">
          <h2 className="hidden shrink-0 border-b border-white/10 px-4 py-2 font-display text-lg tracking-wide text-violet-200 lg:block">{TAB_ICON[tab]} {copy.tabs[tab]}</h2>
          <MentorTip game={game} copy={copy} locale={locale} onGuide={() => setSheet({ id: "guide" })} climb={climb ? getRoadWindows(locale).mentorSteps[climb - 1][game.seed % 2 ? 1 : 0] : null} evalTip={debuted ? null : isPhase1(game) ? getPhase1Copy(locale).mentorEval(daysToEval(game)) : null} />
          <WeekStrip game={game} locale={locale} />
          {/* `relative`: texts only for screen readers are absolute, and without it they made the whole game slide up. */}
          <div className="relative min-h-0 flex-1 overflow-y-auto p-3">
            {tab === "trainees" ? <TraineePanel game={game} setGame={setGame} copy={copy} selected={selected} onSelect={setSelected} onToast={pushText} onOpen={setSheet} /> : null}
            {tab === "jobs" ? <JobsPanel game={game} copy={copy} locale={locale} money={money} onPick={setOpenJob} onStreet={() => setStreet(true)} /> : null}
            {tab === "agency" ? <AgencyPanel game={game} setGame={setGame} copy={copy} locale={locale} money={money} reset={reset} openSave={openSave} openFeedback={openFeedback} onOpen={setSheet} /> : null}
            {tab === "auditions" ? <AuditionsPanel game={game} setGame={setGame} copy={copy} money={money} /> : null}
            {tab === "goals" ? <GoalsPanel game={game} setGame={setGame} copy={copy} locale={locale} money={money} onOpen={setSheet} /> : null}
          </div>
        </section>

        {/* Building, always fully visible (keeps 16:10 and fits the space left) */}
        <div className="relative order-2 h-[34dvh] shrink-0 p-2 lg:order-3 lg:h-auto lg:min-w-0 lg:flex-1 lg:p-3">
          <RoadDock game={game} locale={locale} quiet={!quiet || contextHint !== null} onOpen={setSheet} />
          <NewsDock game={game} locale={locale} quiet={!quiet || contextHint !== null} onOpen={setSheet} />
          <PhoneDock game={game} setGame={setGame} locale={locale} quiet={!quiet || contextHint !== null} onOpen={setSheet} />
          <div data-tut="building" data-testid="building" onClickCapture={onBuildingClick} className="relative h-full w-full [container-type:size]">
            <div className="absolute inset-0 flex items-center justify-center">
              <div style={{ width: "min(100cqw, 160cqh)" }}>
                <Building game={game} labels={labels} selectedId={selected} onSelect={select} dayMs={paused ? 0 : SPEED_MS[speed]} onOpen={setSheet} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
      {modalJob && !showEvent ? (
        <ProposalModal key={modalJob.id} job={modalJob} game={game} copy={copy} money={money} proactive={proposal !== null}
          onAccept={(traineeId) => { setGame(assignJob(game, modalJob.id, traineeId)); setOpenJob(null); }}
          onDecline={() => { setGame(declineJob(game, modalJob.id)); setOpenJob(null); }}
          onLater={() => { if (proposal) setGame(closeProposal(game)); setOpenJob(null); }}
          onAgenda={() => { if (proposal) setGame(closeProposal(game)); setOpenJob(null); setSheet({ id: "promo" }); }} />
      ) : null}

      {showEvent ? <EventModal key={game.event?.id + String(game.event?.day)} game={game} copy={copy} locale={locale} onChoose={(c, v, n) => setGame(resolveEvent(game, c, v, n))} /> : null}

      {showTip ? (
        <TipModal key="tip" game={game} copy={copy} onAccept={() => setGame(acceptSuggestion(game))} onDecline={() => setGame(dismissSuggestion(game))} />
      ) : null}
      </AnimatePresence>

      {helpCard}
      {tutorialOn && tutStep !== null ? (
        <TutorialOverlay step={tutStep} copy={copy} locale={locale} setTab={(t) => setTab(t as Tab)}
          ctx={{ tab, selected, speed, teacherHired: game.teachers.length > 0 }}
          onNext={() => setGame({ ...game, tutorial: tutStep + 1 >= TUT_STEPS.length ? "done" : tutStep + 1 })}
          onSkip={() => setGame({ ...game, tutorial: "skipped" })} />
      ) : null}

      <Sheets game={game} setGame={setGame} copy={copy} locale={locale} sheet={sheet} onOpen={setSheet} onTab={setTab} />
      <Toasts toasts={toasts} />
    </div>
  );
}
