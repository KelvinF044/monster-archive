"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import type { Locale } from "@/lib/i18n/config";

import { formatDate, formatWon, getCopy } from "./copy";
import {
  ATTRS, ECONOMY, RANKS, SAVE_KEY, acceptSuggestion, advanceDay, dismissSuggestion, jobRank, togglePopups, assignJob, auditionLocked, closeProposal, dateOf, declineJob, dismissAudition,
  hireCandidates, hireTeacher, loadGame, monthlyCost, newGame, openAudition, rankOf, rollFirstAudition,
  setActivity, takeBankLoan, teacherOffers, toggleClasses,
  TRAIT_REVEAL_DAYS, traitsRevealed, traitsOf, type Activity, type Attr, type Trait, type AuditionKind, type Candidate, type DayEvent, type GameState, type JobOffer, type Rank, type Trainee,
} from "./engine";
import Portrait from "./portrait";
import Backdrop from "./backdrops";
import Building from "./building";
import ProposalModal, { ConfirmModal, RankTag, TipModal } from "./proposal";
import { getScene, type Line } from "./story";
import { getEventCopy, getFollowUps, type Who } from "./events-copy";
import { FirstTimeHint, TUT_STEPS, TutorialOverlay } from "./tutorial";
import { EvalResult, EvalSetup } from "./evaluation";
import { EVAL_GOAL, TEAM_GOAL_P1, daysToEval, isPhase1, phase1Tick, runEvaluation, startPhase1 } from "./phase1";
import { COMMENT_VERSIONS, getPhase1Copy } from "./phase1-copy";
import { shareButton, shareOrDownload, renderShowcaseCard } from "./share-card";
import { WEEKLY_REWARD, getWeeklyCopy, goalOfWeek, isGoalDone, WEEKLY_TARGET } from "./weekly";
import {
  INVITE_DAY, SONG_ATTRS, TEAM_GOAL, nextVariant, resolveEvent, runShowcase, stageScore, startVantaOffer, storyTick,
  type EventId, type Song,
} from "./phase0";

type Copy = ReturnType<typeof getCopy>;
type Tab = "trainees" | "jobs" | "agency" | "auditions" | "goals";

/** Real milliseconds per in-game day: normal (10 s), fast, very fast. */
const SPEED_MS = [0, 10000, 5000, 2000];
type HelpKey = "event" | "proposal" | "tip" | "audition";
const TAB_ICON: Record<Tab, string> = { trainees: "👥", jobs: "💼", agency: "🏢", auditions: "🎤", goals: "🎯" };
const ACT_ICON: Record<Attr | "rest", string> = { rest: "💤", vocal: "🎤", dance: "💃", rap: "🎧", visual: "📸", charisma: "✨", variety: "😂" };

const RANK_STYLE: Record<Rank, string> = {
  D: "bg-zinc-700 text-zinc-100",
  C: "bg-sky-700 text-white",
  B: "bg-emerald-600 text-white",
  A: "bg-violet-600 text-white",
  S: "bg-amber-400 text-black",
  SS: "bg-gradient-to-r from-[#ff2e88] to-amber-300 text-black",
};

/**
 * On computers the whole game is sized in rem and the root font size follows the window, so the
 * same layout fills a 1366×768 laptop or a 4K monitor without scrolling. Phones keep 16px.
 */
function useFitRootFont() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.fontSize;
    const fit = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const factor = w < 1024 ? 1 : Math.min(1.5, Math.max(0.875, Math.min(w / 1920, h / 1080)));
      root.style.fontSize = `${16 * factor}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      root.style.fontSize = previous;
    };
  }, []);
}

export default function MonsterStageGame() {
  const { locale, setLocale } = useLanguage();
  const copy = getCopy(locale);
  const [game, setGame] = useState<GameState | null>(null);
  useFitRootFont();

  // Load the save only in the browser so the server render never disagrees with it.
  useEffect(() => {
    const saved = loadGame(window.localStorage.getItem(SAVE_KEY));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the browser save
    setGame(saved ?? newGame());
  }, []);

  useEffect(() => {
    if (game) window.localStorage.setItem(SAVE_KEY, JSON.stringify(game));
  }, [game]);

  const [confirming, setConfirming] = useState(false);
  const reset = () => setConfirming(true);
  const doReset = () => {
    window.localStorage.removeItem(SAVE_KEY);
    setGame(newGame());
    setConfirming(false);
  };

  const inHub = game?.step === "hub";
  const phaseLabel = game?.phase ? copy.prototype.replace(/0$/, String(game.phase)) : copy.prototype;
  const money = (n: number) => formatWon(n, locale);

  return (
    <div className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#0b0814] text-zinc-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(255,46,136,0.12),transparent_55%)]" />

      {/* Top bar: back, title, resources (in the agency), language */}
      <header className="relative z-10 flex h-11 shrink-0 items-center gap-2 border-b border-white/10 bg-black/40 px-2 text-xs backdrop-blur sm:px-3">
        <Link href="/games/daily-archive" aria-label={copy.backToSite} className="rounded-full border border-white/15 px-2.5 py-1 text-zinc-300 hover:bg-white/10">
          ←<span className="hidden xl:inline"> {copy.backToSite}</span>
        </Link>
        <span className={`items-center gap-2 ${inHub ? "hidden lg:flex" : "flex"}`}>
          <span className="font-display text-base tracking-wide text-violet-200">{copy.title}</span>
          <span className="hidden rounded bg-white/10 px-1.5 py-0.5 text-[0.65rem] text-zinc-300 sm:inline">{phaseLabel}</span>
        </span>
        {game && inHub ? (
          <div data-tut="resources" className="flex min-w-0 flex-1 items-center justify-center gap-1.5 sm:gap-3">
            <Resource icon="₩" label={copy.money} value={money(game.money)} warn={game.money < 0} />
            <Resource icon="★" label={copy.fame} value={String(game.fame)} />
            <Resource icon="♥" label={copy.fans} value={game.fans.toLocaleString(locale)} />
            <Resource icon="👥" label="Trainees" value={`${game.trainees.length}/7`} />
          </div>
        ) : <div className="flex-1" />}
        <div className="flex shrink-0 rounded-full border border-white/15 p-0.5" role="group" aria-label="Idioma / Language">
          {(["pt-BR", "en"] as const).map((l) => (
            <button key={l} type="button" onClick={() => setLocale(l)} aria-pressed={locale === l}
              className={`rounded-full px-2 py-0.5 font-semibold ${locale === l ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-zinc-100"}`}>
              {l === "pt-BR" ? "PT" : "EN"}
            </button>
          ))}
        </div>
        {game && game.step !== "intro" ? (
          <button type="button" onClick={reset} className="hidden shrink-0 rounded-full border border-white/15 px-2.5 py-1 text-zinc-400 hover:bg-white/10 lg:block">
            {copy.newGame}
          </button>
        ) : null}
      </header>

      <main className="relative flex min-h-0 flex-1 flex-col">
        {!game ? null : <Screen game={game} setGame={setGame} copy={copy} locale={locale} reset={reset} />}
      </main>
      {confirming ? (
        <ConfirmModal title={copy.confirmTitle} text={copy.confirmText} yes={copy.confirmYes} no={copy.cancel}
          onYes={doReset} onNo={() => setConfirming(false)} />
      ) : null}
    </div>
  );
}

function Resource({ icon, label, value, warn }: { icon: string; label: string; value: string; warn?: boolean }) {
  return (
    <span title={label} className="flex min-w-0 items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 sm:px-3">
      <span className="text-[#ff7ab8]" aria-hidden="true">{icon}</span>
      <span className="sr-only">{label}</span>
      <span key={value} className={`ms-pop truncate font-semibold tabular-nums ${warn ? "text-red-300" : "text-zinc-100"}`}>{value}</span>
    </span>
  );
}

