import { useId, type ReactNode } from "react";

import { sparklePath } from "../icons";
import type { SongStyle } from "./contract";
import { PALETTES } from "./scene/palette";

/**
 * Single covers drawn by code, one for each song title (same order as `songs` in stage-copy.ts), in the
 * colours of the song's style. No text inside, so they work in every language. 120 × 120 grid.
 */
export default function SongCover({ style, seed, className = "" }: { style: SongStyle; seed: number; className?: string }) {
  const id = useId();
  const { led, beams } = PALETTES[style];
  const n = Math.abs(Math.trunc(seed)) % 4;
  return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`block ${className}`}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2={style === "ballad" ? 0 : 1} y2="1">
          <stop offset="0" stopColor={led[style === "hiphop" ? 1 : 0]} /><stop offset="0.55" stopColor={led[1]} /><stop offset="1" stopColor={led[2]} />
        </linearGradient>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor={led[4]} stopOpacity="0.75" /><stop offset="1" stopColor={led[3]} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="120" height="120" fill={`url(#${id}s)`} />
      {ART[style][n]({ ink: led[0], mid: led[2], hot: led[3], pale: led[4], beams, glow: `url(#${id}g)` })}
    </svg>
  );
}

type Paint = { ink: string; mid: string; hot: string; pale: string; beams: [string, string, string]; glow: string };

