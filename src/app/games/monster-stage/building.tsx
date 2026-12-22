"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { RoomArt, type RoomKey } from "./agency/room-life";
import { SeasonDressing, WeatherBack, WeatherFront } from "./agency/season";
import { useSky, useSleep } from "./agency/sky";
import { dateOf, RANKS, rankOf, type Attr, type GameState, type Look, type Rank, type TeacherRole } from "./engine";
import { ACTIVITY_ICONS, IconLock, IconMoney, IconVan } from "./icons";
import { DUR } from "./motion-tokens";
import Portrait, { faceOf } from "./portrait";
import type { Sheet } from "./sheets/Sheets";
import { MICS } from "./stage/scene/marks";
import { RANK_STYLE } from "./ui/shared";

/**
 * The agency seen as a cut-away building, in the same illustrated anime style as the story
 * scenes. Each room is a painted background; the people in it are portrait standees that
 * shrink and overlap when a room gets crowded, so everyone always stays visible.
 *
 * What makes it live is in `agency/`: the light of the day (sky.ts), the season outside (season.tsx) and
 * the small loops of each room (room-life.tsx). All of it is transform and opacity only.
 */

type Labels = {
  office: string;
  practice: string;
  rest: string;
  studio: string;
  entrance: string;
  locked: string;
  away: string;
  vocalRoom: string;
  rapRoom: string;
  dorm: string;
  cafe: string;
  attrs: Record<Attr, string>;
};

type Person = {
  key: string;
  look: Look | "mentor" | TeacherRole;
  name: string;
  id?: string;
  bubble?: Attr | "rest";
  resting?: boolean;
  tired?: boolean;
  staff?: boolean;
  /** Good news of this trainee, shown over her head for a moment. */
  cheer?: Cheer;
};

type Trainee = GameState["trainees"][number];
type Cheer = { id: string; kind: "rank" | "job"; rank: Rank; day: number };

const doing = (t: Trainee) => (t.activity.kind === "train" ? t.activity.attr : t.activity.kind);

/** Compares two moments of the game: who went up a rank, and who came back from a job. */
function newCheers(before: Trainee[], now: Trainee[], day: number, old: Cheer[]): Cheer[] {
  const list: Cheer[] = [];
  for (const t of now) {
    const b = before.find((x) => x.id === t.id);
    if (!b || b === t) { const kept = old.find((c) => c.id === t.id && day - c.day < 2); if (kept) list.push(kept); continue; }
    const rank = rankOf(t.attrs);
    if (RANKS.indexOf(rank) > RANKS.indexOf(rankOf(b.attrs))) list.push({ id: t.id, kind: "rank", rank, day });
    else if (b.activity.kind === "job" && t.activity.kind !== "job") list.push({ id: t.id, kind: "job", rank, day });
    // An older one stays until it has played, unless she changed room (it would play again there).
    else { const kept = old.find((c) => c.id === t.id && day - c.day < 2 && doing(b) === doing(t)); if (kept) list.push(kept); }
  }
  return list;
}

