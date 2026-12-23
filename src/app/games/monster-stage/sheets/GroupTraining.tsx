"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState, type CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { RoomArt } from "../agency/room-life";
import { getFacilitiesCopy } from "../content/facilities-copy";
import { dateOf, traitsRevealed, type Attr, type GameState, type TeacherRole, type Trainee } from "../engine";
import { hasRoom, roomInWorks, roomSeats, workProgress } from "../facilities";
import { ACTIVITY_ICONS, IconEnergy, IconHammer, IconHeart, IconHelp, IconScribble, IconSparkle, IconSpot, IconTrainees, IconVan } from "../icons";
import { SPRING } from "../motion-tokens";
import Portrait from "../portrait";
import { GROUP_MIN, harmonyOf, knownPairs, pairsOf, ROOM_OF, sessionGain, trainTogether } from "../routine";
import { useSfx } from "../sfx/useSfx";
import { givenName } from "../stage/cast";
import { trainingBlock } from "../stage/p5-stage-copy";
import type { Copy } from "../ui/shared";
import { ROOM_PICTURE, roomUrl } from "./look";
import { fill } from "./scene-lines";
import SheetFrame, { SheetHead } from "./SheetFrame";
import type { Sheet } from "./Sheets";

const ROOMS: { room: TeacherRole; attrs: [Attr, Attr] }[] = [{ room: "dance", attrs: ["dance", "visual"] }, { room: "vocal", attrs: ["vocal", "charisma"] }, { room: "rap", attrs: ["rap", "variety"] }];
/** How each skill moves (classes of the living agency in game.css). */
const MOVE: Record<Attr, string> = { dance: "ms-live-dance", visual: "ms-live-pose", vocal: "ms-live-sing", charisma: "ms-live-pose", rap: "ms-live-rap", variety: "ms-live-fun" };

