"use client";

import type { CSSProperties } from "react";

import type { Attr, GameState, Look } from "./engine";
import { HAIR, HAIR_LIGHT, MENTOR_LOOK, OUTFIT, OUTFIT_TRIM, SKIN } from "./portrait";

/**
 * The agency seen as a cut-away building: each room is a stage where the trainees walk around
 * doing what the player scheduled (training, resting, leaving for a job). Original art, drawn
 * with SVG and CSS so it scales from a phone to a 4K monitor.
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

export default function Building({ game, labels, selectedId, onSelect, dayMs }: {
  game: GameState; labels: Labels; selectedId: string | null; onSelect: (id: string) => void; dayMs: number;
}) {
  const training = game.trainees.filter((t) => t.activity.kind === "train");
  const resting = game.trainees.filter((t) => t.activity.kind === "rest");
  const away = game.trainees.filter((t) => t.activity.kind === "job");
  const isBooth = (a: Attr) => a === "vocal" || a === "rap";
  const boothTrainees = training.filter((t) => t.activity.kind === "train" && isBooth(t.activity.attr));
  const floorTrainees = training.filter((t) => t.activity.kind === "train" && !isBooth(t.activity.attr));
  const teachingNow = new Set(training.map((t) => (t.activity.kind === "train" ? t.activity.attr : "")));
  const teachersIn = (roles: string[]) => game.teachers.filter((t) => roles.includes(t.role) && teachingNow.has(t.role));

  return (
    <div className="@container relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#120c24] shadow-2xl" style={{ aspectRatio: "16 / 10" }}>
      <Sky />
      {/* Day progress */}
      {dayMs > 0 ? (
        <div className="absolute inset-x-0 top-0 z-20 h-1 bg-white/10">
          <div key={game.day} className="ms-day h-full bg-gradient-to-r from-amber-300 to-[#ff7ab8]" style={{ animationDuration: `${dayMs}ms` }} />
        </div>
      ) : null}

      {/* Roof + sign */}
      <div className="absolute inset-x-[4%] top-[3%] z-10 flex h-[7%] items-center justify-center rounded-t-xl bg-[#2b2140] shadow-inner">
        <span className="truncate px-3 font-display text-[2.6cqw] tracking-widest text-[#ffb3d6] drop-shadow-[0_0_8px_rgba(255,46,136,0.8)]">
          {game.agencyName.toUpperCase()}
        </span>
      </div>

      {/* Building body: 3 floors */}
      <div className="absolute inset-x-0 bottom-0 z-10 h-[3%] bg-[#1f1b2b]" />
      <div className="absolute inset-x-[4%] bottom-[3%] top-[10%] z-10 grid grid-cols-3 grid-rows-3 gap-[0.5%] rounded-b-xl bg-[#3a2d52] p-[0.5%]">
        {/* 3F */}
        <Room label={labels.rest} wall="#5a3b4f" floor="#7a5a48" furniture={<RestFurniture />}>
          {resting.map((t, i) => (
            <Sprite key={t.id} look={t.look} seed={i + 3} onClick={() => onSelect(t.id)} selected={selectedId === t.id}
              bubble="💤" slow tired={t.energy < 30} name={t.name} />
          ))}
        </Room>
        <Room label={labels.studio} wall="#2a2a35" floor="#3a3a44" furniture={<StudioFurniture />} locked={labels.locked} />
        <Room label={labels.dorm} wall="#4a3f5f" floor="#8a6a55" furniture={<DormFurniture />} locked={labels.locked} />
        {/* 2F */}
        <Room label={labels.practice} wall="#4c3a78" floor="#a7774f" furniture={<PracticeFurniture />} className="col-span-2">
          {floorTrainees.map((t, i) => (
            <Sprite key={t.id} look={t.look} seed={i} onClick={() => onSelect(t.id)} selected={selectedId === t.id}
              bubble={t.activity.kind === "train" ? ATTR_ICON[t.activity.attr] : undefined} dancing={t.activity.kind === "train" && t.activity.attr === "dance"}
              tired={t.energy < 30} name={t.name} />
          ))}
          {teachersIn(["dance"]).map((t, i) => (
            <Sprite key={t.id} look={teacherLook(i)} adult seed={i + 9} />
          ))}
        </Room>
        <Room label={labels.vocalRoom} wall="#2f4a5e" floor="#6b5a4a" furniture={<VocalFurniture />}>
          {boothTrainees.map((t, i) => (
            <Sprite key={t.id} look={t.look} seed={i + 6} onClick={() => onSelect(t.id)} selected={selectedId === t.id}
              bubble={t.activity.kind === "train" ? ATTR_ICON[t.activity.attr] : undefined} tired={t.energy < 30} name={t.name} />
          ))}
          {teachersIn(["vocal", "rap"]).map((t, i) => (
            <Sprite key={t.id} look={teacherLook(i + 1)} adult seed={i + 12} />
          ))}
        </Room>
        {/* 1F */}
        <Room label={labels.office} wall="#3b4f6b" floor="#6b4f3a" furniture={<OfficeFurniture />}>
          <Sprite look={MENTOR_LOOK} adult seed={1} />
          {game.teachers.filter((t) => !teachingNow.has(t.role)).map((t, i) => (
            <Sprite key={t.id} look={teacherLook(i)} adult seed={i + 5} />
          ))}
        </Room>
        <Room label={labels.entrance} wall="#355a5a" floor="#5c5c66" furniture={<EntranceFurniture />}>
          {away.length ? (
            <div className="absolute bottom-[14%] right-[4%] flex -space-x-2">
              {away.map((t) => (
                <button key={t.id} type="button" onClick={() => onSelect(t.id)} title={t.name}
                  className={`h-[3.4cqw] w-[3.4cqw] rounded-full border-2 ${selectedId === t.id ? "border-[#ff2e88]" : "border-white/70"}`}
                  style={{ background: HAIR[t.look.hair % HAIR.length] }} />
              ))}
            </div>
          ) : null}
          {away.length ? <span className="absolute left-[6%] top-[24%] rounded bg-black/60 px-1.5 py-0.5 text-[1.15cqw] text-amber-200">{labels.away} · {away.length}</span> : null}
        </Room>
        <Room label={labels.cafe} wall="#5e4a35" floor="#7a6a5a" furniture={<CafeFurniture />} locked={labels.locked} />
      </div>
    </div>
  );
}

