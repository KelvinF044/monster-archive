"use client";

import type { Locale } from "@/lib/i18n/config";

import { beforeWorks } from "../agency/room-life";
import { Abandoned, UnderWorks } from "../agency/works";
import { getFacilitiesCopy } from "../content/facilities-copy";
import { formatWon } from "../copy";
import type { GameState } from "../engine";
import { buildingOf, STAFF_ROLES, staffIn, WORK, workBlocked, workProgress, WORKS } from "../facilities";
import { IconCheck, IconHammer, IconLock } from "../icons";
import type { Copy } from "../ui/shared";
import { ROLE_LOOK, roomUrl, WORK_PICTURE } from "./look";
import { fill } from "./scene-lines";
import { getSheetCopy } from "./sheet-copy";
import type { Sheet } from "./Sheets";
import StaffPortrait from "./StaffPortrait";
import { roomLabel } from "./Works";

/** The two doors of the agency tab: the room that comes next (or is being built), and the four desks of the staff. */
export default function AgencyDoors({ game, copy, locale, onOpen }: { game: GameState; copy: Copy; locale: Locale; onOpen: (s: Sheet) => void }) {
  const f = getFacilitiesCopy(locale), x = getSheetCopy(locale);
  const now = workProgress(game), { done } = buildingOf(game);
  // The next goal: one that can start today, or else the first one still closed.
  const next = now?.id ?? WORKS.find((w) => workBlocked(game, w) === null) ?? WORKS.find((w) => !done.includes(w)) ?? null;
  const ready = next !== null && workBlocked(game, next) === null;
  const people = STAFF_ROLES.map((role) => ({ role, person: staffIn(game, role) })), missing = people.filter((p) => !p.person).length;
  const daysText = now ? (now.daysLeft <= 1 ? f.renovations.lastDay : fill(f.renovations.daysLeft, { days: now.daysLeft })) : null;
  return (
    <div className="grid gap-3">
      <button type="button" data-testid="open-works" onClick={() => onOpen({ id: "works", work: next ?? undefined })} className="group relative h-36 overflow-hidden rounded-2xl border-2 border-[#f3e6cf]/70 text-left hover:border-white">
        <span aria-hidden="true" className="ms-agency absolute inset-0 block overflow-hidden">
          <i className={`absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none ${next ? "brightness-[0.62] grayscale-[0.6]" : ""}`} style={{ backgroundImage: roomUrl(next ? beforeWorks(WORK_PICTURE[next]) : "cafe") }} />
          {now ? <UnderWorks progress={now.progress} /> : next ? <Abandoned dust={false} /> : null}
          <i className="absolute inset-0 bg-[linear-gradient(to_top,rgba(12,6,20,0.92),transparent_70%)]" />
        </span>
        <span className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
          <span className="min-w-0"><b className="block font-display text-2xl font-normal leading-none text-white">{f.renovations.title}</b><span className="mt-1 block text-[0.8rem] leading-tight text-zinc-200">{daysText ?? x.roomsReady(done.length, WORKS.length)}</span></span>
          {next ? (
            <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.8rem] font-bold ${now ? "bg-[#ffd21f] text-black" : ready ? "bg-[#ff2e88] text-white" : "bg-black/75 text-zinc-200"}`}>{now || ready ? <IconHammer size={16} /> : <IconLock size={15} duo={false} />}{now ? roomLabel(next, copy) : `${roomLabel(next, copy)} · ${formatWon(WORK[next].cost, locale)}`}</span>
          ) : <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"><IconCheck size={20} strokeWidth={3} /></span>}
        </span>
        {now ? <i aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-black/60"><i className="block h-full origin-left bg-[#ffd21f]" style={{ transform: `scaleX(${Math.max(0.03, now.progress)})` }} /></i> : null}
      </button>
      <button type="button" data-testid="open-staff" onClick={() => onOpen({ id: "staff" })} className="relative overflow-hidden rounded-2xl border-2 border-white/15 bg-cover bg-center p-3 text-left hover:border-white" style={{ backgroundImage: `linear-gradient(110deg, rgba(30,12,60,0.95), rgba(60,16,70,0.72)), ${roomUrl("office")}` }}>
        <span className="flex items-baseline justify-between gap-2"><b className="font-display text-2xl font-normal leading-none text-white">{f.staff.title}</b><span className="text-[0.8rem] font-semibold text-[#ffb3d4]">{missing ? x.openStaff(missing) : null}</span></span>
        <span className="mt-2.5 grid grid-cols-4 gap-2">
          {people.map(({ role, person }) => {
            const { Icon, colour } = ROLE_LOOK[role];
            return (
              <span key={role} className="flex min-w-0 flex-col items-center gap-1 text-center">
                {person ? <StaffPortrait id={person.id} className="h-14 w-14 rounded-full border-[3px] border-white" /> : <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-dashed bg-black/40" style={{ borderColor: colour, color: colour }}><Icon size={26} /></span>}
                <span className="text-[0.7rem] font-semibold leading-[1.1] text-zinc-100">{f.staff.roles[role].area}</span>
              </span>
            );
          })}
        </span>
      </button>
    </div>
  );
}
