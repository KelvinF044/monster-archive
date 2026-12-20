"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";

import type { Attr, GameState, Look, TeacherRole } from "./engine";
import { ACTIVITY_ICONS, IconLock, IconVan } from "./icons";
import { DUR } from "./motion-tokens";
import Portrait from "./portrait";

/**
 * The agency seen as a cut-away building, in the same illustrated anime style as the story
 * scenes. Each room is a painted background; the people in it are portrait standees that
 * shrink and overlap when a room gets crowded, so everyone always stays visible.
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
  dancing?: boolean;
  /** Training in a non-dance room: a small hop. Resting: slow breathing. */
  training?: boolean;
  resting?: boolean;
  tired?: boolean;
  staff?: boolean;
};

export default function Building({ game, labels, selectedId, onSelect, dayMs }: {
  game: GameState; labels: Labels; selectedId: string | null; onSelect: (id: string) => void; dayMs: number;
}) {
  const train = (t: GameState["trainees"][number]) => (t.activity.kind === "train" ? t.activity.attr : null);
  // Which room each kind of training happens in.
  const ROOM_OF: Record<Attr, TeacherRole> = { dance: "dance", visual: "dance", vocal: "vocal", charisma: "vocal", rap: "rap", variety: "rap" };

  const trainee = (t: GameState["trainees"][number]): Person => ({
    key: t.id, id: t.id, look: t.look, name: t.name, tired: t.energy < 30,
    bubble: t.activity.kind === "rest" ? "rest" : train(t) ?? undefined,
    dancing: train(t) === "dance",
    training: !!train(t) && train(t) !== "dance",
    resting: t.activity.kind === "rest",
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

  // Walking: when someone changes room, slide them from where they stood (FLIP with the Web Animations API).
  const box = useRef<HTMLDivElement>(null);
  const spots = useRef<{ width: number; at: Map<string, DOMRect> }>({ width: 0, at: new Map() });
  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const width = root.getBoundingClientRect().width;
    const at = new Map<string, DOMRect>();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.querySelectorAll<HTMLElement>("[data-walk]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const key = el.dataset.walk!;
      at.set(key, r);
      const before = spots.current.at.get(key);
      if (!before || calm || Math.abs(spots.current.width - width) > 1) return;
      const dx = before.left - r.left;
      const dy = before.top - r.top;
      if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px)`, opacity: 0.4 }, { transform: "translate(0, 0)", opacity: 1 }],
        { duration: DUR.panel * 3200, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
      );
    });
    spots.current = { width, at };
  });

  const people = (list: Person[]) => <People list={list} selectedId={selectedId} onSelect={onSelect} />;

  return (
    <div ref={box} className="@container relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#120c24] shadow-2xl" style={{ aspectRatio: "16 / 10" }}>
      {/* Street at dusk behind the building */}
      <div className="absolute inset-0 bg-cover bg-center blur-[1px] brightness-75" style={{ backgroundImage: "url(/games/monster-stage/rooms/street.webp)" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/50" />
      {/* Time of day: the tint follows the day bar (dawn, bright day, dusk, night). Static when the clock is very fast or stopped. */}
      <DayTone dayKey={game.day} dayMs={dayMs} />

      {dayMs > 0 ? (
        <div className="absolute inset-x-0 top-0 z-20 h-[0.5%] min-h-1 bg-white/10">
          <div key={game.day} className="ms-day h-full bg-gradient-to-r from-amber-300 to-[#ff7ab8]" style={{ animationDuration: `${dayMs}ms` }} />
        </div>
      ) : null}

      {/* Roof sign */}
      <div className="absolute inset-x-[6%] top-[2.5%] z-10 flex h-[6.5%] items-center justify-center rounded-t-xl border-x-4 border-t-4 border-[#5b4a76] bg-gradient-to-b from-[#3b2d55] to-[#2b2140] shadow-lg">
        <span className="truncate px-3 font-display text-[2.4cqw] tracking-[0.3em] text-[#ffd0e6] drop-shadow-[0_0_10px_rgba(255,46,136,0.9)]">
          {game.agencyName.toUpperCase()}
        </span>
      </div>

      {/* Building body: 3 floors */}
      <div className="absolute inset-x-[4%] bottom-[2%] top-[9%] z-10 grid grid-cols-3 grid-rows-3 gap-[0.6%] rounded-lg border-[0.5cqw] border-[#6b5a86] bg-[#4a3b63] p-[0.5%] shadow-[0_1cqw_3cqw_rgba(0,0,0,0.6)]">
        <Room label={labels.rest} img="rest" lit={rest.length > 0}>{people(rest)}</Room>
        <Room label={labels.studio} img="studio" locked={labels.locked} />
        <Room label={labels.dorm} img="dorm" locked={labels.locked} />

        <Room label={labels.practice} img="practice" lit={roomPeople("dance").length > 1}>{people(roomPeople("dance"))}</Room>
        <Room label={labels.rapRoom} img="rap" lit={roomPeople("rap").length > 1}>{people(roomPeople("rap"))}</Room>
        <Room label={labels.vocalRoom} img="vocal" lit={roomPeople("vocal").length > 1}>{people(roomPeople("vocal"))}</Room>

        <Room label={labels.office} img="office" lit>{people(office)}</Room>
        <Room label={labels.entrance} img="lobby" lit={away.length > 0}>
          {away.length ? (
            <div className="absolute inset-x-[6%] bottom-[8%] z-10 flex flex-wrap items-center gap-[2%] rounded-md bg-black/60 px-[3%] py-[2%]">
              <span className="flex items-center gap-[0.4cqw] text-[1.1cqw] font-semibold text-amber-200"><IconVan size="1.6cqw" duo={false} />{labels.away}</span>
              {away.map((t) => (
                <button key={t.id} type="button" onClick={() => onSelect(t.id)} title={t.name} aria-label={t.name}
                  className={`h-[3.2cqw] w-[3.2cqw] overflow-hidden rounded-full border-2 ${selectedId === t.id ? "border-[#ff2e88]" : "border-white/80"}`}>
                  <Portrait look={t.look} className="h-full w-full" />
                </button>
              ))}
            </div>
          ) : null}
        </Room>
        <Room label={labels.cafe} img="cafe" locked={labels.locked} />
      </div>
    </div>
  );
}

/** Soft day/night tint. Opacity only, so it is cheap on simple phones. */
function DayTone({ dayKey, dayMs }: { dayKey: number; dayMs: number }) {
  if (dayMs <= 3000) return null;
  const style: CSSProperties = { animationDuration: `${dayMs}ms` };
  return (
    <div key={dayKey} className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true" data-testid="building-daytone">
      <div className="ms-night absolute inset-0 bg-[#0a0e3a]" style={style} />
      <div className="ms-dusk absolute inset-0 bg-[#ff7a3d]" style={style} />
    </div>
  );
}

function Room({ label, img, children, className = "", locked, lit = false }: {
  label: string; img: string; children?: ReactNode; className?: string; locked?: string; lit?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden rounded-[0.4cqw] bg-cover bg-center ${className}`}
      style={{ backgroundImage: `url(/games/monster-stage/rooms/${img}.webp)` }}>
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />
      {/* Soft light: empty rooms are a little dim, occupied rooms glow warm. */}
      <div className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-700 motion-reduce:transition-none ${lit || locked ? "opacity-0" : "opacity-25"}`} />
      <div data-lit={lit ? "true" : "false"} className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(255,214,150,0.32),transparent_70%)] transition-opacity duration-700 motion-reduce:transition-none ${lit ? "opacity-100" : "opacity-0"}`} />
      <span className="absolute left-[3%] top-[5%] z-20 rounded bg-black/65 px-[0.5cqw] py-[0.15cqw] text-[1.05cqw] font-semibold text-zinc-100">{label}</span>
      {children}
      {locked ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 backdrop-grayscale">
          <span className="flex rotate-[-6deg] items-center gap-[0.4cqw] rounded bg-amber-400 px-[0.8cqw] py-[0.2cqw] text-[1.2cqw] font-black uppercase tracking-wider text-black shadow"><IconLock size="1.5cqw" duo={false} />{locked}</span>
        </div>
      ) : null}
    </div>
  );
}