function teacherLook(i: number): Look {
  return { skin: (i + 2) % 5, hair: i % 3, hairStyle: 1, bangs: 2, eyes: 1, outfit: 2, accessory: 0 };
}

function Sky() {
  const night = false;
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ms-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#0b0820" : "#2a1b5c"} />
          <stop offset="1" stopColor={night ? "#1d1238" : "#e2779f"} />
        </linearGradient>
      </defs>
      <rect width="160" height="100" fill="url(#ms-sky)" />
      <g fill="#1a1230" opacity="0.8">
        <rect x="0" y="60" width="10" height="40" /><rect x="12" y="52" width="8" height="48" /><rect x="150" y="56" width="10" height="44" />
        <rect x="140" y="64" width="9" height="36" /><rect x="2" y="70" width="14" height="30" />
      </g>
      <circle cx="138" cy="14" r="5" fill="#ffe3a3" opacity="0.85" />
    </svg>
  );
}

function Room({ label, wall, floor, furniture, children, className = "", locked }: {
  label: string; wall: string; floor: string; furniture: React.ReactNode; children?: React.ReactNode; className?: string; locked?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-md ${className}`} style={{ background: wall }}>
      {/* wall light */}
      <div className="absolute inset-x-0 top-0 h-[30%] bg-gradient-to-b from-white/10 to-transparent" />
      {/* floor */}
      <div className="absolute inset-x-0 bottom-0 h-[18%]" style={{ background: floor }}>
        <div className="h-[8%] bg-black/30" />
      </div>
      <div className="absolute inset-0">{furniture}</div>
      <span className="absolute left-[4%] top-[5%] z-10 rounded bg-black/55 px-1.5 py-0.5 text-[1.15cqw] font-semibold text-zinc-100">{label}</span>
      <div className="absolute inset-x-[3%] bottom-[10%] top-[25%] z-10 flex items-end justify-center gap-[2%]">{children}</div>
      {locked ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55">
          <span className="rotate-[-8deg] rounded bg-amber-400 px-2 py-0.5 text-[1.3cqw] font-black uppercase tracking-wider text-black shadow">{locked}</span>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chibi sprite                                                        */
/* ------------------------------------------------------------------ */

function Sprite({ look, seed, onClick, selected, bubble, dancing, slow, tired, adult, name }: {
  look: Look; seed: number; onClick?: () => void; selected?: boolean; bubble?: string; dancing?: boolean; slow?: boolean; tired?: boolean; adult?: boolean; name?: string;
}) {
  const skin = SKIN[look.skin % SKIN.length];
  const hair = HAIR[look.hair % HAIR.length];
  const hairLight = HAIR_LIGHT[look.hair % HAIR_LIGHT.length];
  const outfit = OUTFIT[look.outfit % OUTFIT.length];
  const trim = OUTFIT_TRIM[look.outfit % OUTFIT_TRIM.length];
  const style: CSSProperties = {
    animationDelay: `${(seed * 0.37) % 2}s`,
    animationDuration: dancing ? "0.7s" : slow ? "4s" : "2.2s",
  };
  const longHair = look.hairStyle % 5 === 0 || look.hairStyle % 5 === 4;

  const body = (
    <svg viewBox="0 0 40 70" className="h-full w-full overflow-visible" aria-hidden="true">
      <ellipse cx="20" cy="68" rx="10" ry="2" fill="#000" opacity="0.3" />
      {/* hair back */}
      {longHair ? <path d="M8 16 Q8 2 20 2 Q32 2 32 16 L33 34 Q20 37 7 34 Z" fill={hair} /> : null}
      {look.hairStyle % 5 === 2 ? <path d="M28 6 Q38 8 36 22 Q35 30 31 34 Q33 22 28 14 Z" fill={hair} /> : null}
      {look.hairStyle % 5 === 3 ? (
        <g fill={hair}><path d="M9 10 Q1 14 3 26 Q4 32 7 34 Q7 24 10 18 Z" /><path d="M31 10 Q39 14 37 26 Q36 32 33 34 Q33 24 30 18 Z" /></g>
      ) : null}
      {/* legs */}
      <rect x="14" y="52" width="4.5" height="14" rx="2" fill={adult ? "#2d2a3a" : skin} />
      <rect x="21.5" y="52" width="4.5" height="14" rx="2" fill={adult ? "#2d2a3a" : skin} />
      <rect x="13" y="63" width="6.5" height="4" rx="2" fill="#f4f4f5" />
      <rect x="20.5" y="63" width="6.5" height="4" rx="2" fill="#f4f4f5" />
      {/* body */}
      <path d="M11 36 Q12 31 20 31 Q28 31 29 36 L30 54 Q20 57 10 54 Z" fill={outfit} />
      <path d="M15 32 L20 37 L25 32" stroke={trim} strokeWidth="1.6" fill="none" />
      {/* arms */}
      <rect x="6.5" y="35" width="4" height="13" rx="2" fill={skin} className={dancing ? "ms-arm-l" : ""} />
      <rect x="29.5" y="35" width="4" height="13" rx="2" fill={skin} className={dancing ? "ms-arm-r" : ""} />
      {/* head */}
      <ellipse cx="20" cy="17" rx="11" ry="12" fill={skin} />
      <ellipse cx="15.5" cy="19" rx="2" ry="2.6" fill="#1f1a24" />
      <ellipse cx="24.5" cy="19" rx="2" ry="2.6" fill="#1f1a24" />
      <circle cx="14.8" cy="18" r="0.8" fill="#fff" />
      <circle cx="23.8" cy="18" r="0.8" fill="#fff" />
      <ellipse cx="13" cy="23" rx="2" ry="1" fill="#ff8fab" opacity="0.5" />
      <ellipse cx="27" cy="23" rx="2" ry="1" fill="#ff8fab" opacity="0.5" />
      <path d={tired ? "M18 25 L22 25" : "M18 24.5 Q20 26.5 22 24.5"} stroke="#c4566e" strokeWidth="1" fill="none" strokeLinecap="round" />
      {/* bangs */}
      <path d="M8.5 16 Q8 4 20 4 Q32 4 31.5 16 Q27 9 20 10 Q13 9 8.5 16 Z" fill={hair} />
      <path d="M13 7 Q19 5 25 7" stroke={hairLight} strokeWidth="1.2" fill="none" opacity="0.8" />
    </svg>
  );

  const inner = (
    <span className={`ms-sprite relative block h-full ${dancing ? "ms-dance" : "ms-idle"}`} style={style}>
      {bubble ? (
        <span className="absolute -top-[28%] left-1/2 -translate-x-1/2 rounded-full bg-white px-[0.3em] text-[1.5cqw] leading-tight shadow">{bubble}</span>
      ) : null}
      {body}
    </span>
  );

  const size = adult ? "h-[78%]" : "h-[70%]";
  return onClick ? (
    <button type="button" onClick={onClick} title={name} aria-label={name}
      className={`relative aspect-[4/7] ${size} shrink-0 rounded-lg ${selected ? "ring-2 ring-[#ff2e88] ring-offset-1 ring-offset-transparent" : ""}`}>
      {inner}
    </button>
  ) : (
    <span className={`relative aspect-[4/7] ${size} shrink-0`}>{inner}</span>
  );
}

/* ------------------------------------------------------------------ */
/* Furniture                                                           */
/* ------------------------------------------------------------------ */

function OfficeFurniture() {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="8" y="12" width="22" height="16" rx="1" fill="#9fc6e8" opacity="0.5" />
      <line x1="19" y1="12" x2="19" y2="28" stroke="#3b4f6b" strokeWidth="1" />
      <rect x="62" y="34" width="32" height="3" fill="#8a6a4f" />
      <rect x="64" y="37" width="2" height="12" fill="#6b4f3a" /><rect x="90" y="37" width="2" height="12" fill="#6b4f3a" />
      <rect x="72" y="25" width="12" height="9" rx="1" fill="#1e1e28" /><rect x="73" y="26" width="10" height="7" fill="#5eead4" opacity="0.6" />
      <rect x="40" y="16" width="14" height="18" fill="#6b4f3a" /><rect x="41" y="18" width="12" height="3" fill="#f59e0b" /><rect x="41" y="23" width="12" height="3" fill="#8b5cf6" /><rect x="41" y="28" width="12" height="3" fill="#ef4444" />
    </svg>
  );
}

function PracticeFurniture() {
  return (
    <svg viewBox="0 0 200 60" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="10" y="10" width="180" height="36" fill="#c7d2fe" opacity="0.18" />
      <g stroke="#e0e7ff" strokeWidth="0.4" opacity="0.4">
        <line x1="55" y1="10" x2="55" y2="46" /><line x1="100" y1="10" x2="100" y2="46" /><line x1="145" y1="10" x2="145" y2="46" />
      </g>
      <rect x="10" y="34" width="180" height="1.5" fill="#d6b88f" />
      <rect x="172" y="38" width="12" height="10" rx="1" fill="#1e1e28" /><circle cx="178" cy="43" r="3" fill="#3f3f46" />
    </svg>
  );
}

function RestFurniture() {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="10" y="34" width="44" height="12" rx="3" fill="#7c3aed" />
      <rect x="8" y="28" width="8" height="18" rx="3" fill="#6d28d9" /><rect x="48" y="28" width="8" height="18" rx="3" fill="#6d28d9" />
      <rect x="10" y="26" width="44" height="10" rx="3" fill="#8b5cf6" />
      <rect x="78" y="34" width="8" height="14" rx="1" fill="#a16207" />
      <path d="M82 34 Q74 22 82 14 Q90 22 82 34" fill="#16a34a" />
      <rect x="62" y="10" width="14" height="10" rx="1" fill="#fde68a" opacity="0.4" />
    </svg>
  );
}

function StudioFurniture() {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="10" y="14" width="34" height="32" rx="2" fill="#111" />
      <line x1="27" y1="22" x2="27" y2="40" stroke="#71717a" strokeWidth="1.5" /><circle cx="27" cy="22" r="3" fill="#a1a1aa" />
      <rect x="56" y="34" width="34" height="6" fill="#27272a" />
      <g fill="#52525b"><rect x="58" y="35" width="2" height="2" /><rect x="62" y="35" width="2" height="2" /><rect x="66" y="35" width="2" height="2" /><rect x="70" y="35" width="2" height="2" /></g>
    </svg>
  );
}

function EntranceFurniture() {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="12" y="14" width="22" height="34" rx="1" fill="#1f2937" />
      <rect x="14" y="16" width="18" height="30" fill="#93c5fd" opacity="0.35" />
      <circle cx="30" cy="32" r="1" fill="#fbbf24" />
      <rect x="46" y="30" width="44" height="14" rx="3" fill="#f4f4f5" />
      <rect x="48" y="24" width="24" height="9" rx="2" fill="#e4e4e7" /><rect x="50" y="25" width="9" height="6" fill="#60a5fa" opacity="0.6" /><rect x="61" y="25" width="9" height="6" fill="#60a5fa" opacity="0.6" />
      <circle cx="56" cy="45" r="4" fill="#18181b" /><circle cx="80" cy="45" r="4" fill="#18181b" />
      <rect x="74" y="33" width="14" height="3" fill="#8b5cf6" />
    </svg>
  );
}

function VocalFurniture() {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="6" y="10" width="40" height="26" rx="1" fill="#0f172a" opacity="0.6" />
      <g fill="#334155">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={8 + i * 8} y="12" width="6" height="22" rx="1" />)}</g>
      <rect x="60" y="30" width="30" height="4" fill="#1f2937" /><rect x="62" y="34" width="2" height="12" fill="#111827" /><rect x="86" y="34" width="2" height="12" fill="#111827" />
      <g fill="#e5e7eb">{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={61 + i * 4} y="30.5" width="3" height="2.4" />)}</g>
      <line x1="52" y1="22" x2="52" y2="48" stroke="#9ca3af" strokeWidth="1" /><rect x="49.5" y="17" width="5" height="7" rx="2.5" fill="#d1d5db" />
    </svg>
  );
}

function DormFurniture() {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="8" y="22" width="30" height="24" fill="#6d4c41" /><rect x="10" y="24" width="26" height="8" fill="#fbcfe8" /><rect x="10" y="36" width="26" height="8" fill="#c4b5fd" />
      <rect x="56" y="12" width="16" height="12" rx="1" fill="#fde68a" opacity="0.35" />
      <rect x="78" y="26" width="14" height="20" fill="#8d6e63" /><circle cx="89" cy="36" r="0.8" fill="#fde68a" />
    </svg>
  );
}

function CafeFurniture() {
  return (
    <svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect x="6" y="28" width="36" height="18" fill="#a16207" /><rect x="6" y="26" width="36" height="3" fill="#ca8a04" />
      <rect x="10" y="14" width="10" height="10" rx="1" fill="#e5e7eb" /><rect x="26" y="16" width="12" height="8" rx="1" fill="#f97316" opacity="0.7" />
      <ellipse cx="70" cy="36" rx="14" ry="3" fill="#78350f" /><rect x="69" y="36" width="2" height="10" fill="#451a03" />
    </svg>
  );
}
