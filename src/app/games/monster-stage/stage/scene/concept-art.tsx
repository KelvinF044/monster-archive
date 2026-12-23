import { useId, type ReactNode } from "react";

import type { Concept } from "../../debut";
import { sparklePath } from "../../icons";

/**
 * Fase 2: the picture language of the five concepts, drawn by code, 400 x 400. The same drawing is behind the seven on
 * the cover of the single, on the mood board of the debut room, on the scene buttons of the chooser and on the poster of
 * the building. `CONCEPT_LOOK`: the colours that everything about a concept shares (the stage has its own light in palette.ts).
 */
export type ConceptLook = {
  /** Background, from the top to the bottom. */
  a: string; b: string; c: string;
  /** Strong colour, light colour, ink. */
  hot: string; pale: string; ink: string;
  /** Text over `hot`. */
  on: string;
  /** Light of the room, and how the walls change (mix-blend-mode color). */
  lamp: string; wall: string;
};
export const CONCEPT_LOOK: Record<Concept, ConceptLook> = {
  elegant: { a: "#0f1a3c", b: "#3d5689", c: "#c3d6f2", hot: "#dfe9fb", pale: "#ffffff", ink: "#0a1026", on: "#14203f", lamp: "#e6efff", wall: "#4a68a8" },
  rebel: { a: "#0b0508", b: "#7d0a1c", c: "#ff2a3c", hot: "#ff2638", pale: "#ffe9e4", ink: "#0a0406", on: "#ffffff", lamp: "#ff5a48", wall: "#8a1022" },
  colorful: { a: "#ff4fa3", b: "#ffcf2e", c: "#1fb0ff", hot: "#ff2f92", pale: "#fffbe8", ink: "#1a1040", on: "#ffffff", lamp: "#ffe36b", wall: "#e0409a" },
  retro: { a: "#5b0f24", b: "#e2571e", c: "#ffbe4a", hot: "#ffb52e", pale: "#fff1d2", ink: "#2e0712", on: "#3a0c14", lamp: "#ffb04a", wall: "#b8501e" },
  dreamy: { a: "#5a56c0", b: "#a99bf0", c: "#ffd3ee", hot: "#f3c6ff", pale: "#ffffff", ink: "#2a2660", on: "#3a2a78", lamp: "#d8ccff", wall: "#8a7be0" },
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const noise = (i: number, k = 1) => { const v = Math.sin(i * 78.233 + k * 12.9898) * 43758.5453; return v - Math.floor(v); };
const heart = "M0 22C-20 8 -26 -3 -22 -12 -18 -22 -6 -22 0 -10 6 -22 18 -22 22 -12 26 -3 20 8 0 22Z";
const bolt = "M6 -30L-18 6H-2L-8 30 18 -8H2Z";
const cloud = "M-60 20C-78 20 -84 -4 -64 -10 -62 -34 -28 -40 -16 -22 -2 -40 34 -34 34 -10 58 -14 70 20 44 20Z";

const ART: Record<Concept, (p: ConceptLook, id: string) => ReactNode> = {
  // A hall of tall windows with the moon behind.
  elegant: (p, id) => (<>
    <circle cx="200" cy="150" r="118" fill={p.pale} opacity="0.16" /><circle cx="200" cy="150" r="92" fill={p.pale} opacity="0.9" /><circle cx="172" cy="126" r="16" fill={p.c} opacity="0.7" /><circle cx="236" cy="172" r="24" fill={p.c} opacity="0.55" />
    {[-10, 116, 242].map((x) => <g key={x}><path d={`M${x} 330V120C${x} 60 ${x + 34} 26 ${x + 84} 6C${x + 134} 26 ${x + 168} 60 ${x + 168} 120V330`} fill="none" stroke={p.ink} strokeWidth="13" /><path d={`M${x} 330V120C${x} 60 ${x + 34} 26 ${x + 84} 6C${x + 134} 26 ${x + 168} 60 ${x + 168} 120V330M${x + 84} 6V330M${x} 132H${x + 168}M${x} 226H${x + 168}`} fill="none" stroke={p.hot} strokeWidth="3.500" /></g>)}
    <path d="M0 316H400V400H0Z" fill={p.ink} /><g opacity="0.5">{range(18).map((i) => <path key={i} d={`M${(i % 9) * 50 - 20} ${320 + Math.floor(i / 9) * 34}l26 15 -26 15 -26 -15Z`} fill={i % 2 ? p.b : p.a} stroke={p.c} strokeWidth="1" />)}</g>
    <path d="M200 4L128 330H272Z" fill={`url(#${id}l)`} opacity="0.55" />
    <g stroke={p.pale} strokeWidth="2.500">{range(9).map((i) => <path key={i} d={`M${24 + i * 44} 0V${26 + (i % 3) * 20}`} />)}</g>{range(9).map((i) => <path key={i} d={`M${24 + i * 44} ${22 + (i % 3) * 20}l8 14 -8 16 -8 -16Z`} fill={p.pale} stroke={p.ink} strokeWidth="2" />)}
    <path d="M12 12H388V388H12Z" fill="none" stroke={p.hot} strokeWidth="3" /><path d="M20 20H380V380H20Z" fill="none" stroke={p.hot} strokeWidth="1.200" />
  </>),
  // Torn paper, tape and a wall of red light.
  rebel: (p) => (<>
    {/* Slashes, never rays around a centre: in red and white that is the Rising Sun flag. */}
    <g fill={p.c}>{range(9).map((i) => <path key={i} d={`M${-190 + i * 62} 420L${60 + i * 62} -20H${84 + i * 62 + (i % 3) * 9}L${-150 + i * 62} 420Z`} opacity={i % 2 ? 0.7 : 0.28} />)}</g>
    <path d="M-10 96L70 74 120 100 190 62 260 92 330 58 410 84V-10H-10Z" fill={p.ink} /><path d="M-10 300L60 322 128 292 214 330 288 296 350 322 410 300V410H-10Z" fill={p.ink} />
    <g stroke={p.pale} strokeWidth="4" fill="none" opacity="0.85"><path d="M24 40L74 62M30 58L66 40M318 356l54-14M322 372l54-14M326 388l54-14" /></g>
    {[[118, -13], [262, 9]].map(([y, r]) => <g key={y} transform={`rotate(${r} 200 ${y})`}><path d={`M-40 ${y - 15}H440V${y + 15}H-40Z`} fill={p.pale} stroke={p.ink} strokeWidth="6" /><g stroke={p.ink} strokeWidth="12">{range(16).map((i) => <path key={i} d={`M${-36 + i * 32} ${y + 15}L${-16 + i * 32} ${y - 15}`} />)}</g></g>)}
    {[[52, 214, 30], [356, 200, 24], [312, 34, 16]].map(([x, y, s]) => <path key={x} d={sparklePath(x, y, s, 0.24)} fill={p.pale} stroke={p.ink} strokeWidth="6" />)}
  </>),
  // Stickers on tiles.
  colorful: (p) => (<>
    {range(16).map((i) => { const x = (i % 4) * 100, y = Math.floor(i / 4) * 100, k = (i * 5 + Math.floor(i / 4) * 3) % 5, bg = [p.a, p.b, p.c, "#7b4dff", "#22c99a"][k], fg = [p.b, p.a, p.pale, p.b, p.pale][k]; return (
      <g key={i}><path d={`M${x} ${y}h100v100h-100Z`} fill={bg} />
        {i % 4 === 0 ? <g fill={fg}>{range(9).map((d) => <circle key={d} cx={x + 20 + (d % 3) * 30} cy={y + 20 + Math.floor(d / 3) * 30} r="8" />)}</g> : i % 4 === 1 ? <path d={heart} transform={`translate(${x + 50} ${y + 52}) scale(1.500)`} fill={fg} stroke={p.ink} strokeWidth="4" />
          : i % 4 === 2 ? <g stroke={fg} strokeWidth="11">{range(5).map((d) => <path key={d} d={`M${x + 10 + d * 20} ${y}V${y + 100}`} />)}</g> : <path d={i % 3 ? sparklePath(x + 50, y + 50, 40, 0.42) : bolt} transform={i % 3 ? undefined : `translate(${x + 50} ${y + 50}) scale(1.300)`} fill={fg} stroke={p.ink} strokeWidth="5" strokeLinejoin="round" />}
      </g>); })}
    <path d="M0 100H400M0 200H400M0 300H400M100 0V400M200 0V400M300 0V400" stroke={p.ink} strokeWidth="6" />
  </>),
  // A striped sun, a mirror ball and a floor that lights up.
  retro: (p) => (<>
    {[[190, p.c], [156, p.b], [122, p.pale], [88, "#c22f2f"], [54, p.c]].map(([r, c]) => <circle key={String(r)} cx="200" cy="236" r={Number(r)} fill={String(c)} stroke={p.ink} strokeWidth="5" />)}
    <g fill={p.a}>{range(4).map((i) => <path key={i} d={`M0 ${214 + i * 22}H400V${219 + i * 22 + i * 3}H0Z`} />)}</g>
    <path d="M0 300H400V400H0Z" fill={p.ink} />{range(24).map((i) => { const row = Math.floor(i / 8), w = 62 + row * 26, x = 200 + ((i % 8) - 4) * w, y = 302 + row * 31; return <path key={i} d={`M${x} ${y}h${w - 5}l${((i % 8) - 3.500) * 5} 27h${-w + 1}Z`} fill={[p.c, p.b, "#c22f2f", p.pale][(i + row) % 4]} opacity="0.8" />; })}
    <path d="M200 0V24" stroke={p.ink} strokeWidth="5" /><circle cx="200" cy="58" r="37" fill={p.pale} stroke={p.ink} strokeWidth="6" /><g stroke={p.ink} strokeWidth="2.500" fill="none"><path d="M164 50Q200 62 236 50M164 68Q200 82 236 68M170 38Q200 46 230 38" /><ellipse cx="200" cy="58" rx="14" ry="36" /><ellipse cx="200" cy="58" rx="28" ry="36" /></g><path d="M178 34h12v12h-12ZM208 56h13v13h-13Z" fill={p.c} />
    {[[60, 60, 22], [340, 74, 26], [112, 112, 11], [300, 26, 12]].map(([x, y, s]) => <path key={x} d={sparklePath(x, y, s, 0.2)} fill={p.pale} />)}
  </>),
  // The moon with clouds, and stars on strings.
  dreamy: (p) => (<>
    {range(34).map((i) => (i % 4 ? <circle key={i} cx={noise(i) * 400} cy={noise(i, 2) * 300} r={1 + noise(i, 3) * 2} fill={p.pale} /> : <path key={i} d={sparklePath(noise(i) * 400, noise(i, 2) * 280, 5 + noise(i, 3) * 8)} fill={p.pale} />))}
    <circle cx="204" cy="140" r="134" fill={p.pale} opacity="0.2" /><path d="M250 26A122 122 0 1 0 322 194 100 100 0 1 1 250 26Z" fill="#fff3c9" stroke={p.ink} strokeWidth="5" strokeLinejoin="round" />
    {[[40, 70, 0], [112, 34, 1], [326, 92, 0], [368, 40, 1]].map(([x, y, k]) => <g key={x}><path d={`M${x} 0V${y}`} stroke={p.pale} strokeWidth="2" /><path d={sparklePath(x, y + 14, k ? 14 : 19, 0.42)} fill={k ? p.c : "#fff3c9"} stroke={p.ink} strokeWidth="3.500" strokeLinejoin="round" /></g>)}
    {[[56, 292, 1.500, p.c], [352, 284, 1.600, p.pale], [204, 330, 2.400, p.pale], [10, 372, 1.900, p.pale], [384, 376, 2, p.c]].map(([x, y, s, c]) => <path key={String(x)} d={cloud} transform={`translate(${x} ${y}) scale(${s})`} fill={String(c)} stroke={p.ink} strokeWidth="2.500" strokeLinejoin="round" />)}
  </>),
};

export default function ConceptArt({ concept, className = "absolute inset-0 h-full w-full" }: { concept: Concept; className?: string }) {
  const id = useId().replace(/:/g, ""), p = CONCEPT_LOOK[concept];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <defs><linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={p.a} /><stop offset="0.6" stopColor={p.b} /><stop offset="1" stopColor={p.c} /></linearGradient><linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={p.pale} /><stop offset="1" stopColor={p.pale} stopOpacity="0" /></linearGradient></defs>
      <rect width="400" height="400" fill={`url(#${id}b)`} />{ART[concept](p, id)}
    </svg>
  );
}