function Screen({ game, setGame, copy, locale, reset }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; reset: () => void;
}) {
  const vars = { agency: game.agencyName || "…", manager: game.managerName || "…" };
  switch (game.step) {
    case "intro":
      return <Scene lines={getScene(locale, "intro", vars)} copy={copy} onDone={() => setGame({ ...game, step: "setup" })} />;
    case "setup":
      return <Setup copy={copy} onDone={(agencyName, managerName) => setGame({ ...game, agencyName, managerName, step: "audition-intro" })} />;
    case "audition-intro":
      return <Scene lines={getScene(locale, "auditionIntro", vars)} copy={copy}
        onDone={() => setGame({ ...rollFirstAudition(game), step: "first-audition" })} />;
    case "first-audition":
      return <Audition game={game} copy={copy} locale={locale} pickExactly={3}
        onHire={(ids) => setGame({ ...hireCandidates(game, ids), step: "after-audition" })} />;
    case "after-audition":
      return <Scene lines={getScene(locale, "afterAudition", vars)} copy={copy} onDone={() => setGame({ ...game, step: "hub" })} />;
    case "scene-vanta":
      return <Scene key="vanta" lines={getScene(locale, "vanta", vars)} copy={copy} onDone={() => setGame(startVantaOffer(game))} />;
    case "scene-invite":
      return <Scene key="invite" lines={getScene(locale, "invite", vars)} copy={copy} onDone={() => setGame({ ...game, step: "hub", seen: [...game.seen, "invite"] })} />;
    case "showcase-setup":
      return <ShowcaseSetup game={game} copy={copy} onStart={(lineup, song) => setGame(runShowcase(game, lineup, song))} />;
    case "showcase-result":
      return <ShowcaseResult game={game} copy={copy} locale={locale} onDone={() => setGame({ ...game, step: "hub" })} />;
    case "news":
      return <Scene lines={getScene(locale, "news", vars)} copy={copy} onDone={() => setGame({ ...game, step: "phase-done", phaseDone: true })} />;
    case "phase1-intro":
      return <Scene key="p1" lines={getPhase1Copy(locale).intro(vars.agency)} copy={copy} onDone={() => setGame({ ...game, step: "hub", seen: [...game.seen, "phase1"] })} />;
    case "eval-setup":
      return <EvalSetup game={game} locale={locale} onStart={(types) => setGame(runEvaluation(game, types, COMMENT_VERSIONS))} />;
    case "eval-result":
      return <EvalResult game={game} locale={locale} onDone={() => setGame({ ...game, step: "hub" })} />;
    case "phase-done":
      return (
        <Centered>
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-black/50 p-6 text-center backdrop-blur">
            <p className="font-display text-3xl text-violet-200">{getPhase1Copy(locale).doneTitle}</p>
            <p className="mt-3 text-sm text-zinc-300">{getPhase1Copy(locale).doneText}</p>
            <p className="mt-4 text-xs text-zinc-400">{copy.summary(game.trainees.length, formatWon(game.money, locale), game.fans)}</p>
            <div className="mt-6 flex flex-col gap-2">
              <button type="button" onClick={() => setGame(startPhase1(game))} className="rounded-full bg-violet-600 px-5 py-3 font-semibold hover:bg-violet-500">{getPhase1Copy(locale).start} ▸</button>
              <button type="button" onClick={reset} className="rounded-full border border-white/15 px-5 py-3 text-sm text-zinc-300">{copy.newGame}</button>
            </div>
          </div>
        </Centered>
      );
    default:
      return <Hub game={game} setGame={setGame} copy={copy} locale={locale} reset={reset} />;
  }
}

