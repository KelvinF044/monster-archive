"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState, type CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { beforeWorks, RoomArt } from "../agency/room-life";
import { Abandoned, UnderWorks } from "../agency/works";
import { getFacilitiesCopy } from "../content/facilities-copy";
import { formatWon } from "../copy";
import { dateOf, type GameState } from "../engine";
import { buildingOf, CAFE_FIRST_DAY, practiceRoom, ROOM_SEATS, startWork, textKey, WORK, workBlocked, workProgress, WORKS, type WorkId } from "../facilities";
import { IconCalendar, IconCheck, IconHammer, IconLock, IconMoney, IconSparkle, IconSpot } from "../icons";
import { DUR, EASE } from "../motion-tokens";
import { useSfx } from "../sfx/useSfx";
import type { Copy } from "../ui/shared";
import { roomUrl, WORK_PICTURE } from "./look";
import { castFor, fill, spokenLines } from "./scene-lines";
import { getSheetCopy } from "./sheet-copy";
import SheetFrame, { CashChip, LineBox, SheetHead } from "./SheetFrame";

export const roomLabel = (id: WorkId, copy: Copy) => ({ cafe: copy.rooms.cafe, dorm: copy.rooms.dorm, studio: copy.rooms.studio, "practice-dance": copy.rooms.practice, "practice-vocal": copy.rooms.vocalRoom, "practice-rap": copy.rooms.rapRoom })[id];

