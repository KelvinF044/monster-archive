"use client";

import type { Locale } from "@/lib/i18n/config";

import { getFacilitiesCopy, harmonyLevel } from "../content/facilities-copy";
import type { GameState } from "../engine";
import { IconCalendar, IconLock, IconTrainees } from "../icons";
import { groupSessions, harmonyOf, plannerOpen, routineOf, weekdayOf } from "../routine";
import { BLOCK_LOOK, colourOf, ROOM_PICTURE, roomUrl } from "./look";
import { getSheetCopy } from "./sheet-copy";
import type { Sheet } from "./Sheets";

/** Doors of the routine above the list of trainees: how the group is doing, the week on the fridge, and training together. */
export default function RoutineBar({ game, locale, onOpen }: { game: GameState; locale: Locale; onOpen: (s: Sheet) => void }) {
  const f = getFacilitiesCopy(locale), x = getSheetCopy(locale);
  const value = harmonyOf(game), level = f.harmony.levels[harmonyLevel(value)].name;
  const open = plannerOpen(game), week = routineOf(game).group, today = weekdayOf(game.day);
  const session = groupSessions(game)[0];
  const apart = 1 - value / 100;
  const tile = "relative flex min-h-[4.6rem] min-w-0 lg:min-h-[5rem] flex-col justify-between overflow-hidden rounded-2xl p-2 text-left transition-transform hover:-translate-y-0.5 motion-reduce:transform-none";
  return (
    <div className="mb-2 lg:mb-3">
      <div className={`grid gap-2 ${open ? "grid-cols-[1.15fr_1fr_1fr]" : "grid-cols-2"}`}>
        <button type="button" data-testid="open-harmony" onClick={() => onOpen({ id: "harmony" })} aria-label={`${f.harmony.title}: ${Math.round(value)}. ${level}`} className={`${tile} bg-[linear-gradient(130deg,#3a1573,#7a1658)]`}>
          <svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full opacity-60">
            {[0, 1, 2, 3].map((i) => <path key={i} d={wave(i, apart)} fill="none" stroke={colourOf(i)} strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
          </svg>
          <b className="relative font-display text-3xl font-normal leading-none text-white [text-shadow:0_2px_6px_#1a0833]">{Math.round(value)}</b>
          <span className="relative text-[0.72rem] font-semibold leading-tight text-white [text-shadow:0_1px_4px_#1a0833]">{level}</span>
        </button>
        {open ? (
          <button type="button" data-testid="open-planner" onClick={() => onOpen({ id: "planner" })} className={`${tile} ms-fridge !shadow-[inset_0_0_0_2px_rgba(255,255,255,0.4)]`}>
            <span aria-hidden="true" className="flex w-full items-end gap-[3px] rounded-md bg-[#fff6e6] p-1 shadow lg:p-1.5">
              {Array.from({ length: 7 }, (_, i) => <i key={i} className={`flex-1 rounded-[2px] ${i === today ? "h-4 ring-2 ring-[#ff2e88] lg:h-5" : "h-3 lg:h-4"}`} style={{ background: week ? BLOCK_LOOK[week[i].kind].edge : "#ead6bd" }} />)}
            </span>
            <span className="self-start rounded-md bg-[#8d1440] px-1.5 py-0.5 text-[0.72rem] font-bold leading-[1.1] text-white">{f.planner.title}</span>
          </button>
        ) : null}
        <button type="button" data-testid="open-group" onClick={() => onOpen({ id: "group" })} disabled={game.trainees.length < 2} className={`${tile} bg-cover bg-center disabled:opacity-50`} style={{ backgroundImage: `linear-gradient(to top, rgba(20,6,40,0.88), rgba(20,6,40,0.25)), ${roomUrl(ROOM_PICTURE[session?.room ?? "dance"])}` }}>
          <span className={`flex h-7 items-center gap-1 self-start rounded-full px-2 text-white ${session ? "bg-[#ff2e88]" : "bg-black/60"}`}><IconTrainees size={17} />{session ? <b className="text-sm leading-none tabular-nums">{session.members.length}</b> : null}</span>
          <span className="text-[0.76rem] font-bold leading-[1.1] text-white">{f.group.title}</span>
        </button>
      </div>
      {open ? null : (
        <p data-testid="planner-locked" className="mt-2 flex items-center gap-2 rounded-xl border border-dashed border-[#8fd6c8]/50 bg-[#8fd6c8]/10 px-3 py-1.5 text-xs leading-snug text-[#c9f3ea]"><span className="relative shrink-0 text-[#a5ebdd]"><IconCalendar size={22} /><IconLock size={12} duo={false} className="absolute -bottom-1 -right-1.5" /></span><span className="pl-1">{x.plannerLocked}</span></p>
      )}
    </div>
  );
}

/** The same threads as the harmony window, standing still. */
function wave(i: number, apart: number) {
  let d = "";
  for (let k = 0; k <= 24; k += 1) d += `${k ? "L" : "M"}${k * 5} ${(30 + apart * (i - 1.5) * 9 + Math.sin(k / (3.6 - apart * i * 0.45) + apart * i * 1.7) * 11).toFixed(1)}`;
  return d;
}
