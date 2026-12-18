"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import type { Locale } from "@/lib/i18n/config";

import { formatDate, formatWon, getCopy } from "./copy";
import {
  ATTRS, ECONOMY, SAVE_KEY, advanceDay, assignJob, auditionLocked, canTakeJob, dateOf, dismissAudition,
  hireCandidates, hireTeacher, loadGame, monthlyCost, newGame, openAudition, rankOf, rollFirstAudition,
  setActivity, takeBankLoan, teacherOffers, toggleClasses,
  type Activity, type Attr, type AuditionKind, type Candidate, type DayEvent, type GameState, type JobOffer, type Rank, type Trainee,
} from "./engine";
import Portrait, { MENTOR_LOOK } from "./portrait";
import Backdrop from "./backdrops";
import Building from "./building";
import { getScene, type Line } from "./story";

type Copy = ReturnType<typeof getCopy>;
type Tab = "trainees" | "jobs" | "agency" | "auditions" | "goals";

const SPEED_MS = [0, 4000, 2000, 900];

const RANK_STYLE: Record<Rank, string> = {
  D: "bg-zinc-700 text-zinc-100",
  C: "bg-sky-700 text-white",
  B: "bg-emerald-600 text-white",
  A: "bg-violet-600 text-white",
  S: "bg-amber-400 text-black",
  SS: "bg-gradient-to-r from-[#ff2e88] to-amber-300 text-black",
};

export default function MonsterStageGame() {
  const { locale, setLocale } = useLanguage();
  const copy = getCopy(locale);
  const [game, setGame] = useState<GameState | null>(null);
  const [zoom, setZoom] = useState(1);

  // Big monitors (2K/4K): scale the whole game up so it fills the screen instead of
  // sitting small in the middle. Layout is designed for ~1600px wide.
  useEffect(() => {
    const fit = () => setZoom(Math.min(2.4, Math.max(1, window.innerWidth / 1600)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // Load the save only in the browser so the server render never disagrees with it.
  useEffect(() => {
    const saved = loadGame(window.localStorage.getItem(SAVE_KEY));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the browser save
    setGame(saved ?? newGame());
  }, []);

  useEffect(() => {
    if (game) window.localStorage.setItem(SAVE_KEY, JSON.stringify(game));
  }, [game]);

  const reset = useCallback(() => {
    if (!window.confirm(copy.confirmReset)) return;
    window.localStorage.removeItem(SAVE_KEY);
    setGame(newGame());
  }, [copy.confirmReset]);

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b0814] text-zinc-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(255,46,136,0.12),transparent_55%)]" />
      <div className="relative mx-auto flex min-h-full w-full flex-col px-3 pb-6 pt-3 sm:px-6" style={{ zoom: zoom > 1 ? zoom : undefined, ["--ms-zoom" as string]: zoom }}>
        <header className="mb-3 flex items-center justify-between gap-2 text-xs">
          <Link href="/games/daily-archive" aria-label={copy.backToSite} className="rounded-full border border-white/15 px-3 py-1.5 text-zinc-300 hover:bg-white/10">
            ←<span className="hidden sm:inline"> {copy.backToSite}</span>
          </Link>
          <span className="flex flex-col items-center leading-tight sm:flex-row sm:gap-2">
            <span className="font-display text-base tracking-wide text-violet-200 sm:text-lg">{copy.title}</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-300">{copy.prototype}</span>
          </span>
          <div className="flex gap-1.5">
            <div className="flex rounded-full border border-white/15 p-0.5" role="group" aria-label="Idioma / Language">
              {(["pt-BR", "en"] as const).map((l) => (
                <button key={l} type="button" onClick={() => setLocale(l)} aria-pressed={locale === l}
                  className={`rounded-full px-2.5 py-1 font-semibold ${locale === l ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-zinc-100"}`}>
                  {l === "pt-BR" ? "PT" : "EN"}
                </button>
              ))}
            </div>
            {game && game.step !== "intro" ? (
              <button type="button" onClick={reset} className="hidden rounded-full border border-white/15 px-3 py-1.5 text-zinc-400 hover:bg-white/10 sm:block">
                {copy.newGame}
              </button>
            ) : null}
          </div>
        </header>

        {!game ? null : <Screen game={game} setGame={setGame} copy={copy} locale={locale} reset={reset} />}
      </div>
    </div>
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
    case "news":
      return <Scene lines={getScene(locale, "news", vars)} copy={copy} onDone={() => setGame({ ...game, step: "phase-done", phaseDone: true })} />;
    case "phase-done":
      return (
        <div className="mx-auto mt-10 max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
          <p className="font-display text-3xl text-violet-200">{copy.phaseDoneTitle}</p>
          <p className="mt-3 text-sm text-zinc-300">{copy.phaseDoneText}</p>
          <p className="mt-4 text-xs text-zinc-400">{copy.summary(game.trainees.length, formatWon(game.money, locale), game.fans)}</p>
          <div className="mt-6 flex flex-col gap-2">
            <button type="button" onClick={() => setGame({ ...game, step: "hub" })} className="rounded-full bg-violet-600 px-5 py-3 font-semibold hover:bg-violet-500">{copy.keepPlaying}</button>
            <button type="button" onClick={reset} className="rounded-full border border-white/15 px-5 py-3 text-sm text-zinc-300">{copy.newGame}</button>
          </div>
        </div>
      );
    default:
      return <Hub game={game} setGame={setGame} copy={copy} locale={locale} reset={reset} />;
  }
}