const dots = (list: [number, number, number][], fill: string, opacity = 0.9) => <g fill={fill} opacity={opacity}>{list.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const ART: Record<SongStyle, ((p: Paint) => ReactNode)[]> = {
  ballad: [
    // Small Room, Big Moon: a moon that does not fit in the window.
    (p) => (
      <>
        <circle cx="66" cy="50" r="54" fill={p.glow} />
        <circle cx="66" cy="50" r="33" fill={p.pale} />
        {dots([[56, 42, 5], [76, 58, 7], [70, 34, 3], [54, 62, 3.5]], p.hot, 0.35)}
        <path d="M0 0H120V120H0ZM26 14V92H94V14Z" fill={p.ink} fillRule="evenodd" />
        <path d="M60 14V92M26 53H94" stroke={p.ink} strokeWidth="3.5" />
        <path d="M18 92H102V98H18Z" fill={p.hot} />
        <path d="M34 92C34 84 40 82 40 74M40 74C35 74 33 70 34 66C39 66 41 69 40 74ZM40 80C45 80 48 77 47 73C42 73 40 76 40 80Z" stroke={p.hot} fill={p.hot} strokeWidth="1.5" />
      </>
    ),
    // Voicemail for Winter: snow outside, a message still blinking.
    (p) => (
      <>
        {dots([[14, 20, 2], [34, 36, 3], [100, 18, 2.5], [86, 40, 2], [18, 62, 2.5], [104, 66, 3], [58, 16, 2], [110, 92, 2], [10, 98, 3], [28, 108, 2]], p.pale, 0.85)}
        <rect x="39" y="26" width="42" height="74" rx="8" fill={p.ink} stroke={p.hot} strokeWidth="2.5" />
        <circle cx="60" cy="52" r="26" fill={p.glow} />
        <g stroke={p.pale} strokeWidth="3" strokeLinecap="round">{[8, 16, 26, 14, 22, 10].map((h, i) => <path key={i} d={`M${47.5 + i * 5} ${54 - h / 2}V${54 + h / 2}`} />)}</g>
        <circle cx="60" cy="84" r="5" fill={p.beams[1]} />
      </>
    ),
    // Slow Train to Mapo: lights passing by the last carriage.
    (p) => (
      <>
        <circle cx="92" cy="26" r="11" fill={p.pale} />
        <g stroke={p.hot} strokeLinecap="round" strokeWidth="2.5" opacity="0.8"><path d="M4 40H44M70 48H112M16 52H34" /></g>
        <path d="M0 62H96C108 62 114 74 116 90H0Z" fill={p.ink} />
        <g fill={p.pale}>{range(4).map((i) => <rect key={i} x={8 + i * 23} y="69" width="16" height="12" rx="2.5" opacity={i === 2 ? 1 : 0.65} />)}</g>
        <circle cx="66" cy="77" r="4" fill={p.ink} /><path d="M58 81C59 77 73 77 74 81Z" fill={p.ink} />
        <path d="M0 96H120" stroke={p.hot} strokeWidth="2.5" /><path d="M0 104H120" stroke={p.hot} strokeWidth="1.5" strokeDasharray="8 7" opacity="0.7" />
      </>
    ),
    // Barley Tea at 3 A.M.: a warm cup in a quiet house.
    (p) => (
      <>
        <circle cx="60" cy="62" r="52" fill={p.glow} opacity="0.7" />
        {dots([[18, 18, 1.6], [40, 12, 1.2], [96, 20, 1.8], [80, 10, 1.2], [108, 44, 1.4], [12, 46, 1.2]], p.pale)}
        <g stroke={p.pale} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85"><path d="M46 54C40 46 52 42 46 32M60 52C54 42 66 38 60 26M74 54C68 46 80 42 74 32" /></g>
        <path d="M30 62H90C90 86 78 98 60 98S30 86 30 62Z" fill={p.ink} /><ellipse cx="60" cy="62" rx="30" ry="6.5" fill={p.hot} />
        <path d="M89 68C103 66 102 86 84 85" stroke={p.ink} strokeWidth="5" fill="none" /><path d="M24 102H96" stroke={p.hot} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  ],
  dance: [
    // Neon Homework: a notebook grid that became a dance floor.
    (p) => (
      <>
        <g stroke={p.beams[2]} strokeWidth="1.3" opacity="0.8">{range(9).map((i) => <path key={i} d={`M60 58L${-60 + i * 30} 122`} />)}{[62, 68, 77, 90, 108].map((y) => <path key={y} d={`M0 ${y}H120`} />)}</g>
        <circle cx="60" cy="46" r="44" fill={p.glow} />
        <g transform="rotate(-12 60 48)"><rect x="38" y="20" width="44" height="56" rx="4" fill={p.ink} stroke={p.beams[0]} strokeWidth="3" />
          <path d="M47 34H73M47 44H73M47 54H62" stroke={p.pale} strokeWidth="3" strokeLinecap="round" /><path d={sparklePath(72, 64, 10)} fill={p.pale} /></g>
      </>
    ),
    // Sugar Voltage: a lightning bolt with a sweet tooth.
    (p) => (
      <>
        <g fill={p.hot} opacity="0.4">{range(6).map((i) => <path key={i} d={`M${-50 + i * 26} 120L${2 + i * 26} 0H${13 + i * 26}L${-39 + i * 26} 120Z`} />)}</g>
        <circle cx="60" cy="60" r="36" fill={p.beams[1]} /><circle cx="60" cy="60" r="36" fill="none" stroke={p.pale} strokeWidth="6" strokeDasharray="14 14.3" />
        <path d="M68 16L38 66H56L50 104L84 50H65Z" fill={p.pale} stroke={p.ink} strokeWidth="3.5" strokeLinejoin="round" />
      </>
    ),
    // Jelly Thunder: a wobbling cloud.
    (p) => (
      <>
        <g fill="none" stroke={p.beams[2]} strokeWidth="2" opacity="0.6">{[24, 36, 48, 60, 72].map((r) => <circle key={r} cx="60" cy="58" r={r} />)}</g>
        <path d="M30 70C16 70 16 50 31 49C31 32 52 26 60 38C72 26 94 36 90 52C106 54 102 72 88 70C84 80 72 80 68 71C62 80 50 80 47 71C42 78 33 77 30 70Z" fill={p.hot} stroke={p.pale} strokeWidth="3" />
        <path d="M46 47C49 43 54 42 57 44" stroke={p.pale} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M56 78L46 96H57L52 112L74 90H62L68 78Z" fill={p.pale} />
      </>
    ),
    // Elevator Confetti: straight to the top floor.
    (p) => (
      <>
        <rect x="32" y="16" width="56" height="92" rx="5" fill={p.ink} stroke={p.beams[2]} strokeWidth="3" />
        <path d="M60 16V108" stroke={p.beams[2]} strokeWidth="2" />
        <g fill={p.pale}><path d="M60 28L76 50H66V62H54V50H44Z" /></g>
        <g fill={p.hot} opacity="0.85"><path d="M60 66L76 88H66V98H54V88H44Z" /></g>
        {range(16).map((i) => <rect key={i} x={(i * 37) % 118} y={(i * 53) % 112} width="6" height="3.4" rx="1" fill={[p.beams[0], p.pale, p.beams[2], p.hot][i % 4]} transform={`rotate(${i * 47} ${(i * 37) % 118} ${(i * 53) % 112})`} />)}
      </>
    ),
  ],
  hiphop: [
    // Basement Crown: cardboard, tape and attitude.
    (p) => (
      <>
        <path d="M-10 92L130 40V72L-10 124Z" fill={p.mid} /><circle cx="60" cy="54" r="50" fill={p.glow} opacity="0.55" />
        <path d="M24 82L18 36L42 56L60 24L78 56L102 36L96 82Z" fill={p.hot} stroke={p.ink} strokeWidth="4" strokeLinejoin="round" />
        <path d="M24 82H96V94H24Z" fill={p.pale} stroke={p.ink} strokeWidth="4" strokeLinejoin="round" />
        {dots([[18, 32, 5], [60, 20, 5.5], [102, 32, 5]], p.pale, 1)}
        <path d="M50 62L58 70M58 62L50 70" stroke={p.ink} strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
    // Loud Sneakers: the rehearsal floor is the drum.
    (p) => (
      <>
        <g fill="none" stroke={p.hot} strokeWidth="4" opacity="0.75">{[18, 32, 46, 60].map((r) => <path key={r} d={`M${60 - r} 96A${r} ${r * 0.8} 0 0 1 ${60 + r} 96`} />)}</g>
        <path d="M20 80V52C28 58 36 56 40 48L68 68C78 74 98 72 102 86V92H20Z" fill={p.pale} stroke={p.ink} strokeWidth="4" strokeLinejoin="round" />
        <path d="M18 88H104V98H18Z" fill={p.mid} stroke={p.ink} strokeWidth="4" strokeLinejoin="round" />
        <path d="M46 60L54 52M54 66L62 58M62 72L70 64" stroke={p.ink} strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
    // Mic Before Breakfast: the sun comes up after the first rhyme.
    (p) => (
      <>
        <g fill="none" stroke={p.hot} strokeWidth="5" opacity="0.5">{range(4).map((i) => <path key={i} d={`M${12 - i * 11} 84A${48 + i * 11} ${48 + i * 11} 0 0 1 ${108 + i * 11} 84`} />)}</g>
        <path d="M22 84A38 38 0 0 1 98 84Z" fill={p.hot} />
        <g transform="rotate(24 60 62)"><rect x="54" y="52" width="12" height="50" rx="5" fill={p.ink} /><circle cx="60" cy="38" r="17" fill={p.pale} stroke={p.ink} strokeWidth="4" />
          <path d="M47 32H73M47 44H73M54 23V53M66 23V53" stroke={p.ink} strokeWidth="1.6" /></g>
        <path d="M0 84H120V120H0Z" fill={p.ink} /><path d="M12 94H60M72 94H108M26 104H92" stroke={p.mid} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    // Stairs Only: out of order, going up anyway.
    (p) => (
      <>
        <circle cx="88" cy="28" r="34" fill={p.glow} /><circle cx="88" cy="28" r="13" fill={p.pale} />
        {range(6).map((i) => <path key={i} d={`M${i * 18} ${104 - i * 14}H120V120H${i * 18}Z`} fill={i % 2 ? p.mid : p.ink} stroke={p.hot} strokeWidth="2" />)}
        <path d="M12 78L48 48M48 48L34 50M48 48L46 62" stroke={p.pale} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  ],
};
