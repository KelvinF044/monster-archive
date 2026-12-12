import { useId } from "react";

import type { TrophyDesign } from "@/lib/trophies/designs";

/**
 * One trophy drawn by the site (SVG, 100 x 140). Shapes are simple and
 * game-like on purpose: they recall each award without copying it.
 */
export default function TrophyArt({ design, className }: { design: TrophyDesign; className?: string }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const metal = `m${raw}`;
  const shine = `s${raw}`;
  const base = `b${raw}`;
  const [light, mid, dark] = design.metal;

  return (
    <svg viewBox="0 0 100 137" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={metal} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={dark} />
          <stop offset="0.35" stopColor={light} />
          <stop offset="0.6" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={shine} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={base} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2a2633" />
          <stop offset="1" stopColor="#0d0b12" />
        </linearGradient>
      </defs>

      {/* pedestal */}
      <rect x="24" y="116" width="52" height="20" rx="3" fill={`url(#${base})`} />
      <rect x="24" y="116" width="52" height="3" fill={`url(#${metal})`} opacity="0.9" />
      <rect x="30" y="108" width="40" height="9" rx="2" fill={`url(#${base})`} stroke={mid} strokeOpacity="0.5" strokeWidth="0.8" />

      <Shape design={design} metal={`url(#${metal})`} shine={`url(#${shine})`} />
    </svg>
  );
}

function Mark({ text, x, y, size, color }: { text: string; x: number; y: number; size: number; color: string }) {
  if (!text) return null;
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily="var(--font-display, Anton), Impact, sans-serif" fontSize={text.length > 2 ? size * 0.7 : size} fill={color} letterSpacing="0.5">
      {text}
    </text>
  );
}

function Shape({ design, metal, shine }: { design: TrophyDesign; metal: string; shine: string }) {
  const { accent, mark, shape } = design;
  const dark = design.metal[2];
  switch (shape) {
    case "cup":
      return (
        <g>
          {/* handles */}
          <path d="M26 34c-14 0-16 24 4 28" fill="none" stroke={metal} strokeWidth="5" strokeLinecap="round" />
          <path d="M74 34c14 0 16 24-4 28" fill="none" stroke={metal} strokeWidth="5" strokeLinecap="round" />
          {/* bowl */}
          <path d="M24 24h52v14c0 20-11 34-26 34S24 58 24 38z" fill={metal} />
          <path d="M28 27h14v12c0 14 4 24 10 28-12-2-24-14-24-28z" fill={shine} opacity="0.55" />
          <ellipse cx="50" cy="24" rx="26" ry="4" fill={dark} opacity="0.55" />
          {/* stem */}
          <path d="M45 72h10l3 22h-16z" fill={metal} />
          <rect x="36" y="94" width="28" height="8" rx="2" fill={metal} />
          <rect x="40" y="102" width="20" height="6" rx="1" fill={metal} />
          <circle cx="50" cy="46" r="11" fill={accent} stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.2" />
          <Mark text={mark} x={50} y={46.5} size={12} color="#ffffff" />
        </g>
      );
    case "figure":
      return (
        <g>
          {/* tall flame-like sculpture */}
          <path d="M50 6C67 24 71 44 59 62c-6 10 1 22-1 38H42c-2-16 5-28-1-38C29 44 33 24 50 6z" fill={metal} />
          <path d="M50 14c9 12 11 26 4 38" fill="none" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 66c3 8 0 18 1 30" fill="none" stroke={dark} strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="34" y="100" width="32" height="8" rx="2" fill={accent} stroke={design.metal[1]} strokeWidth="1" />
          <Mark text={mark} x={50} y={104.5} size={8} color={design.metal[0]} />
        </g>
      );
    case "disc":
      return (
        <g>
          <path d="M40 98l6-14h8l6 14z" fill={metal} />
          <rect x="34" y="98" width="32" height="10" rx="2" fill={metal} />
          <circle cx="50" cy="50" r="36" fill={metal} />
          <circle cx="50" cy="50" r="30" fill="none" stroke={design.metal[2]} strokeOpacity="0.45" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="24" fill="none" stroke={design.metal[2]} strokeOpacity="0.35" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="18" fill="none" stroke={design.metal[2]} strokeOpacity="0.3" strokeWidth="0.8" />
          <path d="M24 32a32 32 0 0 1 26-14" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="50" r="11" fill={accent} />
          <circle cx="50" cy="50" r="2.5" fill="#0d0b12" />
        </g>
      );
    case "crystal":
      return (
        <g>
          <path d="M50 6l20 22-6 80H36l-6-80z" fill={metal} opacity="0.92" />
          <path d="M50 6l20 22H30z" fill="#ffffff" opacity="0.45" />
          <path d="M50 6v102" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1" />
          <path d="M30 28l20 80M70 28l-20 80" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="0.8" />
          <path d="M36 32h6l-2 60h-3z" fill={shine} opacity="0.7" />
          <circle cx="50" cy="58" r="10" fill={accent} opacity="0.85" />
          <Mark text={mark} x={50} y={58.5} size={10} color="#ffffff" />
        </g>
      );
    case "star":
      return (
        <g>
          <rect x="45" y="70" width="10" height="30" fill={metal} />
          <rect x="36" y="98" width="28" height="10" rx="2" fill={metal} />
          <path d="M50 8l11 22 24 3-17 17 4 24-22-11-22 11 4-24-17-17 24-3z" fill={metal} stroke={design.metal[2]} strokeWidth="1" />
          <path d="M50 14l8 17-8 9z" fill="#ffffff" opacity="0.5" />
          <circle cx="50" cy="44" r="10" fill={accent} />
          <Mark text={mark} x={50} y={44.5} size={10} color="#ffffff" />
        </g>
      );
    case "pillar":
      return (
        <g>
          <path d="M36 20h28l-4 88H40z" fill={metal} />
          <path d="M39 22h7l-2 84h-4z" fill={shine} opacity="0.6" />
          <path d="M32 14h36l-4 8H36z" fill={metal} />
          <circle cx="50" cy="10" r="7" fill={accent} stroke={design.metal[0]} strokeWidth="1.5" />
          <rect x="41" y="52" width="18" height="18" rx="3" fill={accent} opacity="0.9" />
          <Mark text={mark} x={50} y={61.5} size={10} color="#ffffff" />
        </g>
      );
    case "record":
      return (
        <g>
          {/* framed certification plaque */}
          <rect x="16" y="8" width="68" height="98" rx="3" fill="#15121c" stroke={metal} strokeWidth="4" />
          <rect x="22" y="14" width="56" height="86" rx="1" fill="#1e1a28" />
          <circle cx="50" cy="48" r="24" fill={metal} />
          <circle cx="50" cy="48" r="18" fill="none" stroke={design.metal[2]} strokeOpacity="0.5" strokeWidth="0.7" />
          <circle cx="50" cy="48" r="12" fill="none" stroke={design.metal[2]} strokeOpacity="0.4" strokeWidth="0.7" />
          <path d="M32 36a20 20 0 0 1 14-10" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="2" strokeLinecap="round" />
          <circle cx="50" cy="48" r="6" fill="#1e1a28" />
          <rect x="28" y="80" width="44" height="12" rx="2" fill={metal} />
          <Mark text={mark} x={50} y={86.5} size={9} color="#1e1a28" />
        </g>
      );
  }
}