/* ------------------------------------------------------------------ */
/* Story scenes                                                        */
/* ------------------------------------------------------------------ */

function Scene({ lines, copy, onDone }: { lines: Line[]; copy: Copy; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const line = lines[index];
  const advance = () => (index + 1 >= lines.length ? onDone() : setIndex(index + 1));

  return (
    <div className="relative -mx-3 flex min-h-[calc(100dvh/var(--ms-zoom,1)-64px)] flex-1 flex-col overflow-hidden sm:mx-0 sm:rounded-3xl sm:border sm:border-white/10">
      <div key={line.bg} className="ms-fade absolute inset-0"><Backdrop id={line.bg ?? "city"} /></div>
      <div className="relative z-10 mt-auto w-full p-3 sm:p-6 lg:p-10">
        <div className="mx-auto w-full max-w-4xl">
          {line.speaker === "news" ? (
            <div className="mx-auto mb-4 max-w-2xl rounded-2xl border-2 border-zinc-300 bg-[#f4efe4] p-5 text-zinc-900 shadow-2xl">
              <p className="border-b-2 border-zinc-900 pb-1 font-display text-xl tracking-wider">{copy.news}</p>
              <p className="mt-3 font-serif text-lg font-bold leading-snug lg:text-2xl">{line.text}</p>
            </div>
          ) : null}
          {line.speaker === "mentor" ? (
            <Portrait look={MENTOR_LOOK} size={150} className="mb-[-12px] ml-4 shrink-0 drop-shadow-2xl lg:h-[220px] lg:w-[220px]" title={copy.mentor} />
          ) : null}
          {line.speaker !== "news" ? (
            <button type="button" onClick={advance} className="relative block w-full rounded-2xl border border-white/15 bg-black/75 p-5 text-left shadow-xl backdrop-blur hover:border-violet-400/60 lg:p-7">
              {line.speaker === "mentor" ? <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[#ff7ab8] lg:text-sm">{copy.mentor}</p> : null}
              <p className={`lg:text-xl ${line.speaker === "narrator" ? "italic text-zinc-200" : "text-zinc-50"}`}>{line.text}</p>
              <p className="mt-3 text-right text-xs text-zinc-400">{copy.next} ▸</p>
            </button>
          ) : (
            <button type="button" onClick={advance} className="mx-auto block w-full max-w-2xl rounded-full bg-violet-600 py-3 font-semibold hover:bg-violet-500">{copy.next}</button>
          )}
          <div className="mt-3 flex items-center justify-between text-xs text-zinc-300">
            <span className="rounded bg-black/50 px-2 py-0.5">{index + 1}/{lines.length}</span>
            <button type="button" onClick={onDone} className="rounded bg-black/50 px-2 py-0.5 underline-offset-2 hover:underline">{copy.skip}</button>
          </div>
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
    <form
      className="mx-auto mt-8 w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6"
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
  );
}

/* ------------------------------------------------------------------ */
/* Auditions                                                           */
/* ------------------------------------------------------------------ */

function RankBadge({ rank }: { rank: Rank }) {
  return <span className={`inline-flex min-w-8 justify-center rounded-md px-1.5 py-0.5 text-xs font-black ${RANK_STYLE[rank]}`}>{rank}</span>;
}

function AttrBars({ attrs, copy, compact }: { attrs: Record<string, number>; copy: Copy; compact?: boolean }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-3 ${compact ? "gap-y-1" : "gap-y-1.5"} text-[11px]`}>
      {ATTRS.map((attr) => (
        <li key={attr}>
          <div className="flex justify-between text-zinc-400"><span>{copy.attrs[attr]}</span><span className="tabular-nums text-zinc-200">{Math.floor(attrs[attr])}</span></div>
          <div className="mt-0.5 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-[#ff7ab8]" style={{ width: `${attrs[attr]}%` }} /></div>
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
    <section>
      <h1 className="font-display text-2xl text-violet-200 sm:text-3xl">{first ? copy.firstAuditionTitle : copy.auditionTitle(kindLabel)}</h1>
      <p className="mt-1 text-sm text-zinc-400">{first ? copy.firstAuditionHint((pickExactly ?? 0) - picked.length) : copy.auditionHint}</p>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {game.candidates.map((c) => {
          const on = picked.includes(c.id);
          return (
            <button key={c.id} type="button" onClick={() => toggle(c)} aria-pressed={on}
              className={`rounded-2xl border p-3 text-left transition ${on ? "border-[#ff2e88] bg-[#ff2e88]/10 ring-2 ring-[#ff2e88]/50" : "border-white/10 bg-white/5 hover:border-violet-400/60"}`}>
              <div className="flex gap-3">
                <Portrait look={c.look} size={84} className="shrink-0 rounded-xl bg-gradient-to-b from-violet-500/25 to-transparent" title={c.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><RankBadge rank={c.rank} /><span className="truncate font-semibold">{c.name}</span></div>
                  <p className="mt-1 text-xs text-zinc-400">{copy.age(c.age)} · {copy.origins[c.origin]}</p>
                  <p className="text-xs text-zinc-400">{copy.potential}: <span className="text-zinc-200">{c.potential}</span></p>
                  <p className="mt-1 text-xs font-semibold text-amber-200">{c.cost === 0 ? copy.free : formatWon(c.cost, locale)}</p>
                </div>
              </div>
              <div className="mt-3"><AttrBars attrs={c.attrs} copy={copy} compact /></div>
            </button>
          );
        })}
      </div>
      <div className="sticky bottom-0 mt-4 flex flex-col gap-2 bg-gradient-to-t from-[#0b0814] via-[#0b0814] to-transparent pb-2 pt-4 sm:flex-row">
        <button type="button" disabled={!canHire} onClick={() => onHire(picked)}
          className="flex-1 rounded-full bg-violet-600 py-3 font-semibold enabled:hover:bg-violet-500 disabled:opacity-40">
          {first ? copy.hire : copy.hireCost(formatWon(total, locale))}
        </button>
        {onLeave ? <button type="button" onClick={onLeave} className="rounded-full border border-white/15 px-5 py-3 text-sm text-zinc-300">{copy.leave}</button> : null}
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
  const [jobPicker, setJobPicker] = useState<JobOffer | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const gameRef = useRef(game);
  const money = useCallback((n: number) => formatWon(n, locale), [locale]);

  useEffect(() => { gameRef.current = game; }, [game]);

  const tutorialDone = game.objectives.teacher && game.objectives.week && game.objectives.job;
  const showTutorialScene = tutorialDone && !game.seen.includes("tutorialDone");
  const auditionOpen = game.candidates.length > 0 && game.auditionKind !== "first";
  const paused = speed === 0 || showTutorialScene || auditionOpen || jobPicker !== null;

  const pushToasts = useCallback((events: DayEvent[]) => {
    if (!events.length) return;
    const texts = events.map((e) => {
      const fn = copy.events[e.key as keyof typeof copy.events] as (v: Record<string, string | number>, m: (n: number) => string) => string;
      return fn ? fn(e.vars ?? {}, money) : e.key;
    });
    setToasts((list) => [...texts.map((text) => ({ id: Math.random(), text })), ...list].slice(0, 4));
  }, [copy, money]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      const { state, events } = advanceDay(gameRef.current);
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

  if (auditionOpen) {
    return <Audition game={game} copy={copy} locale={locale} onHire={(ids) => setGame(hireCandidates(game, ids))} onLeave={() => setGame(dismissAudition(game))} />;
  }

  const date = dateOf(game.day);
  const tabs: Tab[] = ["trainees", "jobs", "agency", "auditions", "goals"];
  const labels = {
    office: copy.rooms.office, practice: copy.rooms.practice, rest: copy.rooms.rest, studio: copy.rooms.studio,
    entrance: copy.rooms.entrance, locked: copy.rooms.locked, away: copy.rooms.away, attrs: copy.attrs,
  };
  const select = (id: string) => { setSelected(id); setTab("trainees"); };

  return (
    <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(360px,30%)] 2xl:gap-6">
      {/* Left: status bar + building */}
      <div className="flex min-w-0 flex-col gap-3">
        <div className="rounded-2xl border border-white/10 bg-black/40 px-3 py-2 backdrop-blur sm:px-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-violet-200 2xl:text-lg">{game.agencyName}</p>
              <p className="text-xs text-zinc-400 2xl:text-sm">{formatDate(date, locale)} · {copy.day} {game.day + 1}</p>
            </div>
            <div className="grid flex-1 grid-cols-3 gap-2 text-center text-xs sm:max-w-md 2xl:text-sm">
              <Stat label={copy.money} value={money(game.money)} warn={game.money < 0} />
              <Stat label={copy.fame} value={String(game.fame)} />
              <Stat label={copy.fans} value={game.fans.toLocaleString(locale)} />
            </div>
            <div className="flex items-center gap-1" role="group" aria-label="speed">
              {[0, 1, 2, 3].map((sp) => (
                <button key={sp} type="button" onClick={() => setSpeed(sp)} aria-pressed={speed === sp} aria-label={sp === 0 ? copy.pause : copy.speed(sp)} title={sp === 0 ? copy.pause : copy.speed(sp)}
                  className={`h-9 min-w-9 rounded-lg px-2 text-sm font-bold 2xl:h-11 2xl:min-w-11 ${speed === sp ? "bg-violet-600 text-white" : "bg-white/10 text-zinc-300 hover:bg-white/15"}`}>
                  {sp === 0 ? "❚❚" : "▶".repeat(sp)}
                </button>
              ))}
            </div>
          </div>
          {game.money < 0 ? <p className="mt-2 rounded-lg bg-red-500/15 px-3 py-1.5 text-xs text-red-200">{copy.bankrupt}</p> : null}
        </div>
        <Building game={game} labels={labels} selectedId={selected} onSelect={select} dayMs={paused ? 0 : SPEED_MS[speed]} />
        <p className="hidden text-xs text-zinc-500 lg:block">{copy.buildingHint}</p>
      </div>

      {/* Right: management panel */}
      <aside className="@container flex min-w-0 flex-col rounded-3xl border border-white/10 bg-black/30 p-3 lg:max-h-[calc(100dvh/var(--ms-zoom,1)-90px)] lg:overflow-hidden">
        <nav className="mb-3 grid grid-cols-5 gap-1 rounded-2xl bg-white/5 p-1">
          {tabs.map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)}
              className={`relative truncate rounded-xl px-1 py-2 text-[11px] @sm:text-sm ${tab === t ? "bg-violet-600 font-semibold text-white" : "text-zinc-300 hover:bg-white/10"}`}>
              {copy.tabs[t]}
              {t === "goals" && !tutorialDone ? <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#ff2e88]" /> : null}
            </button>
          ))}
        </nav>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {tab === "trainees" ? <TraineesTab game={game} setGame={setGame} copy={copy} selected={selected} onSelect={setSelected} /> : null}
          {tab === "jobs" ? <JobsTab game={game} copy={copy} money={money} onPick={setJobPicker} /> : null}
          {tab === "agency" ? <AgencyTab game={game} setGame={setGame} copy={copy} money={money} reset={reset} /> : null}
          {tab === "auditions" ? <AuditionsTab game={game} setGame={setGame} copy={copy} money={money} /> : null}
          {tab === "goals" ? <GoalsTab game={game} copy={copy} locale={locale} money={money} /> : null}
        </div>
      </aside>

      {jobPicker ? (
        <JobPicker job={jobPicker} game={game} copy={copy} money={money} onClose={() => setJobPicker(null)}
          onPick={(traineeId) => { setGame(assignJob(game, jobPicker.id, traineeId)); setJobPicker(null); }} />
      ) : null}

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center gap-2 px-3" aria-live="polite">
        {toasts.map((t) => (
          <p key={t.id} className="max-w-md rounded-full border border-white/10 bg-black/85 px-4 py-2 text-center text-xs text-zinc-100 shadow-lg 2xl:text-sm">{t.text}</p>
        ))}
      </div>
    </div>
  );
}
function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-xl bg-white/5 px-2 py-1.5">
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">{label}</p>
      <p className={`whitespace-nowrap font-semibold tabular-nums ${warn ? "text-red-300" : "text-zinc-100"}`}>{value}</p>
    </div>
  );
}

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="text-[11px]">
      <div className="flex justify-between text-zinc-400"><span>{label}</span><span className="tabular-nums text-zinc-200">{Math.round(value)}</span></div>
      <div className="mt-0.5 h-1.5 rounded-full bg-white/10"><div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function activityValue(a: Activity) {
  return a.kind === "train" ? `train:${a.attr}` : a.kind;
}

function TraineesTab({ game, setGame, copy, selected, onSelect }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; selected: string | null; onSelect: (id: string | null) => void;
}) {
  if (!game.trainees.length) return <p className="text-sm text-zinc-400">{copy.noTrainees}</p>;
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-violet-200">{copy.groupProgress(game.trainees.length)}</p>
      <ul className="grid grid-cols-1 gap-2 @2xl:grid-cols-2">
        {game.trainees.map((t) => (
          <li key={t.id}>
            <TraineeRow trainee={t} copy={copy} open={selected === t.id} onToggle={() => onSelect(selected === t.id ? null : t.id)}
              onActivity={(a) => setGame(setActivity(game, t.id, a))} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function TraineeRow({ trainee: t, copy, open, onToggle, onActivity }: {
  trainee: Trainee; copy: Copy; open: boolean; onToggle: () => void; onActivity: (a: Activity) => void;
}) {
  const rank = rankOf(t.attrs);
  return (
    <article className={`rounded-2xl border p-2 ${open ? "border-[#ff2e88]/60 bg-[#ff2e88]/5" : "border-white/10 bg-white/5"}`}>
      <div className="flex items-center gap-2">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <Portrait look={t.look} size={48} className="shrink-0 rounded-lg bg-gradient-to-b from-violet-500/25 to-transparent" title={t.name} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5"><RankBadge rank={rank} /><span className="truncate text-sm font-semibold">{t.name}</span></span>
            <span className="mt-1 grid grid-cols-2 gap-2">
              <Meter label={copy.energy} value={t.energy} color={t.energy < 30 ? "bg-red-400" : "bg-emerald-400"} />
              <Meter label={copy.mood} value={t.mood} color={t.mood < 35 ? "bg-orange-400" : "bg-sky-400"} />
            </span>
          </span>
        </button>
      </div>
      {t.activity.kind === "job" ? (
        <p className="mt-2 rounded-xl bg-amber-400/15 px-3 py-1.5 text-xs text-amber-200">{copy.onJob(t.activity.daysLeft)}</p>
      ) : (
        <select aria-label={copy.activity} value={activityValue(t.activity)}
          onChange={(e) => {
            const v = e.target.value;
            onActivity(v === "rest" ? { kind: "rest" } : { kind: "train", attr: v.split(":")[1] as Attr });
          }}
          className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-zinc-100">
          <option value="rest">{copy.rest}</option>
          {ATTRS.map((a) => <option key={a} value={`train:${a}`}>{copy.train(copy.attrs[a])}</option>)}
        </select>
      )}
      {open ? (
        <div className="mt-2 border-t border-white/10 pt-2">
          <p className="mb-2 text-xs text-zinc-400">{copy.age(t.age)} · {copy.origins[t.origin]} · {copy.potential} {t.potential}</p>
          <AttrBars attrs={t.attrs} copy={copy} compact />
        </div>
      ) : null}
    </article>
  );
}

function JobsTab({ game, copy, money, onPick }: { game: GameState; copy: Copy; money: (n: number) => string; onPick: (j: JobOffer) => void }) {
  const active = game.trainees.filter((t) => t.activity.kind === "job");
  return (
    <div>
      <p className="mb-3 text-sm text-zinc-400">{copy.jobsIntro}</p>
      {game.jobs.length === 0 ? <p className="text-sm text-zinc-500">{copy.noJobs}</p> : null}
      <div className="grid grid-cols-1 gap-3 @lg:grid-cols-2">
        {game.jobs.map((job) => (
          <article key={job.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-wider text-[#ff7ab8]">{copy.jobKinds[job.kind]}</p>
            <p className="font-semibold">{copy.clients[job.client % copy.clients.length]}</p>
            <p className="mt-2 text-lg font-bold text-amber-200">{money(job.pay)}</p>
            <p className="text-xs text-zinc-400">
              {copy.jobDays(job.days)} · {job.need ? copy.jobNeeds(copy.attrs[job.need.attr], job.need.min) : copy.jobAnyone}
              {job.fans ? ` · +${job.fans} ${copy.fans.toLowerCase()}` : ""}
            </p>
            <p className="text-[11px] text-zinc-500">{copy.jobExpires(job.expiresDay - game.day)}</p>
            <button type="button" onClick={() => onPick(job)} className="mt-3 w-full rounded-full bg-violet-600 py-2 text-sm font-semibold hover:bg-violet-500">{copy.sendTrainee}</button>
          </article>
        ))}
      </div>
      {active.length ? (
        <div className="mt-5">
          <h2 className="mb-2 text-sm font-semibold text-zinc-300">{copy.inProgress}</h2>
          <ul className="space-y-1 text-sm text-zinc-400">
            {active.map((t) => <li key={t.id}>{t.name} · {t.activity.kind === "job" ? copy.onJob(t.activity.daysLeft) : ""}</li>)}
          </ul>
        </div>
      ) : null}
      <div className="mt-5 rounded-2xl border border-dashed border-white/15 p-4 text-sm text-zinc-500">
        <p className="font-semibold text-zinc-400">🔒 {copy.lockedJobs}</p>
        <p className="mt-1">{copy.lockedJobList}</p>
      </div>
    </div>
  );
}

function JobPicker({ job, game, copy, money, onPick, onClose }: {
  job: JobOffer; game: GameState; copy: Copy; money: (n: number) => string; onPick: (id: string) => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 p-3 sm:items-center" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141022] p-4" onClick={(e) => e.stopPropagation()}>
        <p className="text-xs uppercase tracking-wider text-[#ff7ab8]">{copy.jobKinds[job.kind]} · {money(job.pay)}</p>
        <p className="mb-3 text-sm text-zinc-400">{job.need ? copy.jobNeeds(copy.attrs[job.need.attr], job.need.min) : copy.jobAnyone}</p>
        <ul className="max-h-[60vh] space-y-2 overflow-y-auto">
          {game.trainees.map((t) => {
            const ok = canTakeJob(t, job);
            return (
              <li key={t.id}>
                <button type="button" disabled={!ok} onClick={() => onPick(t.id)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2 text-left enabled:hover:border-violet-400 disabled:opacity-40">
                  <Portrait look={t.look} size={44} className="rounded-lg" />
                  <span className="flex-1 text-sm">
                    <span className="block font-semibold">{t.name}</span>
                    <span className="text-xs text-zinc-400">
                      {job.need ? `${copy.attrs[job.need.attr]} ${Math.floor(t.attrs[job.need.attr])} · ` : ""}{copy.energy} {Math.round(t.energy)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={onClose} className="mt-3 w-full rounded-full border border-white/15 py-2 text-sm text-zinc-300">✕</button>
      </div>
    </div>
  );
}

function AgencyTab({ game, setGame, copy, money, reset }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; money: (n: number) => string; reset: () => void;
}) {
  const offers = useMemo(() => teacherOffers(game), [game]);
  return (
    <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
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
      <section className="space-y-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <h2 className="font-semibold text-violet-200">{copy.financeTitle}</h2>
          <p className="mt-2 flex justify-between"><span className="text-zinc-400">{copy.monthly}</span><span>{money(monthlyCost(game))}</span></p>
          <p className="flex justify-between"><span className="text-zinc-400">{copy.loan}</span><span>{money(game.loan)}</span></p>
          <button type="button" onClick={() => setGame(takeBankLoan(game))} className="mt-3 rounded-full border border-white/20 px-4 py-1.5 text-xs hover:bg-white/10">
            {copy.takeLoan(money(ECONOMY.bankLoan))}
          </button>
          <p className="mt-1 text-[11px] text-zinc-500">{copy.loanHint}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <h2 className="font-semibold text-violet-200">{copy.buildingTitle}</h2>
          <p className="mt-2 text-zinc-400">{copy.buildingText}</p>
        </div>
        <button type="button" onClick={reset} className="w-full rounded-full border border-white/15 py-2 text-xs text-zinc-400 sm:hidden">{copy.newGame}</button>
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
      <div className="grid grid-cols-1 gap-3 @xl:grid-cols-3">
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

function GoalsTab({ game, copy, locale, money }: { game: GameState; copy: Copy; locale: Locale; money: (n: number) => string }) {
  const goals = ["teacher", "week", "job"] as const;
  return (
    <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h2 className="font-semibold text-violet-200">{copy.goalsTitle}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {goals.map((g) => (
            <li key={g} className="flex items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${game.objectives[g] ? "bg-emerald-500 text-black" : "border border-white/30"}`}>{game.objectives[g] ? "✓" : ""}</span>
              <span className={game.objectives[g] ? "text-zinc-500 line-through" : ""}>{copy.goals[g]}</span>
            </li>
          ))}
          <li className="flex items-center gap-2">
            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${game.phaseDone ? "bg-emerald-500 text-black" : "border border-white/30"}`}>{game.phaseDone ? "✓" : ""}</span>
            <span className={game.phaseDone ? "text-zinc-500 line-through" : ""}>{copy.goalYearEnd}</span>
          </li>
        </ul>
        <p className="mt-4 text-sm text-zinc-300">{copy.groupProgress(game.trainees.length)}</p>
      </section>
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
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
