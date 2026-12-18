import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Building from "../building";
import { formatWon } from "../copy";
import {
  M, acceptSuggestion, advanceDay, loanStatus, monthlyCost, assignJob, closeProposal, declineJob, dismissAudition, dismissSuggestion, hireCandidates, togglePopups,
  type DayEvent, type GameState, type JobOffer,
} from "../engine";
import TabRail from "../hud/TabRail";
import TimeBar from "../hud/TimeBar";
import Toasts from "../hud/Toasts";
import EventModal from "../modals/EventModal";
import AgencyPanel from "../panels/AgencyPanel";
import AuditionsPanel from "../panels/AuditionsPanel";
import GoalsPanel from "../panels/GoalsPanel";
import JobsPanel from "../panels/JobsPanel";
import MentorTip from "../panels/MentorTip";
import TraineePanel from "../panels/TraineePanel";
import { INVITE_DAY, TEAM_GOAL, resolveEvent, storyTick } from "../phase0";
import { daysToEval, isPhase1, phase1Tick } from "../phase1";
import { getPhase1Copy } from "../phase1-copy";
import ProposalModal, { TipModal } from "../proposal";
import { useSfx } from "../sfx/useSfx";
import { getScene } from "../story";
import { getFinanceCopy } from "../finance-copy";
import { FirstTimeHint, TUT_STEPS, TutorialOverlay } from "../tutorial";
import { getTutorialCopy, type HintId } from "../tutorial-copy";
import { SPEED_MS, TAB_ICON, type Copy, type HelpKey, type Tab } from "../ui/shared";
import AuditionScreen from "./AuditionScreen";
import StoryScene from "./StoryScene";

