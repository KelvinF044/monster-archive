"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useMemo, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getFacilitiesCopy, WEEKDAYS, type PlannerPreset } from "../content/facilities-copy";
import { ATTRS, type Attr, type GameState, type TeacherRole, type Trainee } from "../engine";
import Stamp from "../fx/Stamp";
import { ACTIVITY_ICONS, IconCheck, IconCopy, IconTrainees } from "../icons";
import { EASE, SPRING } from "../motion-tokens";
import Portrait from "../portrait";
import { getR4Copy } from "../r4-copy";
import { presetWeek, ROOM_OF, routineOf, setWeek, weekdayOf, type PlanBlock, type PlanWarning, type WeekPlan } from "../routine";
import { roomInWorks, roomSeats } from "../facilities";
import { useSfx } from "../sfx/useSfx";
import { givenName } from "../stage/cast";
import type { Copy } from "../ui/shared";
import { BLOCK_KINDS, BLOCK_LOOK, blockIcon, roomUrl, type BlockKind } from "./look";
import { planWarnings } from "./plan-warnings";
import { fill } from "./scene-lines";
import SheetFrame, { CloseButton, MentorSays } from "./SheetFrame";

/** A week being written: a day can still be blank (it becomes a rest day when it is saved). */
type Draft = (PlanBlock | null)[];
const BLANK: Draft = Array(7).fill(null);
const PRESETS: PlannerPreset[] = ["balanced", "evaluation", "light"];
const TAUGHT: TeacherRole[] = ["vocal", "dance", "rap"];
const isBlank = (d: Draft | null | undefined) => !d || d.every((b) => b === null);
const finish = (d: Draft | null): WeekPlan | null => (isBlank(d) ? null : d!.map((b) => b ?? { kind: "rest" }));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The week on the door of the agency's fridge. The seven days are always in sight, the tray with the
 * stickers is always under the thumb: a ready-made week and one change take four taps.
 */