export default function Building({ game, labels, selectedId, onSelect, dayMs, onOpen }: {
  /** Opens a window of the building (a room to renovate, the team). */
  onOpen?: (sheet: Sheet) => void;
  game: GameState; labels: Labels; selectedId: string | null; onSelect: (id: string) => void; dayMs: number;
}) {
  const month = dateOf(game.day).getUTCMonth();
  // Good news: found by comparing with the last render, so no new data is needed.
  const [last, setLast] = useState<{ trainees: Trainee[]; cheers: Cheer[] }>({ trainees: game.trainees, cheers: [] });
  if (last.trainees !== game.trainees) setLast({ trainees: game.trainees, cheers: newCheers(last.trainees, game.trainees, game.day, last.cheers) });

  const train = (t: Trainee) => (t.activity.kind === "train" ? t.activity.attr : null);
  // Which room each kind of training happens in.
  const ROOM_OF: Record<Attr, TeacherRole> = { dance: "dance", visual: "dance", vocal: "vocal", charisma: "vocal", rap: "rap", variety: "rap" };

  const trainee = (t: Trainee): Person => ({
    key: t.id, id: t.id, look: t.look, name: t.name, tired: t.energy < 30,
    bubble: t.activity.kind === "rest" ? "rest" : train(t) ?? undefined,
    resting: t.activity.kind === "rest",
    cheer: last.cheers.find((c) => c.id === t.id),
  });
  // Teachers always stay in their own room.
  const roomPeople = (role: TeacherRole) => {
    const t = game.teachers.find((x) => x.role === role);
    return [
      ...(t ? [{ key: t.id, look: role, name: t.name, staff: true } as Person] : []),
      ...game.trainees.filter((tr) => train(tr) && ROOM_OF[train(tr)!] === role).map(trainee),
    ];
  };
  const rest = game.trainees.filter((t) => t.activity.kind === "rest").map(trainee);
  const office: Person[] = [{ key: "mentor", look: "mentor", name: "Han Seol", staff: true }];
  const away = game.trainees.filter((t) => t.activity.kind === "job");

  // Walking: when someone changes room, they come in from the side they were on, with small steps
  // (FLIP with the Web Animations API). On the same floor of the same room they just move over.
  const box = useRef<HTMLDivElement>(null);
  const spots = useRef<{ width: number; at: Map<string, { r: DOMRect; room?: string }> }>({ width: 0, at: new Map() });
  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const width = root.getBoundingClientRect().width;
    const at = new Map<string, { r: DOMRect; room?: string }>();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.querySelectorAll<HTMLElement>("[data-walk]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const key = el.dataset.walk!;
      const home = el.closest<HTMLElement>("[data-room]");
      const room = home?.dataset.room;
      at.set(key, { r, room });
      const before = spots.current.at.get(key);
      if (!before || calm || Math.abs(spots.current.width - width) > 1) return;
      let dx = before.r.left - r.left;
      let dy = before.r.top - r.top;
      if (before.room !== room && home) {
        const reach = home.clientWidth * 0.62;
        dx = (dx < -3 ? -1 : 1) * reach;
        dy = 0;
      }
      if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      const duration = DUR.panel * 3200;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 0.4 }, { transform: "translate(0, 0)", opacity: 1 }], { duration, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
      const lean = dx > 0 ? -5 : 5;
      el.querySelector<HTMLElement>("[data-steps]")?.animate(
        [{ translate: "0 0", rotate: `${lean}deg` }, { translate: "0 -5%", rotate: `${lean * 0.2}deg` }, { translate: "0 0", rotate: `${lean}deg` }],
        { duration: duration / 4, iterations: 4, easing: "ease-in-out" },
      );
    });
    // Dancers follow the same count, whenever each one came in.
    root.querySelectorAll<HTMLElement>("[data-beat]").forEach((el) => el.getAnimations?.().forEach((a) => { if (a.id === "" && a.playState === "running" && Number(a.startTime) > 0) a.startTime = 0; }));
    spots.current = { width, at };
  });

  useSky(box, game.day, dayMs);
  useSleep(box);

  const people = (list: Person[]) => <People list={list} selectedId={selectedId} onSelect={onSelect} />;

  const dance = roomPeople("dance"), rap = roomPeople("rap"), vocal = roomPeople("vocal");

  return (
    <div ref={box} className="ms-agency @container relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#120c24] shadow-2xl" style={{ aspectRatio: "16 / 10" }}>
      {/* Street behind the building: sunset by day, lamps and windows by night */}
      <div className="absolute inset-0 bg-cover bg-center blur-[1px] brightness-90" style={{ backgroundImage: "url(/games/monster-stage/rooms/street.webp)" }} />
      <div data-sky="night" className="absolute inset-0 bg-cover bg-center opacity-0" style={{ backgroundImage: "url(/games/monster-stage/rooms/street-night.webp)" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/50" />
      <DayTone slow={dayMs > 3000} />
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true"><WeatherBack month={month} /></div>

      {dayMs > 0 ? (
        <div className="absolute inset-x-0 top-0 z-20 h-[0.5%] min-h-1 bg-white/10">
          <div key={game.day} className="ms-day h-full bg-gradient-to-r from-amber-300 to-[#ff7ab8]" style={{ animationDuration: `${dayMs}ms` }} />
        </div>
      ) : null}

      <Roof name={game.agencyName} winter={month === 11 || month < 2} />

      {/* Building body: 3 floors */}
      <div className="absolute inset-x-[4.5%] bottom-[2%] top-[11.5%] z-10 grid grid-cols-3 grid-rows-3 gap-[0.6%] rounded-lg border-[0.5cqw] border-[#6b5a86] bg-[#4a3b63] p-[0.5%] shadow-[0_1cqw_3cqw_rgba(0,0,0,0.6)]">
        <Room label={labels.rest} img="rest" month={month} lit={rest.length > 0}>{people(rest)}</Room>
        <Room label={labels.studio} img="studio" month={month} locked={labels.locked} />
        <Room label={labels.dorm} img="dorm" month={month} locked={labels.locked} />

        <Room label={labels.practice} img="practice" month={month} lit={dance.length > 1}>{people(dance)}</Room>
        <Room label={labels.rapRoom} img="rap" month={month} lit={rap.length > 1}>{people(rap)}</Room>
        <Room label={labels.vocalRoom} img="vocal" month={month} lit={vocal.length > 1}>{people(vocal)}</Room>

        <Room label={labels.office} img="office" month={month} lit>{people(office)}</Room>
        <Room label={labels.entrance} img="lobby" month={month} lit={away.length > 0}>
          {away.length ? (
            <div className="absolute inset-x-[6%] bottom-[8%] z-10 flex flex-wrap items-center gap-[2%] rounded-md bg-black/60 px-[3%] py-[2%]">
              <span className="flex items-center gap-[0.4cqw] text-[1.1cqw] font-semibold text-amber-200"><IconVan size="1.6cqw" duo={false} />{labels.away}</span>
              {away.map((t) => (
                <button key={t.id} type="button" onClick={() => onSelect(t.id)} title={t.name} aria-label={t.name} data-walk={t.id}
                  className={`h-[3.2cqw] w-[3.2cqw] overflow-hidden rounded-full border-2 ${selectedId === t.id ? "border-[#ff2e88]" : "border-white/80"}`}>
                  <Portrait look={t.look} className="h-full w-full" />
                </button>
              ))}
            </div>
          ) : null}
        </Room>
        <Room label={labels.cafe} img="cafe" month={month} locked={labels.locked} />
      </div>

      {/* The season comes in front too, but only a little of it: faces and names stay clear. */}
      <div className="pointer-events-none absolute inset-0 z-[12] overflow-hidden" aria-hidden="true">
        <SeasonDressing key={month} month={month} />
        <WeatherFront month={month} />
      </div>
    </div>
  );
}

/** Warm light of the sunset over the street. Opacity only, so it is cheap on simple phones. */
function DayTone({ slow }: { slow: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true" data-testid={slow ? "building-daytone" : undefined}>
      <div data-sky="dusk" className="absolute inset-0 bg-gradient-to-t from-[#ff7a3d]/35 to-[#ff5c8a]/15 opacity-0" />
    </div>
  );
}

/** The roof: neon sign, water tank, antenna with a slow red light, and the cat of the agency. */
function Roof({ name, winter }: { name: string; winter: boolean }) {
  const text = name.toUpperCase();
  return (
    <>
      <div className="pointer-events-none absolute inset-x-[4.5%] top-[2.4%] z-10 h-[9.3%]" aria-hidden="true">
        <svg viewBox="0 0 910 58" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <g stroke="#1d1430" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M130 58V44M144 58V44M166 58V44M180 58V44" stroke="#4a3b63" strokeWidth="4" />
            <path d="M124 45V13Q124 4 155 4T186 13V45Z" fill="#3f6fb5" />
            <path d="M160 4.2Q186 5 186 13V45H166Z" fill="#325a96" stroke="none" />
            <path d="M124 22Q155 28 186 22M124 34Q155 40 186 34" fill="none" stroke="#274778" />
            <ellipse cx="155" cy="6.5" rx="12" ry="3" fill="#7fa8e0" />
            <rect x="60" y="36" width="42" height="22" rx="2" fill="#8d83a6" /><circle cx="81" cy="47" r="8" fill="#5c5276" /><path d="M75 47H87M81 41V53" stroke="#8d83a6" />
            <path d="M862 58V6M850 14H874M854 22H870M846 6H878" stroke="#8d83a6" strokeWidth="2.4" fill="none" />
            <path d="M822 58V42" stroke="#4a3b63" strokeWidth="4" /><g transform="rotate(-38 822 32)"><ellipse cx="822" cy="32" rx="19" ry="9" fill="#a79cc4" /><ellipse cx="822" cy="29.5" rx="19" ry="7.5" fill="#e4dcf6" /><path d="M822 30V15" /><circle cx="822" cy="14" r="2.6" fill="#ff7ab8" /></g>
          </g>
        </svg>
        <i className="ms-beacon absolute h-[1.8cqw] w-[1.8cqw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff_6%,#ff4d5e_24%,rgba(255,77,94,0.35)_42%,transparent_70%)]" style={{ left: "94.7%", top: "9%" }} />
        <Cat winter={winter} />
      </div>
      <div className="absolute inset-x-[25%] top-[3.2%] z-10 flex h-[7.4%] items-center justify-center rounded-lg border-[0.35cqw] border-[#5b4a76] bg-gradient-to-b from-[#3b2d55] to-[#241a38] shadow-lg">
        <span className="ms-neon relative truncate px-3 font-display text-[2.4cqw] tracking-[0.3em] text-[#ffd0e6] drop-shadow-[0_0_10px_rgba(255,46,136,0.9)]">
          {text}
        </span>
        <i data-sky="night" className="pointer-events-none absolute inset-[-55%_-6%] bg-[radial-gradient(closest-side,rgba(255,46,136,0.42),transparent)] opacity-0" />
      </div>
    </>
  );
}

/**
 * A cat sits on the roof. Her tail never stops; in winter she wears a scarf. Each moving part is its own
 * box with a small drawing inside: browsers can only animate boxes, not parts of an SVG, off the main thread.
 */
function Cat({ winter }: { winter: boolean }) {
  const art = "absolute inset-0 h-full w-full overflow-visible";
  return (
    <span className="absolute bottom-0 left-[79%] aspect-[60/56] h-[96%]">
      <i className="ms-tail absolute inset-0">
        <svg viewBox="0 0 60 56" className={art}><path d="M42 50C54 51 58 42 53 35 50 31 47 34 49 37" fill="none" stroke="#2a1c3e" strokeWidth="5" strokeLinecap="round" /></svg>
      </i>
      <svg viewBox="0 0 60 56" className={art}>
        <path d="M17 54C13 42 17 32 25 29 35 28 45 38 44 54Z" fill="#2a1c3e" />
        <path d="M36 32C42 38 45 45 44 54H39C41 46 40 38 36 32Z" fill="#6f4f96" />
      </svg>
      <i className="ms-nod absolute inset-0">
        <svg viewBox="0 0 60 56" className={art}>
          <path d="M11 21 9.5 7 18.5 13H26.5L35.5 7 34 21C34 29 29 33 22.5 33S11 29 11 21Z" fill="#2a1c3e" />
          <path d="M35.5 7 34 21C34 26 32 29.5 28.5 31.5 31 26 31.5 18 28.5 12.2Z" fill="#6f4f96" />
          <path d="M12.2 11.5 12.7 16.5 16 13.8Z" fill="#ff7ab8" />
          <path d="M21 26.3h2.6l-1.3 1.5Z" fill="#ff9fc6" />
        </svg>
        <i className="ms-blink absolute inset-0">
          <svg viewBox="0 0 60 56" className={art}>
            <ellipse cx="17.5" cy="21.5" rx="2.1" ry="2.9" fill="#ffe27a" /><ellipse cx="27" cy="21.5" rx="2.1" ry="2.9" fill="#ffe27a" />
            <ellipse cx="17.8" cy="21.5" rx=".8" ry="2.3" fill="#2a1c3e" /><ellipse cx="26.7" cy="21.5" rx=".8" ry="2.3" fill="#2a1c3e" />
          </svg>
        </i>
      </i>
      {winter ? <svg viewBox="0 0 60 56" className={art}><path d="M14 31Q23 37 33 31L34 35.5Q24 41 14.5 35.5ZM28 36.5 33 47 38 44.5 33 34.5Z" fill="#ff3d6e" /></svg> : null}
    </span>
  );
}

function Room({ label, img, month, children, className = "", locked, lit = false }: {
  label: string; img: RoomKey; month: number; children?: ReactNode; className?: string; locked?: string; lit?: boolean;
}) {
  return (
    <div data-room={img} className={`relative overflow-hidden rounded-[0.4cqw] bg-[#1a1230] ${className}`}>
      <RoomArt room={img} busy={lit} locked={!!locked} month={month} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />
      {/* Soft light: empty rooms are a little dim, occupied rooms glow warm. */}
      <div className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-700 motion-reduce:transition-none ${lit || locked ? "opacity-0" : "opacity-20"}`} />
      <div data-lit={lit ? "true" : "false"} className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(255,214,150,0.32),transparent_70%)] transition-opacity duration-700 motion-reduce:transition-none ${lit ? "opacity-100" : "opacity-0"}`} />
      <span className="absolute left-[3%] top-[5%] z-20 rounded bg-black/65 px-[0.5cqw] py-[0.15cqw] text-[1.05cqw] font-semibold text-zinc-100">{label}</span>
      {children}
      {locked ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55">
          <span className="flex rotate-[-6deg] items-center gap-[0.4cqw] rounded bg-amber-400 px-[0.8cqw] py-[0.2cqw] text-[1.2cqw] font-black uppercase tracking-wider text-black shadow"><IconLock size="1.5cqw" duo={false} />{locked}</span>
        </div>
      ) : null}
    </div>
  );
}