/** Standees along the floor of a room. They shrink and overlap as more people come in. */
function People({ list, selectedId, onSelect }: { list: Person[]; selectedId: string | null; onSelect: (id: string) => void }) {
  if (!list.length) return null;
  const n = list.length;
  const width = Math.min(30, 96 / n + (n > 3 ? 4 : 0)); // % of the room width
  return (
    <div className="absolute inset-x-[3%] bottom-0 top-[18%] z-10 flex items-end justify-center">
      {list.map((p, i) => {
        const style: CSSProperties = {
          width: `${width}%`,
          marginLeft: i === 0 ? 0 : `-${Math.max(0, width * (n > 3 ? 0.28 : 0.05))}%`,
          animationDelay: `${(i * 0.37) % 2}s`,
          zIndex: n - Math.abs(i - (n - 1) / 2),
        };
        const selected = p.id && selectedId === p.id;
        const body = (
          <>
            {p.bubble ? (
              <span className="absolute left-1/2 top-0 z-10 grid -translate-x-1/2 -translate-y-1/3 place-items-center rounded-full bg-white p-[0.3cqw] text-violet-700 shadow">
                {(() => { const Icon = ACTIVITY_ICONS[p.bubble]; return <Icon size="1.7cqw" duo={false} />; })()}
              </span>
            ) : null}
            <Portrait look={p.look} crop="full" cutout title={p.name}
              className={`h-full w-full object-contain object-bottom drop-shadow-[0_0.3cqw_0.4cqw_rgba(0,0,0,0.55)] [mask-image:linear-gradient(to_bottom,black_82%,transparent)] ${p.tired ? "saturate-50" : ""} ${p.staff ? "brightness-95" : ""}`} />
            {selected ? <span className="absolute inset-x-[10%] bottom-[2%] h-[3%] rounded-full bg-[#ff2e88] shadow-[0_0_1cqw_#ff2e88]" /> : null}
          </>
        );
        const motion = p.dancing ? "ms-dance" : p.training ? "ms-hop" : p.resting ? "ms-breathe" : "ms-idle";
        const cls = `relative block h-full w-full ${motion}`;
        return (
          <span key={p.key} data-walk={p.key} className="relative aspect-[448/608] max-h-full shrink-0" style={style}>
            {p.id ? (
              <button type="button" onClick={() => onSelect(p.id!)} aria-label={p.name} className={`${cls} cursor-pointer transition hover:brightness-110`}>{body}</button>
            ) : (
              <span className={cls}>{body}</span>
            )}
          </span>
        );
      })}
    </div>
  );
}