export default function Planner({ game, setGame, copy, locale, traineeId, onClose }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; traineeId?: string; onClose: () => void;
}) {
  const c = getFacilitiesCopy(locale).planner;
  const { play } = useSfx();
  const routine = routineOf(game);
  const today = weekdayOf(game.day);
  const [who, setWho] = useState<string | null>(traineeId && game.trainees.some((t) => t.id === traineeId) ? traineeId : null);
  const [group, setGroup] = useState<Draft>(routine.group ?? BLANK);
  const [own, setOwn] = useState<Record<string, Draft>>(routine.own);
  const [day, setDay] = useState(today);
  /** Goes up when a whole week lands at once: its stickers come in one by one. */
  const [wave, setWave] = useState(0);
  const [reaction, setReaction] = useState<{ trainee: Trainee; text: string } | null>(null);
  const attr = useRef<Attr>("dance");

  const trainee = game.trainees.find((t) => t.id === who) ?? null;
  const mine = who ? own[who] : undefined;
  const week = mine ?? group;
  const write = (d: Draft) => { if (who) setOwn((o) => ({ ...o, [who]: d })); else setGroup(d); };
  const put = (block: PlanBlock) => {
    if ("attr" in block) attr.current = block.attr;
    write(week.map((b, i) => (i === day ? block : b)));
  };
  const pickKind = (kind: BlockKind) => {
    const now = week[day], a = now && "attr" in now ? now.attr : attr.current;
    if (kind === "train" || kind === "group") put({ kind, attr: a });
    else if (kind === "class") put({ kind, attr: TAUGHT.includes(a as TeacherRole) ? (a as TeacherRole) : ROOM_OF[a] });
    else put({ kind });
  };
  const preset = (id: PlannerPreset) => { play("reveal"); setWave((n) => n + 1); write(presetWeek(id, trainee ? [trainee] : game.trainees)); };

  // The game as it would be with this draft: warnings and "who is together" read the real rules.
  const draft = useMemo<GameState>(() => {
    const plans = Object.fromEntries(Object.entries(own).flatMap(([id, d]) => { const w = finish(d); return w ? [[id, w]] : []; }));
    return { ...game, routine: { ...routineOf(game), group: finish(group), own: plans } };
  }, [game, group, own]);
  const warnings = planWarnings(draft);
  /** The day to look at: for the evaluation it is the one before. */
  const dayOf = (w: PlanWarning) => (w.id === "evaluation" ? (w.weekday + 6) % 7 : "weekday" in w ? w.weekday : null);
  const warnedDays = new Set(warnings.map(dayOf));
  const roomName: Record<TeacherRole, string> = { dance: copy.rooms.practice, vocal: copy.rooms.vocalRoom, rap: copy.rooms.rapRoom };
  const warnText = (w: PlanWarning) => fill(c.warnings[w.id], {
    day: "weekday" in w ? c.longDays[WEEKDAYS[w.weekday]] : "", room: "attr" in w ? roomName[ROOM_OF[w.attr]].toLowerCase() : "",
  });

  /** Who shares a room that day (null: the block is not a group session). Whoever has no seat comes last. */
  const together = (i: number) => {
    const b = week[i];
    if (b?.kind !== "group") return null;
    const members = game.trainees.filter((t) => { const x = (own[t.id] ?? group)[i]; return x?.kind === "group" && x.attr === b.attr; });
    const room = ROOM_OF[b.attr];
    return { members, seats: roomInWorks(game, room) ? 0 : roomSeats(game, room) };
  };
  const apart = (i: number) => (who ? [] : game.trainees.filter((t) => own[t.id] && !same(own[t.id][i], group[i])));

  const save = () => {
    let next = game;
    const g = finish(group);
    if (!same(g, routine.group)) next = setWeek(next, null, g);
    for (const t of game.trainees) {
      const w = own[t.id] ? finish(own[t.id]) : null;
      if (!same(w, routine.own[t.id] ?? null)) next = setWeek(next, t.id, w);
    }
    if (next === game) { onClose(); return; }
    setGame(next);
    play("stamp");
    const w = finish(week);
    const speaker = trainee ?? game.trainees[game.day % Math.max(1, game.trainees.length)];
    if (!w || !speaker) { onClose(); return; }
    const rests = w.filter((b) => b.kind === "rest").length;
    const lines = c.reactions[rests === 0 ? "heavy" : rests >= 3 ? "light" : "balanced"];
    setReaction({ trainee: speaker, text: lines[game.day % lines.length] });
  };
  useEffect(() => {
    if (!reaction) return;
    const t = window.setTimeout(onClose, 3400);
    return () => window.clearTimeout(t);
  }, [reaction, onClose]);

  const block = week[day];
  const attrs = block?.kind === "class" ? TAUGHT : ATTRS;
  const whose = trainee ? (mine ? fill(c.ownWeek, { n: givenName(trainee) }) : fill(c.onlyOne, { n: givenName(trainee) })) : c.wholeGroup;

  return (
    <SheetFrame id="planner" label={c.title} onClose={onClose}>
      <div aria-hidden="true" className="absolute inset-0 hidden scale-105 bg-cover bg-center blur-[5px] lg:block" style={{ backgroundImage: roomUrl("cafe-night") }} />
      <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(100deg,rgba(40,16,80,0.15),rgba(20,8,48,0.7))] lg:block" />
      <div className="relative flex min-h-0 flex-1 lg:items-stretch lg:justify-center lg:gap-2 lg:px-6 lg:pt-4">
        {/* Computers: Han Seol leans on the kitchen counter. */}
        <div className="pointer-events-none relative hidden w-[17rem] shrink-0 flex-col justify-end lg:flex">
          <Notes className="relative z-10 mb-[-0.5rem] space-y-2" plain warnings={warnings.map(warnText)} tip={c.tips[game.day % c.tips.length]} />
          <Portrait look="mentor" crop="full" cutout className="ms-live-idle mx-auto h-[24rem] w-auto max-w-none !object-contain !object-bottom drop-shadow-[0_0_1.2rem_rgba(20,6,40,0.8)]" title="Han Seol" />
        </div>

        <div className="ms-fridge relative flex min-h-0 min-w-0 flex-1 flex-col lg:max-w-[84rem] lg:rounded-t-[2.2rem]">
          <i aria-hidden="true" className="ms-fridge-handle" />
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-3 pb-2.5 pt-2 [scrollbar-width:thin] lg:px-7 lg:pt-4">
            <div className="flex items-center gap-2">
              <h2 className="ms-badge-plate font-display font-normal text-xl leading-none lg:text-2xl">{c.title}</h2>
              <p className="hidden min-w-0 flex-1 text-sm font-medium text-[#0c3f3b] lg:block">{c.hint}</p>
              <span className="flex-1 lg:hidden" />
              <CloseButton onClose={onClose} />
            </div>

            <div className="mt-1.5 lg:flex lg:items-stretch lg:gap-5">
              {/* Whose week: round magnets with their faces. */}
              <div role="group" aria-label={copy.tabs.trainees} className="-mx-3 flex gap-1.5 overflow-x-auto px-3 py-1 [scrollbar-width:none] lg:mx-0 lg:min-w-0 lg:flex-1 lg:px-1">
                <Magnet testId="planner-who-group" on={!who} label={c.wholeGroup} onClick={() => setWho(null)}><span className="grid h-full w-full place-items-center bg-[linear-gradient(140deg,#ff5fa2,#7c3aed)] text-white"><IconTrainees size={24} /></span></Magnet>
                {game.trainees.map((t) => (
                  <Magnet key={t.id} testId={`planner-who-${t.id}`} on={who === t.id} label={givenName(t)} star={!isBlank(own[t.id])} onClick={() => setWho(t.id)}><Portrait look={t.look} className="h-full w-full bg-violet-200" /></Magnet>
                ))}
              </div>
              <div role="group" aria-label={c.presetsTitle} className="mt-1 grid grid-cols-3 gap-1.5 lg:mt-0 lg:w-[38rem] lg:gap-2.5">
                {PRESETS.map((id) => {
                  const mini = presetWeek(id, trainee ? [trainee] : game.trainees), on = same(mini, week);
                  return (
                    <button key={id} type="button" data-testid={`planner-preset-${id}`} onClick={() => preset(id)} title={c.presets[id].hint} aria-label={`${c.presets[id].name}. ${c.presets[id].hint}`} aria-pressed={on}
                      className={`ms-coupon flex min-h-[3.4rem] flex-col justify-between px-2 py-1.5 text-left ${on ? "ms-coupon-on" : ""}`}>
                      <span className="text-[0.78rem] font-bold leading-[1.1] text-[#3a1d10] lg:text-sm">{c.presets[id].name}</span>
                      <span aria-hidden="true" className="hidden text-[0.7rem] leading-tight text-[#7a4a2c] lg:block">{c.presets[id].hint}</span>
                      <span aria-hidden="true" className="mt-1 flex gap-[3px]">{mini.map((b, i) => <i key={i} className="h-2 flex-1 rounded-[2px]" style={{ background: BLOCK_LOOK[b.kind].edge }} />)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* The paper */}
            <div className="ms-paper relative mt-3 flex flex-col px-2.5 pb-1.5 pt-1.5 lg:mt-5 lg:flex-1 lg:px-4 lg:pb-4 lg:pt-4">
              <i aria-hidden="true" className="ms-magnet left-3 bg-[#ff2e88]" /><i aria-hidden="true" className="ms-magnet right-3 bg-[#ffb648]" />
              <div className={`flex min-h-9 items-center gap-1.5 pl-6 pr-5 ${trainee && mine ? "max-lg:flex-wrap" : ""}`}>
                <p className={`min-w-0 flex-1 leading-tight ${trainee && mine ? "max-lg:basis-full" : ""}`}><b className="block truncate text-[0.9rem] text-[#3a1d10] lg:text-base">{whose}</b><span className="text-[0.72rem] text-[#8a6048] lg:text-xs">{c.repeats}</span></p>
                {trainee && mine ? <PaperButton onClick={() => setOwn((o) => Object.fromEntries(Object.entries(o).filter(([id]) => id !== who)))}>{c.backToGroup}</PaperButton> : null}
                {trainee && mine ? <PaperButton onClick={() => { play("reveal"); setGroup(mine); setOwn({}); setWho(null); setWave((n) => n + 1); }}><IconCopy size={14} duo={false} />{c.copyTo}</PaperButton> : null}
                {!trainee && !isBlank(group) ? <PaperButton wide onClick={() => setGroup(BLANK)}>{c.clear}</PaperButton> : null}
              </div>
              <ol className="mt-0.5 flex flex-col lg:mt-2 lg:grid lg:flex-1 lg:grid-cols-7 lg:gap-2.5">
                {WEEKDAYS.map((id, i) => {
                  const b = week[i], on = i === day, mates = together(i), others = apart(i);
                  const Icon = b ? blockIcon(b) : null, look = b ? BLOCK_LOOK[b.kind] : null;
                  const name = b ? c.blocks[b.kind].name : "";
                  const what = b && "attr" in b ? copy.attrs[b.attr] : "";
                  return (
                    <li key={id} className="min-w-0">
                      <button type="button" data-testid={`planner-day-${i}`} data-kind={b?.kind ?? "blank"} onClick={() => setDay(i)} aria-pressed={on} aria-current={i === today ? "date" : undefined}
                        aria-label={`${c.longDays[id]}${i === today ? `, ${getR4Copy(locale).weekStripToday}` : ""}: ${name} ${what}${mates ? `, ${mates.members.map((t) => t.name).join(", ")}` : ""}`}
                        className={`ms-day-row flex h-11 w-full items-center gap-1.5 rounded-lg pl-1 pr-1.5 text-left lg:h-full lg:min-h-[9.5rem] lg:flex-col lg:items-stretch lg:gap-1.5 lg:p-2 ${on ? "ms-day-on" : ""}`}>
                        <span className={`relative grid h-9 w-[2.9rem] shrink-0 place-items-center font-display text-base leading-none lg:h-8 lg:w-full lg:text-xl ${i > 4 ? "text-[#d0246f]" : "text-[#3a1d10]"}`}>
                          {c.days[id]}
                          {i === today ? <TodayRing /> : null}
                        </span>
                        <span className="relative flex h-9 min-w-0 flex-1 items-center lg:h-auto lg:max-h-[46dvh] lg:items-stretch">
                          {b && Icon && look ? (
                            <span key={`${wave}-${b.kind}-${what}`} className="ms-sticker flex h-full min-w-0 flex-1 items-center gap-2 rounded-md px-2 lg:h-auto lg:min-h-[6.4rem] lg:flex-col lg:justify-center lg:gap-2 lg:px-1 lg:text-center"
                              style={{ background: look.paper, color: look.ink, boxShadow: `inset 0 0 0 1.5px ${look.edge}, 0 1px 2px rgba(70,30,20,0.25)`, animationDelay: `${i * 45}ms`, rotate: `${((i * 37) % 5) - 2 ? (((i * 37) % 5) - 2) * 0.28 : 0}deg` }}>
                              <Icon size="1.5rem" className="shrink-0 lg:h-[8.6dvh] lg:w-[8.6dvh]" />
                              <span className="min-w-0 lg:w-full">
                                <b className="block truncate text-[0.86rem] leading-tight lg:whitespace-normal lg:text-lg">{what || name}</b>
                                {what ? <span className="block truncate text-[0.72rem] leading-tight opacity-85 lg:whitespace-normal lg:text-sm">{name}</span> : null}
                              </span>
                            </span>
                          ) : <span className="h-full flex-1 rounded-md border-2 border-dashed border-[#d8b99c] lg:h-auto lg:min-h-[6.4rem]" />}
                          {warnedDays.has(i) ? <i aria-hidden="true" className="absolute -right-1 -top-1 grid h-[1.1rem] w-[1.1rem] place-items-center rounded-full bg-[#ff8a00] text-[0.72rem] font-black not-italic leading-none text-white ring-2 ring-[#fff6e6]">!</i> : null}
                        </span>
                        {mates && mates.members.length ? (
                          <span className="flex shrink-0 items-center rounded-full bg-[#ff6fae]/35 p-[3px] lg:mx-auto lg:max-w-full">
                            {mates.members.slice(0, 5).map((t, k) => <span key={t.id} className={k > 2 ? "max-lg:hidden" : ""}><Face trainee={t} first={k === 0} dim={k >= mates.seats} /></span>)}
                            {[3, 5].map((shown) => (mates.members.length > shown ? <span key={shown} className={`pl-1 pr-1 text-xs font-bold text-[#970f4f] ${shown === 3 ? "lg:hidden" : "max-lg:hidden"}`}>+{mates.members.length - shown}</span> : null))}
                          </span>
                        ) : null}
                        {others.length ? <span className="flex shrink-0 items-center lg:mx-auto">{others.slice(0, 3).map((t, k) => <Face key={t.id} trainee={t} first={k === 0} tint={own[t.id][i] ? BLOCK_LOOK[own[t.id][i]!.kind].edge : undefined} />)}</span> : null}
                      </button>
                    </li>
                  );
                })}
              </ol>
              {isBlank(week) ? <p className="pointer-events-none absolute inset-x-[22%] top-1/2 z-10 rotate-[-3deg] rounded-md bg-[#fff3a6] px-3 py-2.5 text-center text-sm font-semibold leading-snug text-[#5c3b00] shadow-lg lg:inset-x-[34%] lg:text-base">{c.empty}</p> : null}
            </div>
            <Notes className="mt-2 lg:hidden" more={warnings.length - 1} warnings={[...warnings].sort((x, y) => Number(dayOf(y) === day) - Number(dayOf(x) === day)).slice(0, 1).map(warnText)} tip={c.tips[game.day % c.tips.length]} />
          </div>

          {/* The tray with the stickers, always under the thumb. */}
          <div className="relative z-10 shrink-0 border-t border-white/15 bg-[#160d29] px-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-0.6rem_1.4rem_rgba(10,30,30,0.35)] lg:flex lg:items-center lg:gap-4 lg:px-6 lg:py-3">
            <p className="sr-only" aria-live="polite">{c.longDays[WEEKDAYS[day]]}</p>
            <div className="grid grid-cols-[2.6rem_1fr] items-stretch gap-1.5 lg:flex-1 lg:grid-cols-[3.4rem_1fr_1fr] lg:gap-3">
              <span aria-hidden="true" className="grid place-items-center rounded-lg bg-[#fff6e6] font-display text-base leading-none text-[#d0246f] lg:text-xl"><m.span key={day} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: SPRING.pop }}>{c.days[WEEKDAYS[day]]}</m.span></span>
              <div role="group" aria-label={c.longDays[WEEKDAYS[day]]} className="grid grid-cols-5 gap-1.5">
                {BLOCK_KINDS.map((k) => {
                  const { Icon, paper, ink, edge } = BLOCK_LOOK[k], on = block?.kind === k;
                  return (
                    <button key={k} type="button" data-testid={`planner-block-${k}`} onClick={() => pickKind(k)} aria-pressed={on} title={c.blocks[k].hint}
                      className={`flex h-[3.4rem] min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 text-center transition-transform lg:h-16 ${on ? "-translate-y-1" : "hover:-translate-y-0.5"}`}
                      style={{ background: paper, color: ink, boxShadow: on ? `0 0 0 3px #fff, 0 0.35rem 0.8rem ${edge}aa` : `inset 0 0 0 1.5px ${edge}` }}>
                      <Icon size={20} /><span className="max-w-full text-[0.72rem] font-bold leading-[1.02] lg:text-xs">{c.blocks[k].name}</span>
                    </button>
                  );
                })}
              </div>
              {block && "attr" in block ? (
                <div role="group" aria-label={copy.activity} className={`col-span-2 grid gap-1.5 lg:col-span-1 ${attrs.length === 3 ? "grid-cols-3" : "grid-cols-6"}`}>
                  {attrs.map((a) => {
                    const Icon = ACTIVITY_ICONS[a], on = block.attr === a;
                    return (
                      <button key={a} type="button" data-testid={`planner-attr-${a}`} aria-pressed={on} aria-label={copy.attrs[a]} onClick={() => put(block.kind === "class" ? { kind: "class", attr: a as TeacherRole } : { ...block, attr: a })}
                        className={`flex h-[2.9rem] min-w-0 flex-col items-center justify-center gap-px rounded-lg transition-colors lg:h-16 ${on ? "bg-white text-[#4a1d96]" : "bg-white/10 text-zinc-200 hover:bg-white/20"}`}>
                        <Icon size={19} duo={on} /><span className="max-w-full truncate text-[0.68rem] font-semibold leading-tight tracking-tight lg:text-xs">{copy.attrs[a]}</span>
                      </button>
                    );
                  })}
                </div>
              ) : <p className="col-span-2 flex h-[2.9rem] items-center justify-center rounded-lg bg-white/5 px-3 text-center text-[0.8rem] leading-tight text-zinc-200 lg:col-span-1 lg:h-16">{block ? c.blocks[block.kind].hint : c.hint}</p>}
            </div>
            <button type="button" data-testid="planner-save" onClick={save} className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ff2e88] font-semibold text-white hover:bg-[#ff4d9b] lg:mt-0 lg:h-14 lg:w-56 lg:shrink-0"><IconCheck size={20} />{c.save}</button>
          </div>
        </div>
      </div>

      <AnimatePresence>{reaction ? <Reaction key="r" {...reaction} saved={c.saved} onClose={onClose} /> : null}</AnimatePresence>
    </SheetFrame>
  );
}

/** What Han Seol sees in this week: the warnings, or one tip of the day when all is well. */
function Notes({ warnings, tip, plain = false, more = 0, className }: { warnings: string[]; tip: string; plain?: boolean; more?: number; className: string }) {
  const list = warnings.length ? warnings.slice(0, 2) : [tip];
  return (
    <div className={className} data-testid="planner-notes" aria-live="polite">
      {plain ? list.map((text) => <p key={text} className={`ms-fade rounded-2xl px-4 py-3 text-sm font-medium leading-snug shadow-xl ${warnings.length ? "bg-amber-200 text-amber-950" : "bg-white text-violet-950"}`}>{text}</p>)
        : <MentorSays tone={warnings.length ? "warn" : "plain"}>{list.map((text) => <span key={text} className="ms-fade block [&+&]:mt-1 [&+&]:border-t [&+&]:border-amber-900/20 [&+&]:pt-1">{text}</span>)}{more > 0 ? <b className="absolute -right-1.5 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-[#ff8a00] px-1 text-[0.72rem] leading-none text-white ring-2 ring-white">+{more}</b> : null}</MentorSays>}
    </div>
  );
}

function Magnet({ on, label, star = false, testId, onClick, children }: { on: boolean; label: string; star?: boolean; testId: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" data-testid={testId} onClick={onClick} aria-pressed={on} className="group flex min-w-[3.7rem] max-w-[5.2rem] shrink-0 flex-col items-center gap-0.5 pt-1 lg:min-w-[4.2rem] lg:max-w-[6rem]">
      <span className={`relative block h-12 w-12 rounded-full transition-transform lg:h-14 lg:w-14 ${on ? "scale-110" : "opacity-80 group-hover:opacity-100"}`}>
        <span className={`block h-full w-full overflow-hidden rounded-full border-[3px] shadow-[0_3px_5px_rgba(6,50,48,0.45)] ${on ? "border-[#ff2e88]" : "border-white"}`}>{children}</span>
        {star ? <i aria-hidden="true" className="absolute -right-1 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-[#ffd34d] text-[0.72rem] not-italic leading-none text-[#5c3b00] ring-2 ring-white">★</i> : null}
      </span>
      <span className={`max-w-full truncate rounded-full px-1 text-[0.72rem] font-bold tracking-tight leading-[1.15rem] ${on ? "bg-[#ff2e88] text-white" : "text-[#0a3b38]"}`}>{label}</span>
    </button>
  );
}

function PaperButton({ onClick, wide = false, children }: { wide?: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className={`flex min-h-8 shrink-0 items-center gap-1 rounded-full border-[1.5px] border-[#c79c7c] px-2.5 text-[0.72rem] font-bold leading-tight text-[#7a4a2c] hover:bg-[#f3dcc3] lg:text-xs ${wide ? "max-lg:min-h-10" : "max-lg:min-h-11 max-lg:flex-1 max-lg:justify-center"}`}>{children}</button>;
}

function Face({ trainee, first, dim = false, tint = "#fff" }: { trainee: Trainee; first: boolean; dim?: boolean; tint?: string }) {
  return (
    <span className={`relative block h-7 w-7 shrink-0 rounded-full p-0.5 ${first ? "" : "-ml-2.5"} ${dim ? "opacity-45 grayscale" : ""}`} style={{ background: tint }}>
      <Portrait look={trainee.look} title={trainee.name} className="h-full w-full rounded-full bg-violet-200" />
    </span>
  );
}

/** Today, circled by hand with a marker. */
function TodayRing() {
  return <svg viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute -inset-x-0.5 inset-y-0 h-full w-[calc(100%+0.25rem)] lg:inset-x-[14%] lg:w-[72%]"><path d="M34 3.5C16 2 3 10 4 21S18 38 34 37 58 28 56 18 42 2 22 5" fill="none" stroke="#ff2e88" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>;
}

/** Saved: the sheet hits the fridge and somebody has already read it. */
function Reaction({ trainee, text, saved, onClose }: { trainee: Trainee; text: string; saved: string; onClose: () => void }) {
  return (
    <m.button type="button" data-testid="planner-saved" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="absolute inset-0 z-30 flex flex-col items-center justify-end overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,rgba(18,8,40,0.55),rgba(12,5,28,0.94))]">
      <Stamp tone="hot" className="!bg-[#fff6e6] !text-2xl !text-[#d0246f] lg:!text-4xl">{saved}</Stamp>
      <m.span initial={{ opacity: 0, scale: 0.8, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0, transition: { ...SPRING.pop, delay: 0.32 } }}
        className="relative z-10 mt-6 max-w-[20rem] rounded-3xl bg-white px-5 py-3.5 text-center text-base font-semibold leading-snug text-violet-950 shadow-2xl lg:max-w-[28rem] lg:text-xl">
        {text}<i aria-hidden="true" className="absolute -bottom-2 left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 rounded-sm bg-white" />
      </m.span>
      <m.span initial={{ y: "38%", opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { duration: 0.42, ease: EASE.out, delay: 0.18 } }} className="mt-3 block h-[46dvh] lg:h-[50dvh]">
        <Portrait look={trainee.look} crop="full" cutout title={trainee.name} className="h-full w-auto max-w-none !object-contain !object-bottom drop-shadow-[0_0_1.4rem_rgba(255,95,162,0.55)]" />
      </m.span>
    </m.button>
  );
}