/** What each closed room could be: the same place before and after, and what it costs to get there. */
export default function Works({ game, setGame, copy, locale, first, onClose }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; first?: WorkId; onClose: () => void;
}) {
  const f = getFacilitiesCopy(locale), c = f.renovations, x = getSheetCopy(locale);
  const { play } = useSfx();
  const now = workProgress(game);
  const [id, setId] = useState<WorkId>(first ?? now?.id ?? WORKS.find((w) => !buildingOf(game).done.includes(w)) ?? "cafe");
  const [asking, setAsking] = useState(false);
  /** Line of the tiny scene that plays when the works start (null: not playing). */
  const [line, setLine] = useState<number | null>(null);
  const text = c.rooms[textKey(id)], practice = practiceRoom(id);
  const blocked = workBlocked(game, id), { cost, days } = WORK[id];
  const money = (n: number) => formatWon(n, locale);
  const label = roomLabel(id, copy), title = practice ? label : text.name;
  const lines = spokenLines(text.start, castFor(game, id), { room: label.toLowerCase(), days });
  const daysText = now ? (now.daysLeft <= 1 ? c.lastDay : fill(c.daysLeft, { days: now.daysLeft })) : "";
  const why = blocked === "phase" ? (id === "cafe" ? x.opensIn(CAFE_FIRST_DAY - game.day) : x.phaseLocked) : blocked === "money" ? fill(c.noMoney, { cost: money(cost - game.money) }) : blocked === "busy" ? c.oneAtATime : null;
  const pick = (next: WorkId) => { setId(next); setAsking(false); setLine(null); };
  const confirm = () => { const next = startWork(game, id); if (next === game) return; play("stamp"); setGame(next); setAsking(false); setLine(0); };
  const month = dateOf(game.day).getUTCMonth();

  return (
    <SheetFrame id="works" label={c.title} onClose={onClose}>
      <div aria-hidden="true" className="absolute inset-0 scale-110 bg-cover bg-center opacity-50 blur-[14px]" style={{ backgroundImage: roomUrl(WORK_PICTURE[id]) }} />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(26,14,8,0.55),rgba(14,8,20,0.94)_60%)]" />
      <i aria-hidden="true" className="ms-tape absolute inset-x-0 top-0 h-1.5" />
      <SheetHead title={c.title} hint={c.hint} onClose={onClose}><CashChip money={game.money} /></SheetHead>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:gap-6 lg:overflow-hidden lg:px-6 lg:pb-6 lg:pt-3">
        <div className="relative mx-3 mt-2 shrink-0 lg:m-0 lg:min-h-0 lg:min-w-0 lg:flex-1">
          <div className="ms-stage-room relative h-[15.5rem] overflow-hidden rounded-3xl border-4 border-[#f3e6cf] bg-[#1a1230] shadow-2xl lg:h-full" data-testid="works-hero" data-room={id}>
            <Hero key={`${id}-${blocked === "done" ? "done" : blocked === "running" ? "run" : "plan"}`} id={id} month={month} state={blocked === "done" ? "done" : blocked === "running" ? "running" : "plan"} progress={now?.progress ?? 0} before={x.before} after={x.after} hint={x.compare} />
            <AnimatePresence>
              {line !== null ? (
                <m.div key="scene" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.panel, ease: EASE.out } }} exit={{ opacity: 0 }} className="absolute inset-x-2 bottom-2 z-30 lg:inset-x-6 lg:bottom-6">
                  <LineBox line={lines[line]} step={line} total={lines.length} testId="works-next" nextLabel={x.next} onNext={() => setLine(line + 1 < lines.length ? line + 1 : null)} />
                </m.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col lg:w-[31rem] lg:flex-none">
          <div className="flex-1 px-3 pb-3 pt-3 lg:min-h-0 lg:overflow-y-auto lg:p-0">
            <m.div key={id} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0, transition: { duration: DUR.panel, ease: EASE.out } }}>
              <h3 className="font-display font-normal text-3xl leading-none text-white lg:text-4xl">{title}</h3>
              <p className="mt-1.5 text-sm leading-snug text-zinc-300 lg:text-base">{blocked === "running" ? text.progress[Math.min(2, Math.floor((now?.progress ?? 0) * 3))] : text.before}</p>
              <p className="mt-2.5 flex items-start gap-2 rounded-xl bg-[#fff2a8] px-3 py-2 text-sm font-semibold leading-snug text-[#4a3200]"><IconSparkle size={18} className="mt-px shrink-0" /><span className="min-w-0 flex-1">{text.effect}</span>
                {practice ? <span className="flex shrink-0 items-center gap-1 font-display text-xl leading-none"><IconSpot size={18} />{ROOM_SEATS.before}<span aria-hidden="true">▸</span>{ROOM_SEATS.after}</span> : null}</p>
              {blocked === "done" || blocked === "running" ? null : (
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <Fact Icon={IconMoney} text={fill(c.cost, { cost: money(cost) })} bad={blocked === "money"} />
                  <Fact Icon={IconCalendar} text={fill(c.time, { days })} />
                </div>
              )}
              {blocked === "running" && now ? (
                <div className="mt-3" data-testid="works-progress">
                  <p className="flex items-center justify-between text-sm font-bold text-amber-200"><span>{daysText}</span><span className="tabular-nums">{Math.round(now.progress * 100)}%</span></p>
                  <span aria-hidden="true" className="mt-1.5 block h-4 overflow-hidden rounded-full border-2 border-[#f3e6cf] bg-black/50"><i className="ms-tape ms-power block h-full origin-left" style={{ transform: `scaleX(${Math.max(0.04, now.progress)})` }} /></span>
                </div>
              ) : null}
            </m.div>
            <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label={c.title}>
              {WORKS.map((w, i) => {
                const b = workBlocked(game, w), on = w === id, ok = b === null;
                return (
                  <button key={w} type="button" data-testid={`works-card-${w}`} data-state={b ?? "ready"} aria-pressed={on} onClick={() => pick(w)} style={{ animationDelay: `${i * 40}ms` } as CSSProperties}
                    className={`ms-rise relative h-[4.9rem] overflow-hidden rounded-xl border-2 text-left lg:h-[max(6rem,14dvh)] ${on ? "border-white" : "border-white/15 hover:border-white/50"}`}>
                    <i aria-hidden="true" className={`absolute inset-0 bg-cover bg-center ${b === "done" ? "" : "brightness-[0.62] grayscale-[0.75]"}`} style={{ backgroundImage: roomUrl(b === "done" ? WORK_PICTURE[w] : beforeWorks(WORK_PICTURE[w])) }} />
                    <i aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <span className={`absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full ${b === "done" ? "bg-emerald-500 text-white" : b === "running" ? "bg-[#ffd21f] text-black" : ok ? "bg-[#ff2e88] text-white" : "bg-black/75 text-zinc-300"}`}>{b === "done" ? <IconCheck size={14} strokeWidth={3} /> : b === "running" || ok ? <IconHammer size={15} /> : <IconLock size={13} duo={false} />}</span>
                    <span className="absolute inset-x-1.5 bottom-1 text-[0.78rem] font-bold leading-[1.1] text-white lg:text-sm">{b === "done" ? (practiceRoom(w) ? roomLabel(w, copy) : c.rooms[textKey(w)].name) : roomLabel(w, copy)}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <footer className="sticky bottom-0 z-20 shrink-0 border-t border-white/10 bg-[#120b1c] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:static lg:rounded-2xl lg:border lg:p-3">
            {blocked === "done" ? (
              <button type="button" data-testid="works-visit" onClick={onClose} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-500 font-semibold text-emerald-950 hover:bg-emerald-400"><IconCheck size={20} />{c.visit}</button>
            ) : asking ? (
              <div>
                <p className="mb-2 text-center text-sm font-medium text-white" role="alert">{c.confirm}</p>
                <div className="flex gap-2">
                  <button type="button" data-testid="works-cancel" onClick={() => setAsking(false)} className="h-12 shrink-0 rounded-full border border-white/30 px-5 font-semibold hover:bg-white/10">{copy.cancel}</button>
                  <button type="button" data-testid="works-confirm" onClick={confirm} className="ms-ready flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#ff2e88] font-semibold text-white hover:bg-[#ff4d9b]"><IconMoney size={20} />−{money(cost)}</button>
                </div>
              </div>
            ) : blocked === "running" ? (
              <p className="flex min-h-12 items-center justify-center gap-2 text-center text-sm font-semibold text-amber-200"><IconHammer size={20} />{daysText}</p>
            ) : (
              <>
                {why ? <p data-testid="works-why" className="mb-2 flex items-center justify-center gap-1.5 text-center text-sm font-medium text-amber-200"><IconLock size={16} className="shrink-0" />{why}</p> : null}
                <button type="button" data-testid="works-start" disabled={blocked !== null} onClick={() => setAsking(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ff2e88] font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:bg-white/10 disabled:text-zinc-300"><IconHammer size={20} />{c.start}</button>
              </>
            )}
          </footer>
        </div>
      </div>
    </SheetFrame>
  );
}

/** "Cost: 30 mi": the small word first when the sentence has one, then the number to remember. */
function Fact({ Icon, text, bad = false }: { Icon: typeof IconMoney; text: string; bad?: boolean }) {
  const [first, rest] = text.split(/:\s*/);
  return (
    <span className="flex min-h-14 items-center gap-2 rounded-xl bg-white/10 px-3 py-2"><Icon size={26} className={`shrink-0 ${bad ? "text-red-300" : "text-amber-200"}`} />
      <span className="min-w-0 leading-tight">{rest ? <span className="block text-xs text-zinc-300">{first}</span> : null}<b className={`block font-display font-normal text-xl font-normal leading-tight tracking-wide tabular-nums ${bad ? "text-red-200" : "text-white"}`}>{rest ?? first}</b></span></span>
  );
}

/** The room itself. A plan shows both pictures with a handle between them; it opens by itself once, to invite the finger. */
function Hero({ id, month, state, progress, before, after, hint }: { id: WorkId; month: number; state: "plan" | "running" | "done"; progress: number; before: string; after: string; hint: string }) {
  const [cut, setCut] = useState(state === "plan" ? 100 : 0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (state !== "plan") return;
    const t = window.setTimeout(() => setCut(52), 180);
    return () => window.clearTimeout(t);
  }, [state]);
  const room = WORK_PICTURE[id], small = practiceRoom(id) !== null;
  const glide = held ? undefined : "clip-path 0.7s cubic-bezier(0.22,1,0.36,1), left 0.7s cubic-bezier(0.22,1,0.36,1)";
  return (
    <>
      <div className={`absolute inset-0 overflow-hidden ${state === "done" ? "hidden" : ""}`}>
        <i aria-hidden="true" className={`absolute inset-0 bg-cover bg-center ${small ? "scale-[1.22] brightness-[0.62] saturate-[0.55]" : "brightness-[0.5] grayscale-[0.8] sepia-[0.35]"}`} style={{ backgroundImage: roomUrl(beforeWorks(room)) }} />
        {state === "running" ? <UnderWorks progress={progress} /> : <Abandoned />}
      </div>
      {state === "running" ? null : (
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 0 0 ${cut}%)`, transition: glide }}>
          <div className="ms-room-cover"><RoomArt room={room} busy locked={false} month={month} /></div>
          <i aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_10%,rgba(255,232,170,0.4),transparent_75%)]" />
        </div>
      )}
      {state === "plan" ? (
        <>
          <input type="range" min={0} max={100} value={cut} aria-label={hint} data-testid="works-compare" onPointerDown={() => setHeld(true)} onChange={(e) => { setHeld(true); setCut(Number(e.target.value)); }} className="ms-compare" />
          <i aria-hidden="true" className="ms-compare-line" style={{ left: `${cut}%`, transition: glide }}>
            <i className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#3a1d10] shadow-xl"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 7 4 12l5 5M15 7l5 5-5 5" /></svg></i>
          </i>
          <span className={`pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-black/75 px-3 py-1 text-xs font-bold text-zinc-200 transition-opacity ${cut < 18 ? "opacity-0" : ""}`}>{before}</span>
          <span className={`pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-[#fff2a8] px-3 py-1 text-xs font-bold text-[#4a3200] transition-opacity ${cut > 82 ? "opacity-0" : ""}`}>{after}</span>
        </>
      ) : null}
    </>
  );
}
