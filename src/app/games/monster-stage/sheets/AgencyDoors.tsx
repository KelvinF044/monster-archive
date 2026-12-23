"use client";

import type { Locale } from "@/lib/i18n/config";

import { beforeWorks } from "../agency/room-life";
import { Abandoned, UnderWorks } from "../agency/works";
import { getFacilitiesCopy } from "../content/facilities-copy";
import { getP4Copy } from "../content/p4-copy";
import { formatWon } from "../copy";
import type { GameState } from "../engine";
import { buildingOf, STAFF_ROLES, staffIn, WORK, workBlocked, workProgress, WORKS } from "../facilities";
import { IconCheck, IconHammer, IconLock } from "../icons";
import { fanTones, hypeOf, hypeStep, roadOf, roadOpen, VIDEO_GOAL, videosOut } from "../road";
import type { Copy } from "../ui/shared";
import { ROLE_LOOK, roomUrl, WORK_PICTURE } from "./look";
import { fill } from "./scene-lines";
import { getP4ExtraCopy } from "./p4-extra-copy";
import { getSheetCopy } from "./sheet-copy";
import type { Sheet } from "./Sheets";
import StaffPortrait from "./StaffPortrait";
import { roomLabel } from "./Works";

/** The doors of the agency tab: the room that comes next (or is being built), the four desks of the staff and, when it opens, the road to the debut. */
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
      {roadOpen(game) ? <RoadDoor game={game} locale={locale} onOpen={onOpen} /> : null}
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

/** The road at night seen from the door: the arena at the end, five lamps for the steps of the hype, and the group on the way. */
function RoadDoor({ game, locale, onOpen }: { game: GameState; locale: Locale; onOpen: (s: Sheet) => void }) {
  const c = getP4Copy(locale).road, step = hypeStep(game), hype = Math.floor(hypeOf(game)), group = roadOf(game).groupName, light = fanTones(game)?.[0] ?? "#ff5fa2";
  return (
    <button type="button" data-testid="open-road" onClick={() => onOpen({ id: "road" })} className="ms-agency group relative h-40 overflow-hidden rounded-2xl border-2 border-[#ff8fc4]/80 text-left hover:border-white">
      <span aria-hidden="true" className="absolute inset-0 block">
        <i className="absolute inset-0 bg-cover bg-[50%_62%] transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" style={{ backgroundImage: roomUrl("street-night") }} />
        <i className="absolute inset-0 bg-[radial-gradient(60%_70%_at_76%_38%,rgba(255,150,210,0.6),transparent),linear-gradient(to_top,rgba(18,5,38,0.96)_12%,rgba(40,10,80,0.35)_70%)]" />
        <svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round">
          <g className="ms-softlight"><path d="M236 40L186-10h30ZM250 40L300-10h-28ZM243 40L236-10h16Z" fill="#fff0b8" opacity="0.5" /></g>
          <path d="M206 74V52q37-26 74 0v22Z" fill="#ff5fa2" stroke="#2a1636" strokeWidth="3" /><path d="M206 54q37-26 74 0" fill="none" stroke="#fff" strokeWidth="3" opacity="0.7" /><path d="M230 74V60h26v14Z" fill="#ffe9a8" stroke="#2a1636" strokeWidth="2.500" />
          <path d="M243 22l4 8.300 9 1.300-6.500 6.300 1.500 9-8-4.300-8 4.300 1.500-9-6.500-6.300 9-1.300Z" fill="#ffe27a" stroke="#2a1636" strokeWidth="2.500" />
          <path d="M228 74H262Q250 104 196 126 150 142 146 170H-20Q-6 126 90 112 210 96 228 74Z" fill="#6b4bbd" stroke="#2a1636" strokeWidth="3" /><path d="M244 78Q230 100 168 116 80 134 62 164" fill="none" stroke="#ffe9a8" strokeWidth="3" strokeDasharray="9 10" />
          {[[26, 96], [74, 84], [122, 76], [164, 68], [196, 62]].map(([x, y], i) => {
            const on = i <= step, s = 1 - i * 0.12;
            return <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>{on ? <circle cy="-24" r="19" fill={light} opacity="0.45" className={i === step ? "ms-twinkle" : ""} /> : null}<path d="M0 20V-16" stroke="#2a1636" strokeWidth="6" /><path d="M0 20V-16" stroke="#cbb8f0" strokeWidth="2.500" /><circle cy="-24" r="9" fill={on ? "#fff3c4" : "#4a3a72"} stroke="#2a1636" strokeWidth="3" /></g>;
          })}
        </svg>
        <i className="absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(to_top,rgba(18,5,38,0.94)_25%,transparent)]" />
      </span>
      <span className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
        <span className="min-w-0"><b className="block font-display text-2xl font-normal leading-none text-white">{c.title}</b><span className="mt-1 block truncate text-[0.8rem] leading-tight text-zinc-100">{group ? `${group} · ` : ""}{getP4ExtraCopy(locale).road.doorVideos(videosOut(game), VIDEO_GOAL)}</span></span>
        <span className="shrink-0 rounded-full bg-[#d81b78] px-3 py-1.5 text-[0.8rem] font-bold text-white">{c.hype} <b className="tabular-nums">{hype}</b></span>
      </span>
      <i aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-black/60"><i className="block h-full origin-left" style={{ backgroundColor: light, transform: `scaleX(${Math.max(0.02, hype / 100)})` }} /></i>
    </button>
  );
}