/** The agency: time controls, tabs, management panel, building and the popups on top. */
export default function HubScreen({ game, setGame, copy, locale, reset, frozen = false, openSave }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; reset: () => void; frozen?: boolean; openSave?: () => void;
}) {
  const [tab, setTab] = useState<Tab>("trainees");
  const [speed, setSpeed] = useState(0);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [openJob, setOpenJob] = useState<JobOffer | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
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
  const mentorWarns = game.trainees.some((x) => x.energy < 25 && x.activity.kind === "train")
    || game.jobs.some((j) => j.expiresDay - game.day <= 1) || (game.teachers.length > 0 && game.money < monthlyCost(game));
  const hintWhen: [HintId, boolean][] = [
    ["loanSoon", loanStatus(game).stage === "soon"],
    ["tired", triggered.includes("tired")],
    ["money", game.money < 20 * M],
    ["building", triggered.includes("building")],
    ["jobsRank", tab === "jobs"],
    ["auditionsTab", tab === "auditions"],
    ["goalsTab", tab === "goals"],
    ["speedKeys", speed >= 2],
    ["mentor", mentorWarns],
  ];
  const quiet = tutStep === null && !showTutorialScene && !auditionOpen && !modalJob && !showEvent && !showTip;
  const contextHint = quiet ? hintWhen.find(([id, on]) => on && !helpSeen.includes(id))?.[0] ?? null : null;
  const help: string | null = popupHelp && !helpSeen.includes(popupHelp) ? popupHelp : contextHint;
  const showHelp = help !== null;
  const paused = frozen || speed === 0 || tutorialOn || showTutorialScene || auditionOpen || modalJob !== null || showTip || showEvent || contextHint !== null;
  const lastSpeed = useRef(1);
  useEffect(() => { if (speed) lastSpeed.current = speed; }, [speed]);

  // Keyboard: space pauses/resumes, 1-3 pick a speed.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [role=dialog], [role=alertdialog]")) return;
      if (e.code === "Space") { e.preventDefault(); setSpeed((sp) => (sp ? 0 : lastSpeed.current)); }
      if (e.key === "1" || e.key === "2" || e.key === "3") setSpeed(Number(e.key));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pushToasts = useCallback((events: DayEvent[]) => {
    if (!events.length) return;
    if (events.some((e) => e.key === "eventExhausted")) trigger("tired");
    const fin = getFinanceCopy(locale).events;
    const texts = events.map((e) => {
      const v = e.vars ?? {};
      if (e.key === "eventLoanSoon") return fin.eventLoanSoon(money(Number(v.pay)), Number(v.days));
      if (e.key === "eventLoanPaid") return fin.eventLoanPaid(money(Number(v.pay)), money(Number(v.debt)));
      const fn = copy.events[e.key as keyof typeof copy.events] as (v: Record<string, string | number>, m: (n: number) => string) => string;
      return fn ? fn(e.vars ?? {}, money) : e.key;
    });
    setToasts((list) => [...texts.map((text) => ({ id: Math.random(), text })), ...list].slice(0, 2));
  }, [copy, money, locale, trigger]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      const before = gameRef.current;
      const ticked = advanceDay(before);
      const events = ticked.events;
      const state = phase1Tick(storyTick(ticked.state));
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

  const markHelp = () => { if (help) setGame({ ...game, helpSeen: [...helpSeen, help] }); };
  const helpText = help === popupHelp && popupHelp ? copy.tut.help[popupHelp] : contextHint ? getTutorialCopy(locale).hints[contextHint] : "";
  const helpCard = showHelp && help ? <FirstTimeHint id={help} text={helpText} copy={copy} onClose={markHelp} /> : null;

  if (auditionOpen) {
    return (
      <>
        <AuditionScreen game={game} copy={copy} locale={locale} onHire={(ids) => setGame(hireCandidates(game, ids))} onLeave={() => setGame(dismissAudition(game))} />
        {helpCard}
      </>
    );
  }

  const labels = {
    office: copy.rooms.office, practice: copy.rooms.practice, rest: copy.rooms.rest, studio: copy.rooms.studio,
    entrance: copy.rooms.entrance, locked: copy.rooms.locked, away: copy.rooms.away, vocalRoom: copy.rooms.vocalRoom, rapRoom: copy.rooms.rapRoom,
    dorm: copy.rooms.dorm, cafe: copy.rooms.cafe, attrs: copy.attrs,
  };
  const select = (id: string) => { setSelected(id); setTab("trainees"); };
  const onBuildingClick = () => { if (tutStep === null) trigger("building"); };
  const nextGoal = (["teacher", "week", "job"] as const).find((g) => !game.objectives[g]);
  const nextGoalText = isPhase1(game) ? getPhase1Copy(locale).evalIn(daysToEval(game))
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
          <MentorTip game={game} copy={copy} evalTip={isPhase1(game) ? getPhase1Copy(locale).mentorEval(daysToEval(game)) : null} />
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {tab === "trainees" ? <TraineePanel game={game} setGame={setGame} copy={copy} selected={selected} onSelect={setSelected} /> : null}
            {tab === "jobs" ? <JobsPanel game={game} copy={copy} money={money} onPick={setOpenJob} /> : null}
            {tab === "agency" ? <AgencyPanel game={game} setGame={setGame} copy={copy} locale={locale} money={money} reset={reset} openSave={openSave} /> : null}
            {tab === "auditions" ? <AuditionsPanel game={game} setGame={setGame} copy={copy} money={money} /> : null}
            {tab === "goals" ? <GoalsPanel game={game} setGame={setGame} copy={copy} locale={locale} money={money} /> : null}
          </div>
        </section>

        {/* Building, always fully visible (keeps 16:10 and fits the space left) */}
        <div className="order-2 h-[34dvh] shrink-0 p-2 lg:order-3 lg:h-auto lg:min-w-0 lg:flex-1 lg:p-3">
          <div data-tut="building" data-testid="building" onClickCapture={onBuildingClick} className="relative h-full w-full [container-type:size]">
            <div className="absolute inset-0 flex items-center justify-center">
              <div style={{ width: "min(100cqw, 160cqh)" }}>
                <Building game={game} labels={labels} selectedId={selected} onSelect={select} dayMs={paused ? 0 : SPEED_MS[speed]} />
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
          onLater={() => { if (proposal) setGame(closeProposal(game)); setOpenJob(null); }} />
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

      <Toasts toasts={toasts} />
    </div>
  );
}