/** The practice room itself: pick what to work on, and whoever is picked walks in and takes a place on the floor. */
export default function GroupTraining({ game, setGame, copy, locale, onClose, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void; onOpen: (s: Sheet) => void;
}) {
  const f = getFacilitiesCopy(locale), c = f.group;
  const { play } = useSfx();
  const [attr, setAttr] = useState<Attr>("dance");
  const [picked, setPicked] = useState<string[]>([]);
  const [going, setGoing] = useState(false);
  const room = ROOM_OF[attr];
  const names: Record<TeacherRole, string> = { dance: copy.rooms.practice, vocal: copy.rooms.vocalRoom, rap: copy.rooms.rapRoom };
  const works = roomInWorks(game, room), seats = works ? 0 : roomSeats(game, room);
  const free = game.trainees.filter((t) => t.activity.kind !== "job");
  const members = picked.flatMap((id) => free.filter((t) => t.id === id)).slice(0, seats);
  const full = members.length >= seats && !works;
  const revealed = members.filter((t) => traitsRevealed(t, game.day));
  const pairs = pairsOf(revealed);
  const secret = members.length > revealed.length && members.length > 1;
  // Only what the player already knows: a pair still in secret never leaks through the number.
  const gain = members.length >= GROUP_MIN ? sessionGain(game, { attr, room, members, seats, pairs }) : 0;
  const dayOff = members.reduce<string | null>((why, t) => why ?? trainingBlock(game, t.id, locale), null);
  const harmony = harmonyOf(game);
  const known = knownPairs(game).pairs;

  const toggle = (t: Trainee) => {
    if (picked.includes(t.id)) { setPicked(picked.filter((id) => id !== t.id)); return; }
    if (members.length >= seats) return;
    play("reveal");
    setPicked([...members.map((x) => x.id), t.id]);
  };
  const everybody = () => { play("reveal"); setPicked([...free].sort((a, b) => b.energy - a.energy).slice(0, seats).map((t) => t.id)); };
  const start = () => {
    const next = trainTogether(game, members.map((t) => t.id), attr);
    if (next === game) return;
    play("hire");
    setGame(next);
    setGoing(true);
  };
  useEffect(() => {
    if (!going) return;
    const t = window.setTimeout(onClose, 1700);
    return () => window.clearTimeout(t);
  }, [going, onClose]);

  const number = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 });
  const month = dateOf(game.day).getUTCMonth();
  const daysLeft = workProgress(game)?.daysLeft ?? 0;

  return (
    <SheetFrame id="group" label={c.title} onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* The room, with everybody who is going. */}
        <div className="ms-stage-room relative flex h-[45dvh] shrink-0 flex-col overflow-hidden lg:h-auto lg:min-w-0 lg:flex-1" data-testid="group-room">
          <div aria-hidden="true" key={room} className="ms-fade absolute inset-0 overflow-hidden"><div className="ms-room-cover"><RoomArt room={ROOM_PICTURE[room]} busy={members.length > 1} locked={false} month={month} /></div></div>
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,4,20,0.78),rgba(8,4,20,0.1)_34%,transparent_60%,rgba(8,4,20,0.7))]" />
          <SheetHead title={c.title} hint={<span className="hidden lg:inline">{c.hint}</span>} onClose={onClose} />
          <div className="pointer-events-none relative z-10 -mt-2 flex flex-wrap items-center gap-1.5 px-3 lg:mt-3 lg:px-6">
            <span className="flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-[0.8rem] font-semibold text-white">{names[room]}</span>
            {works ? <span className="ms-tape rounded p-1 text-[0.8rem] font-bold text-white"><span className="block rounded-sm bg-black/85 px-2 py-0.5">{fill(f.renovations.daysLeft, { days: daysLeft })}</span></span>
              : <span data-testid="group-seats" className={`flex items-center gap-1 rounded-full px-3 py-1 text-[0.8rem] font-semibold tabular-nums ${full ? "bg-amber-300 text-amber-950" : "bg-black/65 text-white"}`}><IconSpot size={15} />{fill(c.seats, { n: members.length, seats })}</span>}
          </div>
          <Floor members={members} seats={seats} attr={attr} game={game} going={going} onRemove={toggle} />
          {/* Chemistry of who is already in the room. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center gap-1.5 overflow-hidden px-2 pb-2 lg:pb-4" aria-live="polite">
            <AnimatePresence>
              {pairs.slice(0, 3).map((p) => {
                const a = members.find((t) => t.id === p.a)!, b = members.find((t) => t.id === p.b)!, ok = p.kind === "click";
                return (
                  <m.span key={p.a + p.b} data-testid={`group-pair-${p.kind}`} title={f.harmony.chemistry[p.id]} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, transition: SPRING.pop }} exit={{ opacity: 0, scale: 0.8 }}
                    className={`flex items-center gap-1 rounded-full border-2 py-0.5 pl-0.5 pr-2.5 text-[0.75rem] font-bold ${ok ? "border-[#ff7ab8] bg-[#ffe1ee] text-[#a31257]" : "border-[#ffb648] bg-[#fff0d1] text-[#7a4300]"}`}>
                    <Portrait look={a.look} title={a.name} className="h-6 w-6 rounded-full bg-violet-200" />{ok ? <IconHeart size={14} /> : <IconScribble size={15} />}<Portrait look={b.look} title={b.name} className="h-6 w-6 rounded-full bg-violet-200" />
                    <span className="pl-0.5">{ok ? f.harmony.clickBadge : f.harmony.clashBadge}</span>
                  </m.span>
                );
              })}
              {secret && pairs.length < 2 ? <m.span key="secret" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[0.75rem] font-semibold text-zinc-100"><IconHelp size={15} duo={false} />{f.harmony.chemistryTitle}</m.span> : null}
            </AnimatePresence>
          </div>
          <AnimatePresence>
            {going ? (
              <m.p key="go" initial={{ opacity: 0, scale: 0.5, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0, transition: SPRING.pop }} className="absolute inset-x-0 top-[30%] z-30 text-center font-display text-5xl text-white [text-shadow:0_0_1.6rem_#ff2e88,0_3px_6px_#000] lg:text-7xl">{fill(c.gain, { n: number(gain) })}</m.p>
            ) : null}
          </AnimatePresence>
        </div>

        <div className={`flex min-h-0 flex-1 flex-col border-t border-white/10 bg-[#100a1e] lg:w-[30rem] lg:flex-none lg:border-l lg:border-t-0 ${going ? "pointer-events-none" : ""}`}>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 lg:p-4">
            <div className="grid grid-cols-3 gap-2">
              {ROOMS.map(({ room: r, attrs }) => (
                <div key={r} role="group" aria-label={names[r]} className={`relative overflow-hidden rounded-xl border-2 ${r === room ? "border-white" : "border-transparent"}`}>
                  <i aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: roomUrl(ROOM_PICTURE[r]) }} />
                  <i aria-hidden="true" className="absolute inset-0 bg-[#0d0620]/60" />
                  <div className="relative flex flex-col gap-1 p-1.5">
                    {attrs.map((a) => {
                      const Icon = ACTIVITY_ICONS[a], on = a === attr;
                      return (
                        <button key={a} type="button" data-testid={`group-attr-${a}`} aria-pressed={on} onClick={() => setAttr(a)}
                          className={`flex h-11 items-center gap-1 rounded-lg px-1.5 text-[0.76rem] font-bold lg:gap-1.5 lg:px-2 lg:text-sm transition-colors ${on ? "bg-[#ff2e88] text-white" : "bg-black/45 text-white hover:bg-black/70"}`}>
                          <Icon size={18} className="shrink-0" /><span className="min-w-0 truncate tracking-tight">{copy.attrs[a]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            {full && members.length < free.length && !hasRoom(game, `practice-${room}`) ? (
              <button type="button" data-testid="group-full" onClick={() => onOpen({ id: "works", work: `practice-${room}` })} className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-amber-300/50 bg-amber-300/10 px-3 py-2 text-left text-[0.8rem] text-amber-100 hover:bg-amber-300/20"><IconHammer size={20} className="shrink-0 text-amber-300" />{c.full}</button>
            ) : null}
            <div className="flex items-center gap-2">
              <h3 className="min-w-0 flex-1 text-base font-bold text-white">{c.pick}</h3>
              <button type="button" data-testid="group-all" disabled={!seats} onClick={everybody} className="flex h-11 items-center gap-1.5 rounded-full border border-amber-200/50 bg-amber-200/10 px-4 text-[0.8rem] font-semibold text-amber-100 hover:bg-amber-200/20 disabled:opacity-40"><IconTrainees size={17} />{f.planner.wholeGroup}</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {game.trainees.map((t, i) => {
                const on = members.includes(t), job = t.activity.kind === "job", off = job || (!on && members.length >= seats), Icon = ACTIVITY_ICONS[attr];
                const tie = on || job ? null : known.find((p) => (p.a === t.id && picked.includes(p.b)) || (p.b === t.id && picked.includes(p.a)));
                return (
                  <button key={t.id} type="button" data-testid={`group-trainee-${t.id}`} disabled={off} aria-pressed={on} onClick={() => toggle(t)} style={{ animationDelay: `${i * 35}ms` } as CSSProperties}
                    aria-label={`${t.name}. ${copy.attrs[attr]} ${Math.floor(t.attrs[attr])}. ${copy.energy} ${Math.round(t.energy)}`}
                    className={`ms-rise relative flex min-h-[3.6rem] items-center lg:min-h-[max(3.6rem,7.8dvh)] gap-2 rounded-xl border p-1.5 text-left ${on ? "border-white bg-white/15" : "border-white/10 bg-white/5 enabled:hover:border-white/40"} ${off ? "opacity-45" : ""}`}>
                    <Portrait look={t.look} className="h-11 w-11 shrink-0 rounded-lg bg-violet-500/20 lg:h-[max(2.75rem,6.4dvh)] lg:w-[max(2.75rem,6.4dvh)]" />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate text-[0.85rem] font-semibold text-white">{givenName(t)}</span>
                      <span className="mt-0.5 flex items-center gap-2.5 text-[0.78rem] tabular-nums text-zinc-200">
                        <span className="flex items-center gap-0.5"><Icon size={14} duo={false} />{Math.floor(t.attrs[attr])}</span>
                        <span className={`flex items-center gap-0.5 ${t.energy < 40 ? "font-bold text-red-300" : "text-emerald-300"}`}><IconEnergy size={14} duo={false} />{Math.round(t.energy)}</span>
                      </span>
                    </span>
                    {job ? <IconVan size={20} className="shrink-0 text-amber-200" /> : null}
                    {tie ? <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${tie.kind === "click" ? "bg-[#ff7ab8] text-white" : "bg-[#ffb648] text-[#4a2800]"}`} title={f.harmony.chemistry[tie.id]}>{tie.kind === "click" ? <IconHeart size={16} /> : <IconScribble size={17} />}</span> : null}
                  </button>
                );
              })}
            </div>
          </div>
          <footer className="shrink-0 border-t border-white/10 bg-black/40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:px-4">
            <div className="flex items-center gap-3">
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between text-[0.8rem] text-zinc-200"><span>{f.harmony.title}</span><b className="tabular-nums text-white">{Math.round(harmony)}</b></span>
                <span aria-hidden="true" className="relative mt-1 block h-2.5 overflow-hidden rounded-full bg-white/10">
                  <i className="ms-power absolute inset-0 origin-left bg-[#fff2a8]" style={{ transform: `scaleX(${Math.min(1, (harmony + gain * 3) / 100)})` }} />
                  <i className="absolute inset-0 origin-left bg-[linear-gradient(90deg,#8b5cf6,#ff5fa2)]" style={{ transform: `scaleX(${harmony / 100})` }} />
                </span>
              </span>
              <b data-testid="group-gain" className={`flex shrink-0 items-center gap-1 font-display font-normal text-2xl leading-none tabular-nums ${gain ? "text-[#fff2a8]" : "text-zinc-500"}`}><IconSparkle size={18} />+{number(gain)}</b>
            </div>
            {dayOff ? <p role="status" data-testid="group-day-off" className="mt-2 text-sm text-amber-200">{dayOff}</p> : null}
            <button type="button" data-testid="group-start" disabled={members.length < GROUP_MIN || Boolean(dayOff)} onClick={start}
              className={`mt-2.5 h-12 w-full rounded-full bg-[#ff2e88] font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:bg-white/10 disabled:text-zinc-300 ${members.length >= GROUP_MIN ? "ms-ready" : ""}`}>{members.length < GROUP_MIN ? c.needTwo : c.start}</button>
          </footer>
        </div>
      </div>
    </SheetFrame>
  );
}

/** Where people stand (% from the left): four in front, and four more behind in the bigger room. */
const FRONT = [39, 61, 17, 83], BACK = [50, 28, 72, 92];
const spotsFor = (seats: number) => [...FRONT.map((x) => ({ x, back: false })), ...BACK.map((x) => ({ x, back: true }))].slice(0, seats);

function Floor({ members, seats, attr, game, going, onRemove }: { members: Trainee[]; seats: number; attr: Attr; game: GameState; going: boolean; onRemove: (t: Trainee) => void }) {
  const spots = spotsFor(seats);
  const teacher = game.teachers.find((t) => t.role === ROOM_OF[attr] && !t.teaching);
  return (
    <div className="absolute inset-x-0 bottom-0 top-[22%] lg:top-[24%]">
      {spots.map((s, i) => {
        const t = members[i];
        const style: CSSProperties = { left: `${s.x}%`, zIndex: s.back ? 1 : 5 };
        return (
          <div key={i} data-crowd={seats > 4 ? "" : undefined} data-back={s.back ? "" : undefined} className="ms-place absolute flex aspect-[448/608] -translate-x-1/2 items-end justify-center" style={style}>
            <i aria-hidden="true" className={`ms-seat ${t ? "ms-seat-on" : ""}`} />
            <AnimatePresence>
              {t ? (
                <m.button key={t.id} type="button" onClick={() => onRemove(t)} aria-label={t.name} initial={{ opacity: 0, x: s.x < 50 ? "-70%" : "70%" }} animate={{ opacity: 1, x: 0, transition: SPRING.modal }} exit={{ opacity: 0, y: 24, transition: { duration: 0.16 } }}
                  className="absolute inset-0 flex items-end justify-center">
                  <span className={`block h-full ${going ? "ms-cheer" : ""}`}>
                    <span className={`block h-full ${MOVE[attr]}`} style={{ "--k": attr === "dance" ? 1 : 0.9 + (i % 4) * 0.12, "--d": attr === "dance" ? 0 : i * 1.7 } as CSSProperties}>
                      <Portrait look={t.look} crop="full" cutout title={t.name} className={`ms-standee h-full w-auto max-w-none !object-contain !object-bottom ${s.back ? "brightness-90" : ""}`} />
                    </span>
                  </span>
                </m.button>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
      {/* The teacher watches from the corner. */}
      {teacher && seats ? <span aria-hidden="true" className="absolute bottom-[34%] right-[1%] z-0 h-[42%] opacity-90 lg:right-[5%]"><Portrait look={teacher.role} crop="full" cutout className="ms-live-idle h-full w-auto max-w-none !object-contain !object-bottom brightness-75" /></span> : null}
    </div>
  );
}
