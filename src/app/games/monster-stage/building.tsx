"use client";

import type { CSSProperties, ReactNode } from "react";

import type { Attr, GameState, Look, TeacherRole } from "./engine";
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
  dorm: string;
  cafe: string;
  attrs: Record<Attr, string>;
};

const ATTR_ICON: Record<Attr, string> = { vocal: "🎤", dance: "💃", rap: "🎧", visual: "📸", charisma: "✨", variety: "😂" };

type Person = {
  key: string;
  look: Look | "mentor" | TeacherRole;
  name: string;
  id?: string;
  bubble?: string;
  dancing?: boolean;
  tired?: boolean;
  staff?: boolean;
};

export default function Building({ game, labels, selectedId, onSelect, dayMs }: {
  game: GameState; labels: Labels; selectedId: string | null; onSelect: (id: string) => void; dayMs: number;
}) {
  const train = (t: GameState["trainees"][number]) => (t.activity.kind === "train" ? t.activity.attr : null);
  const isBooth = (a: Attr | null) => a === "vocal" || a === "rap";
  const teachingNow = new Set(game.trainees.map(train).filter(Boolean) as Attr[]);

  const trainee = (t: GameState["trainees"][number]): Person => ({
    key: t.id, id: t.id, look: t.look, name: t.name, tired: t.energy < 30,
    bubble: t.activity.kind === "rest" ? "💤" : train(t) ? ATTR_ICON[train(t)!] : undefined,
    dancing: train(t) === "dance",
  });
  const teacher = (role: TeacherRole) => {
    const t = game.teachers.find((x) => x.role === role);
    return t ? [{ key: t.id, look: role, name: t.name, staff: true } as Person] : [];
  };

  const practice = [
    ...game.trainees.filter((t) => train(t) && !isBooth(train(t))).map(trainee),
    ...(teachingNow.has("dance") ? teacher("dance") : []),
  ];
  const booth = [
    ...game.trainees.filter((t) => isBooth(train(t))).map(trainee),
    ...(teachingNow.has("vocal") ? teacher("vocal") : []),
    ...(teachingNow.has("rap") ? teacher("rap") : []),
  ];
  const rest = game.trainees.filter((t) => t.activity.kind === "rest").map(trainee);
  const office: Person[] = [
    { key: "mentor", look: "mentor", name: "Han Seol", staff: true },
    ...game.teachers.filter((t) => !teachingNow.has(t.role)).map((t) => ({ key: t.id, look: t.role, name: t.name, staff: true }) as Person),
  ];
  const away = game.trainees.filter((t) => t.activity.kind === "job");

  const people = (list: Person[], wide?: boolean) => <People list={list} selectedId={selectedId} onSelect={onSelect} wide={wide} />;

  return (
    <div className="@container relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#120c24] shadow-2xl" style={{ aspectRatio: "16 / 10" }}>
      {/* Street at dusk behind the building */}
      <div className="absolute inset-0 bg-cover bg-center blur-[1px] brightness-75" style={{ backgroundImage: "url(/games/monster-stage/rooms/street.webp)" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/50" />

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
        <Room label={labels.rest} img="rest">{people(rest)}</Room>
        <Room label={labels.studio} img="studio" locked={labels.locked} />
        <Room label={labels.dorm} img="dorm" locked={labels.locked} />

        <Room label={labels.practice} img="practice" className="col-span-2">{people(practice, true)}</Room>
        <Room label={labels.vocalRoom} img="vocal">{people(booth)}</Room>

        <Room label={labels.office} img="office">{people(office)}</Room>
        <Room label={labels.entrance} img="lobby">
          {away.length ? (
            <div className="absolute inset-x-[6%] bottom-[8%] z-10 flex flex-wrap items-center gap-[2%] rounded-md bg-black/60 px-[3%] py-[2%]">
              <span className="text-[1.1cqw] font-semibold text-amber-200">🚐 {labels.away}</span>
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

function Room({ label, img, children, className = "", locked }: {
  label: string; img: string; children?: ReactNode; className?: string; locked?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-[0.4cqw] bg-cover bg-center ${className}`}
      style={{ backgroundImage: `url(/games/monster-stage/rooms/${img}.webp)` }}>
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25" />
      <span className="absolute left-[3%] top-[5%] z-20 rounded bg-black/65 px-[0.5cqw] py-[0.15cqw] text-[1.05cqw] font-semibold text-zinc-100">{label}</span>
      {children}
      {locked ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 backdrop-grayscale">
          <span className="rotate-[-6deg] rounded bg-amber-400 px-[0.8cqw] py-[0.2cqw] text-[1.2cqw] font-black uppercase tracking-wider text-black shadow">🔒 {locked}</span>
        </div>
      ) : null}
    </div>
  );
}

/** Standees along the floor of a room. They shrink and overlap as more people come in. */
function People({ list, selectedId, onSelect, wide }: { list: Person[]; selectedId: string | null; onSelect: (id: string) => void; wide?: boolean }) {
  if (!list.length) return null;
  const n = list.length;
  const width = Math.min(wide ? 15 : 30, (wide ? 48 : 96) / n + (n > 3 ? 4 : 0)); // % of the room width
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
              <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/3 rounded-full bg-white px-[0.3cqw] text-[1.3cqw] leading-tight shadow">{p.bubble}</span>
            ) : null}
            <Portrait look={p.look} crop="full" cutout title={p.name}
              className={`h-full w-full object-contain object-bottom drop-shadow-[0_0.3cqw_0.4cqw_rgba(0,0,0,0.55)] [mask-image:linear-gradient(to_bottom,black_82%,transparent)] ${p.tired ? "saturate-50" : ""} ${p.staff ? "brightness-95" : ""}`} />
            {selected ? <span className="absolute inset-x-[10%] bottom-[2%] h-[3%] rounded-full bg-[#ff2e88] shadow-[0_0_1cqw_#ff2e88]" /> : null}
          </>
        );
        const cls = `relative aspect-[448/608] max-h-full shrink-0 ${p.dancing ? "ms-dance" : "ms-idle"}`;
        return p.id ? (
          <button key={p.key} type="button" onClick={() => onSelect(p.id!)} aria-label={p.name} className={`${cls} cursor-pointer transition hover:brightness-110`} style={style}>{body}</button>
        ) : (
          <span key={p.key} className={cls} style={style}>{body}</span>
        );
      })}
    </div>
  );
}