/** How each activity moves (classes in game.css). */
const MOVES: Record<Attr | "rest", string> = {
  dance: "ms-live-dance", visual: "ms-live-pose", vocal: "ms-live-sing", charisma: "ms-live-sing", rap: "ms-live-rap", variety: "ms-live-fun", rest: "ms-live-rest",
};

/** A stable number in 0..1 for each person, so nobody moves at the same time as the others. */
const own = (key: string) => { let h = 7; for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) % 997; return h / 997; };

/** Standees along the floor of a room. They shrink and overlap as more people come in. */
function People({ list, selectedId, onSelect }: { list: Person[]; selectedId: string | null; onSelect: (id: string) => void }) {
  if (!list.length) return null;
  const n = list.length;
  const width = Math.min(30, 96 / n + (n > 3 ? 4 : 0)); // % of the room width
  return (
    <div className="absolute inset-x-[3%] bottom-0 top-[18%] z-10 flex items-end justify-center">
      {list.map((p, i) => {
        const me = own(p.key);
        const beat = p.bubble === "dance";
        const style: CSSProperties = {
          width: `${width}%`,
          marginLeft: i === 0 ? 0 : `-${Math.max(0, width * (n > 3 ? 0.28 : 0.05))}%`,
          zIndex: n - Math.abs(i - (n - 1) / 2),
        };
        // Own rhythm: tired people move slower, and dancers keep the same count.
        const rhythm = { "--k": beat ? 1 : (0.9 + me * 0.28) * (p.tired ? 1.4 : 1), "--d": beat ? 0 : me * 8 } as CSSProperties;
        const selected = p.id && selectedId === p.id;
        const ear = p.id && typeof p.look !== "string" && (p.bubble === "rap" || p.bubble === "vocal" || p.bubble === "variety") ? MICS[faceOf(p.look)] : null;
        const body = (
          <>
            {p.bubble ? (
              <span className="absolute left-1/2 top-0 z-10 grid -translate-x-1/2 -translate-y-1/3 place-items-center rounded-full bg-white p-[0.3cqw] text-violet-700 shadow">
                {(() => { const Icon = ACTIVITY_ICONS[p.bubble]; return <Icon size="1.7cqw" duo={false} />; })()}
              </span>
            ) : null}
            <Portrait look={p.look} crop="full" cutout title={p.name}
              className={`h-full w-full object-contain object-bottom drop-shadow-[0_0.3cqw_0.4cqw_rgba(0,0,0,0.55)] [mask-image:linear-gradient(to_bottom,black_82%,transparent)] ${p.tired ? "saturate-50" : ""} ${p.staff ? "brightness-95" : ""}`} />
            {/* In-ear monitor: a small light that blinks while she sings or raps. */}
            {ear ? <i aria-hidden="true" className="ms-ear absolute aspect-square w-[7.5%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff_12%,#35e0ff_26%,rgba(53,224,255,0.4)_44%,transparent_70%)]" style={{ left: `${(ear[0] / 448) * 100 + (ear[0] > 224 ? 2.5 : -2.5)}%`, top: `${(ear[1] / 608) * 100}%` }} /> : null}
            {selected ? <span className="absolute inset-x-[10%] bottom-[2%] h-[3%] rounded-full bg-[#ff2e88] shadow-[0_0_1cqw_#ff2e88]" /> : null}
          </>
        );
        const cls = `relative block h-full w-full ${p.bubble ? MOVES[p.bubble] : "ms-live-idle"}`;
        return (
          <span key={p.key} data-walk={p.key} className="relative aspect-[448/608] max-h-full shrink-0" style={style}>
            <i aria-hidden="true" className="absolute inset-x-[-4%] bottom-[-3%] h-[13%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(10,4,24,0.6),transparent)]" />
            <span data-steps className={`relative block h-full w-full ${p.cheer ? "ms-cheer" : ""}`}>
              {p.id ? (
                <button type="button" onClick={() => onSelect(p.id!)} aria-label={p.name} data-beat={beat ? "" : undefined} style={rhythm} className={`${cls} cursor-pointer transition-[filter] hover:brightness-110`}>{body}</button>
              ) : (
                <span className={cls} style={rhythm}>{body}</span>
              )}
            </span>
            {p.resting && p.tired ? <Sleepy /> : null}
            {p.cheer ? <GoodNews cheer={p.cheer} /> : null}
          </span>
        );
      })}
    </div>
  );
}

