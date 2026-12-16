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
    case "cube": {
      // Gold cube with maze-like engraved letters, held by crossed rods on a stepped square base.
      const [light, mid, deep] = design.metal;
      const slope = 12 / 26;
      const rods = [[30, 97, 58, 63], [70, 97, 42, 63], [36, 99, 66, 60], [64, 99, 34, 60], [50, 99, 50, 64]];
      const glyphs = (x: number, y: number) =>
        mark === "MA"
          ? `M${x} ${y + 11}V${y}h4.5v6h1V${y}H${x + 10}v11M${x + 2.5} ${y + 11}v-3M${x + 7.5} ${y + 11}v-3` +
            `M${x + 12} ${y + 11}V${y}H${x + 22}v11M${x + 12} ${y + 5.5}h10M${x + 17} ${y}v3M${x + 14.5} ${y + 11}v-3M${x + 19.5} ${y + 11}v-3`
          : "";
      const face = (x0: number, y0: number, s: number, color: string) => (
        <g transform={`matrix(1 ${s} 0 1 ${x0} ${y0})`}>
          <rect x="1.5" y="1.5" width="23" height="31" fill="none" stroke={color} strokeOpacity="0.5" strokeWidth="0.7" />
          <path d={`${glyphs(2, 4)}${glyphs(2, 19)}`} fill="none" stroke={color} strokeWidth="1.3" strokeLinejoin="miter" strokeOpacity="0.85" />
        </g>
      );
      return (
        <g>
          <rect x="22" y="104" width="56" height="5" rx="1" fill={deep} />
          <rect x="26" y="99" width="48" height="6" rx="1" fill={metal} />
          {rods.map(([x1, y1, x2, y2], index) => (
            <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke={metal} strokeWidth="2.2" strokeLinecap="round" />
          ))}
          <path d="M50 6l26 12-26 12-26-12z" fill={light} />
          <path d="M24 18l26 12v34l-26-12z" fill={mid} />
          <path d="M50 30l26-12v34l-26 12z" fill={deep} />
          <path d="M50 10.5l16 7.5-16 7.5-16-7.5z" fill="none" stroke={deep} strokeOpacity="0.35" strokeWidth="0.8" />
          {face(24, 18, slope, deep)}
          {face(50, 30, -slope, light)}
          <path d="M24 18l26 12 26-12" fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="0.8" />
          <path d="M50 30v34" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.8" />
        </g>
      );
    }
    case "play":
      return (
        <g>
          {/* framed plaque with a big play button */}
          <rect x="14" y="10" width="72" height="96" rx="4" fill="#15121c" stroke={metal} strokeWidth="4" />
          <rect x="20" y="16" width="60" height="84" rx="2" fill="#1e1a28" />
          <rect x="28" y="34" width="44" height="31" rx="9" fill={metal} />
          <path d="M45 41.5v16l13-8z" fill="#1e1a28" />
          <path d="M31 38a8 8 0 0 1 7-3" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <rect x="30" y="80" width="40" height="3" rx="1.5" fill={metal} opacity="0.8" />
          <rect x="36" y="87" width="28" height="2" rx="1" fill={metal} opacity="0.5" />
        </g>
      );
    case "gem":
      return (
        <g>
          {/* faceted diamond holding a play button */}
          <path d="M44 92h12l4 16H40z" fill={metal} />
          <path d="M30 22h40l14 18-34 54-34-54z" fill={metal} opacity="0.95" />
          <path d="M30 22l8 18h24l8-18M16 40h68M38 40l12 54 12-54" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.9" />
          <path d="M30 22l8 18-22 0z" fill="#ffffff" opacity="0.35" />
          <path d="M45 50v16l13-8z" fill="#ffffff" />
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
