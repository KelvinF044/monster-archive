import { useId } from "react";

import type { Rank } from "../engine";
import { sparklePath } from "../icons";

/** Colour of the glow that hints the rank before the card turns (D/C plain, B/A violet, S gold, SS rainbow). */
export type CardHint = "plain" | "violet" | "gold" | "rainbow";

export function hintOf(rank: Rank): CardHint {
  if (rank === "SS") return "rainbow";
  if (rank === "S") return "gold";
  if (rank === "A" || rank === "B") return "violet";
  return "plain";
}

const HINT_GLOW: Record<CardHint, string> = {
  plain: "shadow-[0_0_18px_4px_rgba(203,213,225,0.45),inset_0_0_22px_rgba(203,213,225,0.35)] ring-2 ring-slate-200/70",
  violet: "shadow-[0_0_26px_8px_rgba(167,139,250,0.7),inset_0_0_30px_rgba(167,139,250,0.55)] ring-2 ring-violet-300",
  gold: "shadow-[0_0_34px_12px_rgba(251,191,36,0.75),inset_0_0_36px_rgba(251,191,36,0.6)] ring-2 ring-amber-300",
  rainbow: "shadow-[0_0_34px_10px_rgba(255,46,136,0.6),0_0_60px_18px_rgba(125,211,252,0.35),inset_0_0_36px_rgba(255,255,255,0.45)]",
};

/**
 * Back of an audition card, drawn here (no picture, no text): a lattice of small diamonds in the
 * game's violet and pink, a double frame, corner sparkles and the agency medallion in the middle
 * (a star crowned by three stage lights). A holographic band sweeps across it (CSS, transform
 * only). The rank hint layer ([data-hint]) starts hidden; the reveal timeline raises it.
 */
export default function CardBack({ rank, className = "" }: { rank: Rank; className?: string }) {
  const id = useId().replace(/:/g, "");
  const hint = hintOf(rank);
  return (
    <span data-cover="" data-hint-kind={hint} aria-hidden="true" className={`ms-cardback absolute inset-0 z-10 overflow-visible rounded-2xl ${className}`}>
      {/* Rank hint: hidden until the card "breathes" before turning. */}
      <span data-hint="" className={`pointer-events-none absolute -inset-[3px] rounded-[1.1rem] opacity-0 ${HINT_GLOW[hint]}`}>
        {hint === "rainbow" ? <span className="ms-rainbow-rim absolute inset-0 rounded-[1.1rem]" /> : null}
      </span>
      <span className="absolute inset-0 overflow-hidden rounded-2xl border border-violet-300/45 bg-[radial-gradient(120%_80%_at_50%_45%,#3a1c6e_0%,#1d1040_55%,#2b0f33_100%)]">
        {/* Lattice of small diamonds (pixel pattern, so it never stretches with the card size). */}
        <svg className="absolute inset-0 h-full w-full">
          <defs>
            <pattern id={`lat-${id}`} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect x="5.5" y="5.5" width="7" height="7" fill="none" stroke="#a78bfa" strokeOpacity="0.22" strokeWidth="0.9" />
              <circle cx="0" cy="0" r="1" fill="#ff7ab8" fillOpacity="0.4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#lat-${id})`} />
        </svg>
        {/* Double frame with sparkles in the corners. */}
        <span className="absolute inset-2 rounded-xl border-[1.5px] border-[#ffb3d6]/60 shadow-[0_0_10px_rgba(255,122,184,0.25)]" />
        <span className="absolute inset-3.5 rounded-lg border border-dashed border-violet-300/30" />
        {(["left-1 top-1", "right-1 top-1", "left-1 bottom-1", "right-1 bottom-1"] as const).map((pos) => (
          <svg key={pos} viewBox="0 0 20 20" className={`absolute ${pos} h-5 w-5`}>
            <path d={sparklePath(10, 10, 7, 0.22)} fill="#ffd1e6" fillOpacity="0.9" />
          </svg>
        ))}
        {/* Medallion: a star crowned by three stage lights. */}
        <svg viewBox="-64 -64 128 128" className="absolute left-1/2 top-1/2 w-[min(62%,10rem)] -translate-x-1/2 -translate-y-1/2">
          <defs>
            <radialGradient id={`halo-${id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff7ab8" stopOpacity="0.5" />
              <stop offset="60%" stopColor="#7c3aed" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`star-${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffd1e6" />
              <stop offset="45%" stopColor="#ff7ab8" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
            <linearGradient id={`rim-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#ff7ab8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <circle r="62" fill={`url(#halo-${id})`} />
          <circle r="40" fill="#160b30" fillOpacity="0.75" stroke={`url(#rim-${id})`} strokeWidth="1.6" />
          <circle r="34" fill="none" stroke="#ff7ab8" strokeOpacity="0.45" strokeWidth="0.6" />
          {Array.from({ length: 16 }, (_, k) => (
            <line key={k} x1="0" y1="-44" x2="0" y2="-48" stroke="#c4b5fd" strokeOpacity="0.7" strokeWidth="1" transform={`rotate(${k * 22.5})`} />
          ))}
          {[-16, 0, 16].map((x, k) => (
            <path key={x} d={`M${x - 4} -18 L${x} ${k === 1 ? -31 : -26} L${x + 4} -18 Z`} fill="#fde68a" fillOpacity={k === 1 ? 0.95 : 0.75} />
          ))}
          <path d={sparklePath(0, 4, 21, 0.28)} fill={`url(#star-${id})`} stroke="#ffe4f1" strokeOpacity="0.8" strokeWidth="0.8" />
          <circle cx="0" cy="4" r="3.2" fill="#fff" fillOpacity="0.9" />
          <path d="M-26 22 Q0 34 26 22" fill="none" stroke="#ff7ab8" strokeOpacity="0.75" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        {/* Holographic band (transform only, cheap on phones). */}
        <span className="ms-holo pointer-events-none absolute inset-y-[-20%] left-0 w-1/2" />
      </span>
    </span>
  );
}