/** Two little "z" that float up from someone who is very tired. */
function Sleepy() {
  return [0, 1].map((i) => (
    <i key={i} aria-hidden="true" className="ms-zzz absolute left-[72%] top-[6%] w-[16%]" style={{ animationDelay: `${-i * 1.7}s` }}>
      <svg viewBox="0 0 10 10" className="block w-full">
        <path d="M2 2h6L2 8h6" fill="none" stroke="#2b1a4a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /><path d="M2 2h6L2 8h6" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </i>
  ));
}

const SPARKS = [-78, -46, -16, 16, 46, 78];

/** Rank up (the new letter) or job done (a coin), with a small burst. Plays once; the toast says it in words. */
function GoodNews({ cheer }: { cheer: Cheer }) {
  const rank = cheer.kind === "rank";
  return (
    <span aria-hidden="true" data-cheer={cheer.kind} className="pointer-events-none absolute left-1/2 top-[-12%] z-20">
      <i className={`ms-news-ring absolute h-[9cqw] w-[9cqw] -translate-x-1/2 -translate-y-1/2 rounded-full ${rank ? "ms-burst" : "bg-[radial-gradient(circle,rgba(255,236,170,0.9),rgba(251,191,36,0.4)_45%,transparent_70%)]"}`} />
      {SPARKS.map((d, i) => (
        <i key={d} className="absolute left-0 top-0" style={{ rotate: `${d}deg` }}>
          <i className={`ms-news-spark block h-[1.1cqw] w-[0.36cqw] rounded-full ${i % 2 ? "bg-[#ff7ab8]" : "bg-amber-300"}`} />
        </i>
      ))}
      <span className={`ms-news-badge absolute grid h-[3.6cqw] min-w-[3.6cqw] place-items-center rounded-full border-[0.3cqw] border-white px-[0.5cqw] font-display text-[2cqw] leading-none shadow-lg ${rank ? RANK_STYLE[cheer.rank] : "bg-amber-400 text-amber-950"}`}>
        {rank ? cheer.rank : <IconMoney size="2.2cqw" duo={false} />}
      </span>
    </span>
  );
}