function Centered({ children, bg }: { children: React.ReactNode; bg?: boolean }) {
  return (
    <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-4">
      {bg ? <Backdrop id="agency" /> : null}
      <div className="relative z-10 flex w-full justify-center">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Story scenes                                                        */
/* ------------------------------------------------------------------ */

function Scene({ lines, copy, onDone }: { lines: Line[]; copy: Copy; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const line = lines[index];
  const advance = () => (index + 1 >= lines.length ? onDone() : setIndex(index + 1));

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <div key={line.bg} className="ms-fade absolute inset-0"><Backdrop id={line.bg ?? "city"} /></div>

      {line.speaker === "news" ? (
        <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center p-4">
          <div className="ms-fade w-full max-w-[40rem] rounded-xl border-2 border-zinc-300 bg-[#f4efe4] p-5 text-zinc-900 shadow-2xl">
            <p className="border-b-2 border-zinc-900 pb-1 font-display text-xl tracking-wider">{copy.news}</p>
            <p className="mt-3 font-serif text-lg font-bold leading-snug lg:text-2xl">{line.text}</p>
          </div>
        </div>
      ) : <div className="flex-1" />}

      <div className="relative z-10 mx-auto w-full max-w-[64rem] px-3 pb-3 lg:px-6 lg:pb-6">
        {line.speaker === "rival" ? (
          <Portrait look="rival" crop="full" className="pointer-events-none mb-[-1px] ml-4 aspect-[448/608] h-[min(42dvh,24rem)] w-auto rounded-t-2xl drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_80%,transparent)]" title={copy.rival} />
        ) : null}
        {line.speaker === "mentor" ? (
          <Portrait look="mentor" crop="full" className="pointer-events-none mb-[-1px] ml-4 aspect-[448/608] h-[min(42dvh,24rem)] w-auto rounded-t-2xl drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_80%,transparent)]" title={copy.mentor} />
        ) : null}
        <button type="button" onClick={advance}
          className="relative block w-full rounded-2xl border border-white/15 bg-black/75 px-5 py-4 text-left shadow-xl backdrop-blur hover:border-violet-400/60 lg:px-7 lg:py-5">
          {line.speaker === "mentor" ? <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[#ff7ab8]">{copy.mentor}</p> : null}
          {line.speaker === "rival" ? <p className="mb-1 text-xs font-bold uppercase tracking-widest text-sky-300">{copy.rival} · Vanta Entertainment</p> : null}
          {line.speaker !== "news" ? (
            <p className={`text-base leading-relaxed lg:text-lg ${line.speaker === "narrator" ? "italic text-zinc-200" : "text-zinc-50"}`}>{line.text}</p>
          ) : null}
          <p className="mt-2 flex items-center justify-between text-xs text-zinc-400">
            <span>{index + 1}/{lines.length}</span>
            <span>{copy.next} ▸</span>
          </p>
        </button>
        <div className="mt-2 flex justify-end">
          <button type="button" onClick={onDone} className="rounded bg-black/50 px-2 py-0.5 text-xs text-zinc-300 underline-offset-2 hover:underline">{copy.skip}</button>
        </div>
      </div>
    </div>
  );
}

function Setup({ copy, onDone }: { copy: Copy; onDone: (agency: string, manager: string) => void }) {
  const [agency, setAgency] = useState("");
  const [manager, setManager] = useState("");
  const ready = agency.trim().length >= 2 && manager.trim().length >= 2;

  return (
    <Centered bg>
      <form
        className="w-full max-w-md rounded-3xl border border-white/15 bg-black/70 p-6 backdrop-blur"
        onSubmit={(e) => { e.preventDefault(); if (ready) onDone(agency.trim().slice(0, 40), manager.trim().slice(0, 30)); }}
      >
        <h1 className="font-display text-3xl text-violet-200">{copy.setupTitle}</h1>
        <label className="mt-5 block text-sm text-zinc-300">
          {copy.agencyLabel}
          <input value={agency} onChange={(e) => setAgency(e.target.value)} maxLength={40} placeholder={copy.agencyPlaceholder}
            className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-base outline-none focus:border-violet-400" />
        </label>
        <label className="mt-4 block text-sm text-zinc-300">
          {copy.managerLabel}
          <input value={manager} onChange={(e) => setManager(e.target.value)} maxLength={30} placeholder={copy.managerPlaceholder}
            className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-base outline-none focus:border-violet-400" />
        </label>
        <button type="submit" disabled={!ready} className="mt-6 w-full rounded-full bg-violet-600 py-3 font-semibold enabled:hover:bg-violet-500 disabled:opacity-40">
          {copy.start}
        </button>
      </form>
    </Centered>
  );
}

/* ------------------------------------------------------------------ */
/* Auditions                                                           */
/* ------------------------------------------------------------------ */

function RankBadge({ rank }: { rank: Rank }) {
  return <span className={`inline-flex min-w-7 justify-center rounded-md px-1.5 py-0.5 text-xs font-black ${RANK_STYLE[rank]}`}>{rank}</span>;
}

function AttrBars({ attrs, copy, highlight }: { attrs: Record<string, number>; copy: Copy; highlight?: { low: Attr; high: Attr } }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[0.7rem]">
      {ATTRS.map((attr) => (
        <li key={attr}>
          <div className={`flex justify-between ${highlight?.high === attr ? "text-emerald-300" : highlight?.low === attr ? "text-orange-300" : "text-zinc-400"}`}><span>{ACT_ICON[attr]} {copy.attrs[attr]}</span><span className="tabular-nums text-zinc-200">{Math.floor(attrs[attr])}</span></div>
          <div className="mt-0.5 h-1 rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-[#ff7ab8]" style={{ width: `${attrs[attr]}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

function Audition({ game, copy, locale, pickExactly, onHire, onLeave }: {
  game: GameState; copy: Copy; locale: Locale; pickExactly?: number; onHire: (ids: string[]) => void; onLeave?: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const total = game.candidates.filter((c) => picked.includes(c.id)).reduce((sum, c) => sum + c.cost, 0);
  const first = pickExactly !== undefined;
  const canHire = first ? picked.length === pickExactly : picked.length > 0 && total <= game.money;
  const kindLabel = game.auditionKind && game.auditionKind !== "first" ? copy.auditionKinds[game.auditionKind] : "";

  const toggle = (c: Candidate) => {
    setPicked((list) => {
      if (list.includes(c.id)) return list.filter((id) => id !== c.id);
      if (first && list.length >= (pickExactly ?? 0)) return list;
      return [...list, c.id];
    });
  };

  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="hall" />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 p-3 lg:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl text-violet-100 drop-shadow lg:text-3xl">{first ? copy.firstAuditionTitle : copy.auditionTitle(kindLabel)}</h1>
            <p className="text-sm text-zinc-200 drop-shadow">{first ? copy.firstAuditionHint((pickExactly ?? 0) - picked.length) : copy.auditionHint}</p>
          </div>
          <p className="rounded-full bg-black/60 px-3 py-1 text-xs text-zinc-200">{copy.groupProgress(game.trainees.length)}</p>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-3 overflow-y-auto overscroll-contain sm:grid-cols-2 lg:auto-rows-fr lg:content-stretch lg:grid-cols-5 lg:overflow-hidden">
          {game.candidates.map((c) => {
            const on = picked.includes(c.id);
            return (
              // A div (not a <button>): iOS Safari did not paint the picture inside a button card.
              <div key={c.id} role="button" tabIndex={0} onClick={() => toggle(c)} aria-pressed={on}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(c); } }}
                className={`flex cursor-pointer flex-col rounded-2xl border p-3 text-left transition lg:min-h-0 lg:backdrop-blur ${on ? "border-[#ff2e88] bg-[#2a0f22]/85 ring-2 ring-[#ff2e88]/60" : "border-white/15 bg-black/65 hover:border-violet-400/70"}`}>
                <div className="relative h-56 shrink-0 overflow-hidden rounded-xl bg-gradient-to-b from-violet-500/30 to-transparent sm:h-64 lg:h-auto lg:min-h-[5rem] lg:flex-1 lg:shrink">
                  <Portrait look={c.look} crop="full" className="block h-full w-full lg:absolute lg:inset-0" title={c.name} />
                  <span className="absolute left-2 top-2"><RankBadge rank={c.rank} /></span>
                  {on ? <span className="absolute right-2 top-2 rounded-full bg-[#ff2e88] px-2 text-xs font-bold">✓</span> : null}
                </div>
                <p className="mt-2 truncate font-semibold">{c.name}</p>
                <p className="text-xs text-zinc-400">{copy.age(c.age)} · {copy.origins[c.origin]} · {copy.potential} <span className="text-zinc-200">{c.potential}</span></p>
                <p className="text-xs font-semibold text-amber-200">{c.cost === 0 ? copy.free : formatWon(c.cost, locale)}</p>
                <TraitChips traits={traitsOf(c)} copy={copy} className="my-1.5" />
                <AttrBars attrs={c.attrs} copy={copy} />
              </div>
            );
          })}
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:justify-end">
          {onLeave ? <button type="button" onClick={onLeave} className="rounded-full border border-white/20 bg-black/60 px-5 py-2.5 text-sm text-zinc-200">{copy.leave}</button> : null}
          <button type="button" disabled={!canHire} onClick={() => onHire(picked)}
            className="rounded-full bg-violet-600 px-8 py-2.5 font-semibold enabled:hover:bg-violet-500 disabled:opacity-50">
            {first ? copy.hire : copy.hireCost(formatWon(total, locale))}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Agency hub                                                          */
/* ------------------------------------------------------------------ */

function Hub({ game, setGame, copy, locale, reset }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; reset: () => void;
}) {
  const [tab, setTab] = useState<Tab>("trainees");
  const [speed, setSpeed] = useState(0);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [openJob, setOpenJob] = useState<JobOffer | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const gameRef = useRef(game);
  const money = useCallback((n: number) => formatWon(n, locale), [locale]);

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
  const help: HelpKey | null = tutStep !== null ? null
    : showEvent ? "event" : proposal && !showEvent ? "proposal" : showTip ? "tip" : auditionOpen ? "audition" : null;
  const showHelp = help !== null && !(game.helpSeen ?? []).includes(help);
  const paused = speed === 0 || tutorialOn || showTutorialScene || auditionOpen || modalJob !== null || showTip || showEvent;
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
    const texts = events.map((e) => {
      const fn = copy.events[e.key as keyof typeof copy.events] as (v: Record<string, string | number>, m: (n: number) => string) => string;
      return fn ? fn(e.vars ?? {}, money) : e.key;
    });
    setToasts((list) => [...texts.map((text) => ({ id: Math.random(), text })), ...list].slice(0, 3));
  }, [copy, money]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      const ticked = advanceDay(gameRef.current);
      const events = ticked.events;
      const state = phase1Tick(storyTick(ticked.state));
      gameRef.current = state;
      setGame(state);
      pushToasts(events);
      if (state.step !== "hub") setSpeed(0);
    }, SPEED_MS[speed]);
    return () => window.clearInterval(timer);
  }, [paused, speed, setGame, pushToasts]);

  useEffect(() => {
    if (!toasts.length) return;
    const timer = window.setTimeout(() => setToasts((list) => list.slice(0, -1)), 3500);
    return () => window.clearTimeout(timer);
  }, [toasts]);

  if (showTutorialScene) {
    return <Scene lines={getScene(locale, "tutorialDone", { agency: game.agencyName, manager: game.managerName })} copy={copy}
      onDone={() => setGame({ ...game, seen: [...game.seen, "tutorialDone"] })} />;
  }

  const markHelp = () => { if (help) setGame({ ...game, helpSeen: [...(game.helpSeen ?? []), help] }); };
  const helpCard = showHelp && help ? <FirstTimeHint text={copy.tut.help[help]} copy={copy} onClose={markHelp} /> : null;

  if (auditionOpen) {
    return (
      <>
        <Audition game={game} copy={copy} locale={locale} onHire={(ids) => setGame(hireCandidates(game, ids))} onLeave={() => setGame(dismissAudition(game))} />
        {helpCard}
      </>
    );
  }

  const date = dateOf(game.day);
  const tabs: Tab[] = ["trainees", "jobs", "agency", "auditions", "goals"];
  const labels = {
    office: copy.rooms.office, practice: copy.rooms.practice, rest: copy.rooms.rest, studio: copy.rooms.studio,
    entrance: copy.rooms.entrance, locked: copy.rooms.locked, away: copy.rooms.away, vocalRoom: copy.rooms.vocalRoom, rapRoom: copy.rooms.rapRoom,
    dorm: copy.rooms.dorm, cafe: copy.rooms.cafe, attrs: copy.attrs,
  };
  const select = (id: string) => { setSelected(id); setTab("trainees"); };
  const nextGoal = (["teacher", "week", "job"] as const).find((g) => !game.objectives[g]);
  const nextGoalText = isPhase1(game) ? getPhase1Copy(locale).evalIn(daysToEval(game))
    : nextGoal ? copy.goals[nextGoal]
    : game.trainees.length < TEAM_GOAL ? copy.goalTeam(TEAM_GOAL)
      : game.day >= INVITE_DAY && !game.seen.includes("showcase") ? copy.goalShowcase : copy.goalYearEnd;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Bottom bar on computers (date, speed, current goal); top strip on phones */}
      <div className="order-first flex shrink-0 items-center gap-2 border-b border-white/10 bg-black/50 px-2 py-1.5 text-xs lg:order-last lg:border-b-0 lg:border-t lg:px-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-violet-200">{game.agencyName}</p>
          <p className="text-zinc-400">{formatDate(date, locale)} · {copy.day} {game.day + 1}</p>
        </div>
        <div data-tut="speed" className="flex items-center gap-1" role="group" aria-label="speed">
          {[0, 1, 2, 3].map((sp) => (
            <button key={sp} type="button" onClick={() => setSpeed(sp)} aria-pressed={speed === sp} aria-label={sp === 0 ? copy.pause : copy.speed(sp)} title={sp === 0 ? copy.pause : copy.speed(sp)}
              className={`h-8 min-w-8 rounded-lg px-1.5 text-xs font-bold ${speed === sp ? "bg-violet-600 text-white" : "bg-white/10 text-zinc-300 hover:bg-white/15"}`}>
              {sp === 0 ? "❚❚" : "▶".repeat(sp)}
            </button>
          ))}
        </div>
        <div className="hidden h-1.5 w-40 overflow-hidden rounded-full bg-white/10 lg:block">
          {!paused ? <div key={game.day} className="ms-day h-full bg-gradient-to-r from-amber-300 to-[#ff7ab8]" style={{ animationDuration: `${SPEED_MS[speed]}ms` }} /> : null}
        </div>
        {paused ? <span className="hidden rounded bg-white/10 px-2 py-0.5 text-zinc-300 sm:inline">{copy.paused}</span> : null}
        <button type="button" onClick={() => setGame(togglePopups(game))} aria-pressed={game.popups !== false} title={copy.popupsHint}
          className={`shrink-0 rounded-full border px-2.5 py-1 ${game.popups !== false ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200" : "border-white/15 text-zinc-400"}`}>
          {game.popups !== false ? "🔔" : "🔕"}<span className="hidden sm:inline"> {game.popups !== false ? copy.popupsOn : copy.popupsOff}</span>
        </button>
        <span className="hidden text-[0.65rem] text-zinc-500 2xl:inline">⌨ {copy.shortcuts}</span>
        <p className="ml-auto hidden min-w-0 truncate text-zinc-300 md:block">
          🎯 {nextGoalText}
        </p>
        {game.money < 0 ? <p className="hidden rounded bg-red-500/20 px-2 py-0.5 text-red-200 xl:block">{copy.bankrupt}</p> : null}
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Icon rail (bottom nav on phones) */}
        <nav className="order-last flex shrink-0 justify-around border-t border-white/10 bg-black/60 lg:order-first lg:w-[4.5rem] lg:flex-col lg:justify-start lg:gap-1 lg:border-r lg:border-t-0 lg:py-2">
          {tabs.map((t) => (
            <button key={t} type="button" data-tut={`tab-${t}`} onClick={() => setTab(t)} aria-pressed={tab === t}
              className={`relative flex flex-1 flex-col items-center gap-0.5 px-1 py-1.5 text-[0.65rem] lg:mx-1.5 lg:flex-none lg:rounded-xl lg:py-2 ${tab === t ? "bg-violet-600/80 text-white" : "text-zinc-400 hover:bg-white/10 hover:text-zinc-100"}`}>
              <span className="text-lg leading-none" aria-hidden="true">{TAB_ICON[t]}</span>
              <span className="max-w-full truncate">{copy.tabs[t]}</span>
              {t === "goals" && !tutorialDone ? <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-[#ff2e88]" /> : null}
              {t === "jobs" && game.jobs.length ? <span className="absolute right-1.5 top-0.5 rounded-full bg-amber-400 px-1 text-[0.6rem] font-bold text-black">{game.jobs.length}</span> : null}
            </button>
          ))}
        </nav>

        {/* Management panel (scrolls inside; the page never scrolls) */}
        <section data-tut="panel" className="order-3 flex min-h-0 flex-1 flex-col border-white/10 bg-[#100b1c]/90 lg:order-2 lg:w-[25rem] lg:flex-none lg:border-r">
          <h2 className="hidden shrink-0 border-b border-white/10 px-4 py-2 font-display text-lg tracking-wide text-violet-200 lg:block">{TAB_ICON[tab]} {copy.tabs[tab]}</h2>
          <MentorTip game={game} copy={copy} evalTip={isPhase1(game) ? getPhase1Copy(locale).mentorEval(daysToEval(game)) : null} />
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {tab === "trainees" ? <TraineesTab game={game} setGame={setGame} copy={copy} selected={selected} onSelect={setSelected} /> : null}
            {tab === "jobs" ? <JobsTab game={game} copy={copy} money={money} onPick={setOpenJob} /> : null}
            {tab === "agency" ? <AgencyTab game={game} setGame={setGame} copy={copy} money={money} reset={reset} /> : null}
            {tab === "auditions" ? <AuditionsTab game={game} setGame={setGame} copy={copy} money={money} /> : null}
            {tab === "goals" ? <GoalsTab game={game} setGame={setGame} copy={copy} locale={locale} money={money} /> : null}
          </div>
        </section>

        {/* Building, always fully visible (keeps 16:10 and fits the space left) */}
        <div className="order-2 h-[34dvh] shrink-0 p-2 lg:order-3 lg:h-auto lg:min-w-0 lg:flex-1 lg:p-3">
          <div data-tut="building" className="relative h-full w-full [container-type:size]">
            <div className="absolute inset-0 flex items-center justify-center">
              <div style={{ width: "min(100cqw, 160cqh)" }}>
                <Building game={game} labels={labels} selectedId={selected} onSelect={select} dayMs={paused ? 0 : SPEED_MS[speed]} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {modalJob && !showEvent ? (
        <ProposalModal key={modalJob.id} job={modalJob} game={game} copy={copy} money={money} proactive={proposal !== null}
          onAccept={(traineeId) => { setGame(assignJob(game, modalJob.id, traineeId)); setOpenJob(null); }}
          onDecline={() => { setGame(declineJob(game, modalJob.id)); setOpenJob(null); }}
          onLater={() => { if (proposal) setGame(closeProposal(game)); setOpenJob(null); }} />
      ) : null}

      {showEvent ? <EventModal key={game.event?.id + String(game.event?.day)} game={game} copy={copy} locale={locale} onChoose={(c, v, n) => setGame(resolveEvent(game, c, v, n))} /> : null}

      {showTip ? (
        <TipModal game={game} copy={copy} onAccept={() => setGame(acceptSuggestion(game))} onDecline={() => setGame(dismissSuggestion(game))} />
      ) : null}

      {helpCard}
      {tutorialOn && tutStep !== null ? (
        <TutorialOverlay step={tutStep} copy={copy} setTab={(t) => setTab(t as Tab)}
          ctx={{ tab, selected, speed, teacherHired: game.teachers.length > 0 }}
          onNext={() => setGame({ ...game, tutorial: tutStep + 1 >= TUT_STEPS.length ? "done" : tutStep + 1 })}
          onSkip={() => setGame({ ...game, tutorial: "skipped" })} />
      ) : null}

      <div className="pointer-events-none fixed bottom-16 right-3 z-30 flex flex-col items-end gap-2 lg:bottom-14" aria-live="polite">
        {toasts.map((t) => (
          <p key={t.id} className="max-w-sm rounded-xl border border-white/10 bg-black/85 px-4 py-2 text-xs text-zinc-100 shadow-lg">{t.text}</p>
        ))}
      </div>
    </div>
  );
}

function MentorTip({ game, copy, evalTip }: { game: GameState; copy: Copy; evalTip?: string | null }) {
  const t = copy.mentorTips;
  const tired = game.trainees.find((x) => x.energy < 25 && x.activity.kind === "train");
  const idle = game.trainees.find((x) => x.energy >= 95 && x.activity.kind === "rest");
  const expiring = game.jobs.find((j) => j.expiresDay - game.day <= 1);
  const text = evalTip ? evalTip : tired ? t.tired(tired.name)
    : !game.teachers.length ? t.teacher
      : expiring ? t.expiring(copy.clients[expiring.client % copy.clients.length])
        : game.money < monthlyCost(game) ? t.broke
          : idle ? t.idle(idle.name) : t.fine;
  return (
    <div data-tut="mentor" className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-violet-950/40 px-3 py-1.5">
      <Portrait look="mentor" className="h-8 w-8 shrink-0 rounded-full" title="Han Seol" />
      <p className="min-w-0 text-[0.7rem] leading-snug text-zinc-200"><b className="text-[#ff7ab8]">Han Seol:</b> {text}</p>
    </div>
  );
}

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="text-[0.65rem]">
      <div className="flex justify-between text-zinc-400"><span>{label}</span><span className="tabular-nums text-zinc-200">{Math.round(value)}</span></div>
      <div className="mt-0.5 h-1 rounded-full bg-white/10"><div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function TraineesTab({ game, setGame, copy, selected, onSelect }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; selected: string | null; onSelect: (id: string | null) => void;
}) {
  const [sort, setSort] = useState<"default" | "rank" | "energy">("default");
  if (!game.trainees.length) return <p className="text-sm text-zinc-400">{copy.noTrainees}</p>;
  const avg = (t: Trainee) => ATTRS.reduce((sum, a) => sum + t.attrs[a], 0);
  const list = [...game.trainees].sort((a, b) => (sort === "rank" ? avg(b) - avg(a) : sort === "energy" ? a.energy - b.energy : 0));
  return (
    <div>
      <p className="mb-2 text-xs text-zinc-400">{copy.buildingHint}</p>
      <div className="mb-2 flex items-center gap-1 text-xs" role="group" aria-label={copy.sortBy}>
        <span className="mr-1 text-zinc-500">{copy.sortBy}:</span>
        {(["default", "rank", "energy"] as const).map((k) => (
          <button key={k} type="button" onClick={() => setSort(k)} aria-pressed={sort === k}
            className={`rounded-full px-2.5 py-0.5 ${sort === k ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-300 hover:bg-white/10"}`}>{copy.sorts[k]}</button>
        ))}
      </div>
      <ul data-tut="trainee-list" className="space-y-2">
        {list.map((t) => (
          <li key={t.id}>
            <TraineeRow trainee={t} copy={copy} open={selected === t.id} onToggle={() => onSelect(selected === t.id ? null : t.id)}
              onActivity={(a) => setGame(setActivity(game, t.id, a))} day={game.day} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function TraineeRow({ trainee: t, copy, open, onToggle, onActivity, day }: {
  trainee: Trainee; copy: Copy; open: boolean; onToggle: () => void; onActivity: (a: Activity) => void; day: number;
}) {
  const focusLeft = t.focus && t.focus.until >= day ? t.focus.until - day + 1 : 0;
  const rank = rankOf(t.attrs);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);
  const current = t.activity.kind === "train" ? t.activity.attr : t.activity.kind;
  const strongest = ATTRS.reduce((a, b) => (t.attrs[b] > t.attrs[a] ? b : a));
  const weakest = ATTRS.reduce((a, b) => (t.attrs[b] < t.attrs[a] ? b : a));

  return (
    <article ref={ref} className={`rounded-xl border p-2 ${open ? "border-[#ff2e88]/70 bg-[#ff2e88]/10" : "border-white/10 bg-white/5"}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-2 text-left">
        <Portrait look={t.look} className="h-14 w-14 shrink-0 rounded-lg bg-violet-500/20" title={t.name} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5"><RankBadge rank={rank} /><span className="truncate text-sm font-semibold">{t.name}</span>
            {focusLeft && t.focus ? <span className="ml-auto shrink-0 rounded bg-emerald-500/20 px-1.5 text-[0.6rem] text-emerald-200">{ACT_ICON[t.focus.attr]} {copy.focusBadge(focusLeft)}</span> : null}</span>
          <span className="mt-1 grid grid-cols-2 gap-2">
            <Meter label={copy.energy} value={t.energy} color={t.energy < 30 ? "bg-red-400" : "bg-emerald-400"} />
            <Meter label={copy.mood} value={t.mood} color={t.mood < 35 ? "bg-orange-400" : "bg-sky-400"} />
          </span>
        </span>
      </button>
      {t.activity.kind === "job" ? (
        <p className="mt-2 rounded-lg bg-amber-400/15 px-3 py-1 text-xs text-amber-200">{copy.onJob(t.activity.daysLeft)}</p>
      ) : (
        <div data-tut={open ? "activities" : undefined} className="mt-2 grid grid-cols-7 gap-1" role="group" aria-label={copy.activity}>
          {(["rest", ...ATTRS] as const).map((a) => {
            const label = a === "rest" ? copy.rest : copy.train(copy.attrs[a]);
            return (
              <button key={a} type="button" title={label} aria-label={label} aria-pressed={current === a}
                onClick={() => onActivity(a === "rest" ? { kind: "rest" } : { kind: "train", attr: a })}
                className={`rounded-lg py-1 text-base leading-none ${current === a ? "bg-violet-600 ring-1 ring-violet-300" : "bg-black/30 hover:bg-white/10"}`}>
                {ACT_ICON[a]}
              </button>
            );
          })}
        </div>
      )}
      <div className="mt-2 border-t border-white/10 pt-2">
        <TraitChips traits={traitsOf(t)} copy={copy} className="mb-1.5" hiddenIn={traitsRevealed(t, day) ? 0 : t.joinedDay + TRAIT_REVEAL_DAYS - day} />
        <AttrBars attrs={t.attrs} copy={copy} highlight={{ low: weakest, high: strongest }} />
        <p className="mt-1.5 text-[0.7rem] text-zinc-400">
          <span className="text-emerald-300">▲ {copy.attrs[strongest]}</span> · <span className="text-orange-300">▼ {copy.attrs[weakest]}</span>
          {open ? <> · {copy.age(t.age)} · {copy.origins[t.origin]} · {copy.potential} {t.potential}</> : null}
        </p>
      </div>
    </article>
  );
}

function JobsTab({ game, copy, money, onPick }: { game: GameState; copy: Copy; money: (n: number) => string; onPick: (j: JobOffer) => void }) {
  const active = game.trainees.filter((t) => t.activity.kind === "job");
  return (
    <div>
      <p className="mb-3 text-xs text-zinc-400">{copy.jobsIntro}</p>
      {game.jobs.length === 0 ? <p className="text-sm text-zinc-500">{copy.noJobs}</p> : null}
      <ul className="space-y-2">
        {[...game.jobs].sort((a, b) => RANKS.indexOf(jobRank(b)) - RANKS.indexOf(jobRank(a))).map((job) => (
          <li key={job.id}>
            <button type="button" onClick={() => onPick(job)} className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-left hover:border-violet-400/70">
              <span className="flex items-baseline justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[0.65rem] uppercase tracking-wider text-[#ff7ab8]"><RankTag rank={jobRank(job)} />{copy.jobKinds[job.kind]}</span>
                <span className="font-bold text-amber-200">{money(job.pay)}</span>
              </span>
              <span className="block text-sm font-semibold">{copy.clients[job.client % copy.clients.length]}</span>
              <span className="block text-xs text-zinc-400">
                {copy.jobDays(job.days)} · {job.need ? copy.jobNeeds(copy.attrs[job.need.attr], job.need.min) : copy.jobAnyone}
                {job.fans ? ` · +${job.fans} ${copy.fans.toLowerCase()}` : ""}
              </span>
              <span className="block text-[0.65rem] text-zinc-500">{copy.jobExpires(job.expiresDay - game.day)}</span>
            </button>
          </li>
        ))}
      </ul>
      {active.length ? (
        <div className="mt-4">
          <h3 className="mb-1 text-xs font-semibold text-zinc-300">{copy.inProgress}</h3>
          <ul className="space-y-1 text-xs text-zinc-400">
            {active.map((t) => <li key={t.id}>{t.name} · {t.activity.kind === "job" ? copy.onJob(t.activity.daysLeft) : ""}</li>)}
          </ul>
        </div>
      ) : null}
      <div className="mt-4 rounded-xl border border-dashed border-white/15 p-3 text-xs text-zinc-500">
        <p className="font-semibold text-zinc-400">🔒 {copy.lockedJobs}</p>
        <p className="mt-1">{copy.lockedJobList}</p>
      </div>
    </div>
  );
}

function AgencyTab({ game, setGame, copy, money, reset }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; money: (n: number) => string; reset: () => void;
}) {
  const offers = useMemo(() => teacherOffers(game), [game]);
  return (
    <div className="space-y-3">
      <section data-tut="staff" className="rounded-xl border border-white/10 bg-white/5 p-3">
        <h2 className="font-semibold text-violet-200">{copy.staffTitle}</h2>
        <ul className="mt-3 space-y-3">
          {game.teachers.map((t) => (
            <li key={t.id} className="rounded-xl bg-black/30 p-3 text-sm">
              <p className="font-semibold">{t.name} · {copy.roles[t.role]}</p>
              <p className="text-xs text-zinc-400">{copy.level(t.level)} · {copy.salary(money(t.salary))}</p>
              <label className="mt-2 flex items-center gap-2 text-xs text-zinc-300">
                <input type="checkbox" checked={t.teaching} onChange={() => setGame(toggleClasses(game, t.id))} className="h-4 w-4 accent-violet-500" />
                {copy.classes}
              </label>
              <p className="text-[11px] text-zinc-500">{copy.classesHint(money(ECONOMY.classIncomeWeek))}</p>
            </li>
          ))}
          {offers.map((o) => (
            <li key={o.id} className="rounded-xl border border-dashed border-white/15 p-3 text-sm">
              <p className="font-semibold">{o.name} · {copy.roles[o.role]}</p>
              <p className="text-xs text-zinc-400">{copy.level(o.level)} · {copy.salary(money(o.salary))}</p>
              <button type="button" disabled={game.money < ECONOMY.teacherHire} onClick={() => setGame(hireTeacher(game, o))}
                className="mt-2 rounded-full bg-violet-600 px-4 py-1.5 text-xs font-semibold enabled:hover:bg-violet-500 disabled:opacity-40">
                {copy.hireTeacher(money(ECONOMY.teacherHire))}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
          <h2 className="font-semibold text-violet-200">{copy.financeTitle}</h2>
          <p className="mt-2 flex justify-between"><span className="text-zinc-400">{copy.monthly}</span><span>{money(monthlyCost(game))}</span></p>
          <p className="flex justify-between"><span className="text-zinc-400">{copy.loan}</span><span>{money(game.loan)}</span></p>
          <button type="button" onClick={() => setGame(takeBankLoan(game))} className="mt-3 rounded-full border border-white/20 px-4 py-1.5 text-xs hover:bg-white/10">
            {copy.takeLoan(money(ECONOMY.bankLoan))}
          </button>
          <p className="mt-1 text-[11px] text-zinc-500">{copy.loanHint}</p>
          <button type="button" onClick={() => setGame({ ...game, tutorial: 0 })} title={copy.tut.replayHint}
            className="mt-3 rounded-full border border-white/20 px-4 py-1.5 text-xs hover:bg-white/10">🎓 {copy.tut.replay}</button>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
          <h2 className="font-semibold text-violet-200">{copy.buildingTitle}</h2>
          <p className="mt-2 text-zinc-400">{copy.buildingText}</p>
        </div>
        <button type="button" onClick={reset} className="w-full rounded-full border border-white/15 py-2 text-xs text-zinc-400 lg:hidden">{copy.newGame}</button>
      </section>
    </div>
  );
}

function AuditionsTab({ game, setGame, copy, money }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; money: (n: number) => string }) {
  const kinds: AuditionKind[] = ["local", "national", "global"];
  return (
    <div>
      <p className="mb-3 text-sm text-zinc-400">{copy.auditionsIntro}</p>
      <p className="mb-3 text-sm font-semibold text-violet-200">{copy.groupProgress(game.trainees.length)}</p>
      <div className="space-y-2">
        {kinds.map((kind) => {
          const lock = auditionLocked(kind, game);
          return (
            <article key={kind} className={`rounded-2xl border p-4 ${lock === "phase" ? "border-dashed border-white/15 opacity-60" : "border-white/10 bg-white/5"}`}>
              <p className="font-display text-xl text-zinc-100">{copy.auditionKinds[kind]}</p>
              <p className="mt-1 text-xs text-zinc-400">{copy.auditionDesc[kind]}</p>
              <button type="button" disabled={Boolean(lock)} onClick={() => setGame(openAudition(game, kind))}
                className="mt-3 w-full rounded-full bg-violet-600 py-2 text-sm font-semibold enabled:hover:bg-violet-500 disabled:bg-white/10 disabled:text-zinc-400">
                {lock === "phase" ? `🔒 ${copy.lockedPhase}`
                  : lock === "cooldown" ? copy.lockedCooldown(game.auditionCooldown[kind] - game.day)
                    : lock === "money" ? copy.lockedMoney
                      : copy.open(money(ECONOMY.auditionCost[kind]))}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function GoalsTab({ game, setGame, copy, locale, money }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; money: (n: number) => string }) {
  const goals = ["teacher", "week", "job"] as const;
  const p1 = getPhase1Copy(locale);
  const wk = getWeeklyCopy(locale);
  const week = game.week ?? { index: 0, start: 0, train: 0, jobs: 0, exhausted: 0 };
  const weekGoal = goalOfWeek(week.index);
  const weekGoalDone = isGoalDone(weekGoal, week);
  const weekCurrent = weekGoal === "train" ? week.train : weekGoal === "jobs" ? week.jobs : week.train;
  const report = game.weekReport ?? null;
  const evalCount = (game.evals ?? []).length;
  return (
    <div className="space-y-3">
      {game.phaseDone && !isPhase1(game) ? (
        <button type="button" onClick={() => setGame(startPhase1(game))} className="w-full rounded-xl bg-violet-600 p-3 text-sm font-semibold hover:bg-violet-500">{p1.start} ▸</button>
      ) : null}
      {isPhase1(game) ? (
        <section className="rounded-xl border border-violet-400/30 bg-violet-950/30 p-3">
          <h2 className="font-semibold text-violet-200">{p1.goalsTitle}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {[
              { done: game.trainees.length >= TEAM_GOAL_P1, text: p1.goals.team(game.trainees.length) },
              { done: evalCount >= EVAL_GOAL, text: p1.goals.evals(Math.min(evalCount, EVAL_GOAL)) },
              { done: false, text: `${p1.goals.studio} (${p1.soon})` },
              { done: false, text: `${p1.goals.videos} (${p1.soon})` },
              { done: false, text: `${p1.goals.final} (${p1.soon})` },
            ].map((g) => (
              <li key={g.text} className="flex items-center gap-2">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${g.done ? "bg-emerald-500 text-black" : "border border-white/30"}`}>{g.done ? "✓" : ""}</span>
                <span className={g.done ? "text-zinc-500 line-through" : ""}>{g.text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-amber-200">📋 {p1.evalIn(daysToEval(game))}</p>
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
            const fn = copy.log[entry.key as keyof typeof copy.log] as (v: Record<string, string | number>, m: (n: number) => string) => string;
            return <li key={i}><span className="text-zinc-500">{formatDate(dateOf(entry.day), locale)}</span> · {fn ? fn(entry.vars ?? {}, money) : entry.key}</li>;
          })}
        </ul>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Personality, events and showcase                                    */
/* ------------------------------------------------------------------ */

const TRAIT_STYLE: Record<Trait, string> = {
  hardworking: "bg-emerald-500/20 text-emerald-200", lazy: "bg-zinc-500/25 text-zinc-300", shy: "bg-sky-500/20 text-sky-200",
  competitive: "bg-red-500/20 text-red-200", cheerful: "bg-amber-400/20 text-amber-200", perfectionist: "bg-violet-500/25 text-violet-200",
  natural: "bg-pink-500/25 text-pink-200", sensitive: "bg-indigo-500/25 text-indigo-200",
};

function TraitChips({ traits, copy, className = "", hiddenIn = 0 }: { traits: Trait[]; copy: Copy; className?: string; hiddenIn?: number }) {
  if (hiddenIn > 0) {
    return (
      <span className={`flex flex-wrap items-center gap-1 ${className}`} title={copy.traitRevealIn(hiddenIn)}>
        {traits.map((t) => (
          <span key={t} className="rounded-full bg-white/10 px-2 py-0.5 text-[0.62rem] font-semibold text-zinc-400">???</span>
        ))}
        <span className="text-[0.62rem] text-zinc-500">{copy.traitRevealIn(hiddenIn)}</span>
      </span>
    );
  }
  return (
    <span className={`flex flex-wrap gap-1 ${className}`}>
      {traits.map((t) => (
        <span key={t} title={copy.traitHints[t]} className={`cursor-help rounded-full px-2 py-0.5 text-[0.62rem] font-semibold ${TRAIT_STYLE[t]}`}>{copy.traitNames[t]}</span>
      ))}
    </span>
  );
}

function EventModal({ game, copy, locale, onChoose }: { game: GameState; copy: Copy; locale: Locale; onChoose: (c: 0 | 1, variant: number, variants: number) => void }) {
  const [chosen, setChosen] = useState<0 | 1 | null>(null);
  const [variant, setVariant] = useState(0);
  const [beat, setBeat] = useState(0);
  const ev = game.event;
  const t = game.trainees.find((x) => x.id === ev?.traineeId);
  const o = game.trainees.find((x) => x.id === ev?.otherId);
  if (!ev || !t) return null;
  const text = getEventCopy(locale)[ev.id as EventId];
  const isVanta = ev.id === "vanta";
  const versions = (c: 0 | 1) => getFollowUps(locale, ev.id as EventId, c, t.name, o?.name ?? "");
  const beats = chosen === null ? [] : versions(chosen)[variant] ?? versions(chosen)[0];
  const choose = (c: 0 | 1) => {
    setVariant(nextVariant(game, `${ev.id}:${c}`, versions(c).length));
    setChosen(c);
  };
  const current = beats[beat];
  const speakerLook = (who: Who) => (who === "t" ? t.look : who === "o" ? o?.look : who === "mentor" ? "mentor" : who === "rival" ? "rival" : null);
  const speakerName = (who: Who) => (who === "t" ? t.name : who === "o" ? o?.name : who === "mentor" ? copy.mentor : who === "rival" ? copy.rival : "");
  const portraitCls = "aspect-[448/608] w-28 rounded-t-xl sm:w-40 [mask-image:linear-gradient(to_bottom,black_80%,transparent)]";

  const next = () => {
    if (beat + 1 < beats.length) setBeat(beat + 1);
    else if (chosen !== null) onChoose(chosen, variant, versions(chosen).length);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={text.title}>
      <div className="relative flex max-h-full w-full max-w-[50rem] flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
        <Backdrop id={isVanta ? "street" : "agency"} />
        <div className="relative z-10 flex min-h-0 flex-1 items-end gap-3 overflow-y-auto p-4 pt-10">
          <div className="flex shrink-0 items-end">
            {current ? (
              speakerLook(current[0]) ? <Portrait key={current[0]} look={speakerLook(current[0])!} crop="full" className={`ms-fade ${portraitCls}`} title={speakerName(current[0])} /> : null
            ) : (
              <>
                {isVanta ? <Portrait look="rival" crop="full" className={portraitCls} /> : null}
                <Portrait look={t.look} crop="full" className={portraitCls} title={t.name} />
                {o ? <Portrait look={o.look} crop="full" className={`-ml-6 ${portraitCls}`} title={o.name} /> : null}
              </>
            )}
          </div>
          <div className="min-w-0 flex-1 rounded-2xl border border-white/15 bg-black/80 p-4 backdrop-blur">
            <p className="text-[0.65rem] font-bold uppercase tracking-widest text-[#ff7ab8]">{copy.eventTitle} · {text.title}</p>
            {current ? (
              <button type="button" onClick={next} className="mt-1 block w-full text-left">
                {current[0] !== "narrator" ? <p className={`text-xs font-bold uppercase tracking-wider ${current[0] === "rival" ? "text-sky-300" : "text-violet-200"}`}>{speakerName(current[0])}</p> : null}
                <p className={`mt-0.5 text-base leading-relaxed ${current[0] === "narrator" ? "italic text-zinc-300" : "text-zinc-50"}`}>{current[1]}</p>
                <p className="mt-3 flex items-center justify-between text-xs text-zinc-400">
                  <span>{beat + 1}/{beats.length}</span>
                  <span className="rounded-full bg-violet-600 px-3 py-1 font-semibold text-white">{copy.next} ▸</span>
                </p>
              </button>
            ) : (
              <>
                <p className="mt-1 text-sm leading-relaxed text-zinc-200">{text.body(t.name, o?.name ?? "")}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <button type="button" onClick={() => choose(0)} className="rounded-xl border border-violet-400/40 bg-violet-600/30 p-2.5 text-left hover:bg-violet-600/50">
                    <span className="block text-sm font-semibold">{text.a(t.name)}</span>
                    <span className="block text-[0.7rem] text-zinc-300">{text.ah}</span>
                  </button>
                  <button type="button" onClick={() => choose(1)} className="rounded-xl border border-white/15 bg-white/5 p-2.5 text-left hover:bg-white/10">
                    <span className="block text-sm font-semibold">{text.b}</span>
                    <span className="block text-[0.7rem] text-zinc-300">{text.bh}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ShowcaseSetup({ game, copy, onStart }: { game: GameState; copy: Copy; onStart: (lineup: string[], song: Song) => void }) {
  const [song, setSong] = useState<Song>("dance");
  const [picked, setPicked] = useState<string[]>([]);
  const available = game.trainees.filter((t) => t.activity.kind !== "job");
  const need = Math.min(3, available.length);
  const toggle = (id: string) => setPicked((l) => (l.includes(id) ? l.filter((x) => x !== id) : l.length >= need ? l : [...l, id]));
  const power = picked.length ? Math.round(picked.reduce((s, id) => s + stageScore(game.trainees.find((t) => t.id === id)!, song), 0) / picked.length) : 0;

  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="showcase" />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 p-3 lg:p-5">
        <div>
          <h1 className="font-display text-2xl text-violet-100 drop-shadow lg:text-3xl">🎤 {copy.showcaseTitle}</h1>
          <p className="text-sm text-zinc-200 drop-shadow">{copy.showcaseHint}</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group">
          {(["ballad", "dance", "hiphop"] as const).map((sg) => (
            <button key={sg} type="button" onClick={() => setSong(sg)} aria-pressed={song === sg}
              className={`rounded-xl border px-4 py-2 text-left backdrop-blur ${song === sg ? "border-[#ff2e88] bg-[#ff2e88]/25" : "border-white/15 bg-black/60 hover:border-violet-400"}`}>
              <span className="block font-semibold">{copy.songs[sg]}</span>
              <span className="block text-xs text-zinc-300">{copy.songAttrs[sg]}</span>
            </button>
          ))}
        </div>
        <div className="grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 lg:grid-cols-5">
          {available.map((t) => {
            const on = picked.includes(t.id);
            const [a, b] = SONG_ATTRS[song];
            return (
              <button key={t.id} type="button" onClick={() => toggle(t.id)} aria-pressed={on}
                className={`flex gap-2 rounded-xl border p-2 text-left backdrop-blur ${on ? "border-[#ff2e88] bg-[#2a0f22]/85" : "border-white/15 bg-black/65 hover:border-violet-400"}`}>
                <Portrait look={t.look} className="h-16 w-16 shrink-0 rounded-lg" title={t.name} />
                <span className="min-w-0 text-xs">
                  <span className="block truncate text-sm font-semibold">{t.name}</span>
                  <span className="block text-zinc-300">{copy.attrs[a]} {Math.floor(t.attrs[a])} · {copy.attrs[b]} {Math.floor(t.attrs[b])}</span>
                  <span className="block text-zinc-400">{copy.energy} {Math.round(t.energy)} · {copy.mood} {Math.round(t.mood)}</span>
                  <span className="block font-semibold text-amber-200">{copy.stagePower}: {Math.round(stageScore(t, song))}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
          <span className="rounded-full bg-black/60 px-3 py-1 text-sm">{copy.pickThree(picked.length + (3 - need))}{picked.length ? ` · ${copy.stagePower} ${power}` : ""}</span>
          <button type="button" disabled={picked.length < need || need === 0} onClick={() => onStart(picked, song)}
            className="rounded-full bg-[#ff2e88] px-8 py-2.5 font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:opacity-50">{copy.goOnStage}</button>
        </div>
      </div>
    </section>
  );
}

function ShowcaseResult({ game, copy, locale, onDone }: { game: GameState; copy: Copy; locale: Locale; onDone: () => void }) {
  const [sharing, setSharing] = useState(false);
  const r = game.showcase;
  if (!r) return null;
  const members = game.trainees.filter((t) => r.lineup.includes(t.id));
  const share = async () => {
    setSharing(true);
    try {
      const blob = await renderShowcaseCard({
        locale,
        agency: game.agencyName,
        grade: r.grade,
        score: r.score,
        song: copy.songs[r.song],
        prize: `${copy.showcasePrize}: +${formatWon(r.money, locale)} · +${r.fans} ${copy.fans.toLowerCase()} · +${r.fame} ${copy.fame.toLowerCase()}`,
        line: copy.showcaseLines[r.grade],
        members: members.map((t) => ({ name: t.name, look: t.look })),
      });
      await shareOrDownload(blob, locale);
    } finally {
      setSharing(false);
    }
  };
  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="showcase" />
      {r.grade === "S" || r.grade === "SS" || r.grade === "A" ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} className="ms-spark absolute bottom-[10%] h-2.5 w-2.5 rounded-sm"
              style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.31) % 2.6}s`, background: ["#ff2e88", "#fde68a", "#a78bfa", "#7dd3fc"][i % 4] }} />
          ))}
        </div>
      ) : null}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-end gap-4 overflow-y-auto p-4">
        <div className="flex items-end justify-center">
          {members.map((t, i) => (
            <Portrait key={t.id} look={t.look} crop="full" cutout title={t.name}
              className={`ms-dance aspect-[448/608] w-[min(22vw,13rem)] object-contain drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_75%,transparent)] ${i === 1 ? "z-10 -mx-4 scale-110" : ""}`} />
          ))}
        </div>
        <div className="ms-fade w-full max-w-[40rem] rounded-2xl border border-white/15 bg-black/80 p-5 text-center backdrop-blur">
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff7ab8]">{copy.showcaseResult} · {copy.songs[r.song]}</p>
          <p className="mt-2 flex items-center justify-center gap-3">
            <span className="font-display text-5xl text-amber-200">{r.score}</span>
            <RankBadge rank={r.grade} />
          </p>
          <p className="mt-2 text-sm text-zinc-200">{copy.showcaseLines[r.grade]}</p>
          <p className="mt-3 text-xs text-zinc-400">{copy.showcasePrize}</p>
          <p className="text-sm font-semibold">+{formatWon(r.money, locale)} · +{r.fans} {copy.fans.toLowerCase()} · +{r.fame} {copy.fame.toLowerCase()}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button type="button" disabled={sharing} onClick={() => void share()} className="rounded-full border border-[#ff7ab8]/60 px-5 py-2.5 font-semibold text-[#ffb3d6] hover:bg-white/10 disabled:opacity-50">
              {sharing ? "…" : shareButton(locale)}
            </button>
            <button type="button" onClick={onDone} className="rounded-full bg-violet-600 px-6 py-2.5 font-semibold hover:bg-violet-500">{copy.backToAgency}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
