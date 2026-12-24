import { useId, type CSSProperties, type ReactNode } from "react";

import type { SongTheme } from "../content/road-copy";
import type { Concept } from "../debut";
import { FACE_BOX } from "../face-box";
import { sparklePath } from "../icons";
import type { SongStyle } from "./contract";
import ConceptArt, { CONCEPT_LOOK } from "./scene/concept-art";

/**
 * The cover of the group's own song: 12 pictures drawn by code (3 genres x 4 themes) with our own trainees in front.
 * Everything is measured on the cover itself, so it is the same drawing at 48 px and on a whole wall. The colours and
 * places are shared with the image to share (road/single-card.ts paints `coverArt` as a picture).
 */
export type CoverLook = { a: string; b: string; c: string; hot: string; pale: string; ink: string };
export const COVER_LOOK: Record<SongStyle, Record<SongTheme, CoverLook>> = {
  ballad: {
    night: { a: "#131843", b: "#3b3a86", c: "#8c6bb8", hot: "#ffd27a", pale: "#fff2cf", ink: "#0c0e2c" },
    home: { a: "#2c2f6b", b: "#b8638f", c: "#ffb27a", hot: "#ffe0a0", pale: "#fff4e0", ink: "#231a4a" },
    dare: { a: "#0f2a4a", b: "#2f6f8f", c: "#a9d8d8", hot: "#ffc46b", pale: "#eefaf2", ink: "#0b1b34" },
    us: { a: "#4a2f6e", b: "#d9809f", c: "#ffd3b0", hot: "#fff0b8", pale: "#fff7ec", ink: "#38204f" },
  },
  dance: {
    night: { a: "#1a0b52", b: "#6a1fd0", c: "#27d3ff", hot: "#ff4fa0", pale: "#e2fbff", ink: "#12063a" },
    home: { a: "#ff6f91", b: "#ff9e6b", c: "#ffe27a", hot: "#1fb5c9", pale: "#fff8dc", ink: "#5a1546" },
    dare: { a: "#3a0fb0", b: "#c81fa8", c: "#ff7a59", hot: "#c6ff4a", pale: "#fff0fa", ink: "#220660" },
    us: { a: "#ff5fa8", b: "#ff9ccb", c: "#ffd9ea", hot: "#8b5cf6", pale: "#ffffff", ink: "#7a1450" },
  },
  hiphop: {
    night: { a: "#160a1e", b: "#5a1f4a", c: "#ff7a3a", hot: "#ffc83d", pale: "#fff0c2", ink: "#0e0614" },
    home: { a: "#7a1f1a", b: "#e0562f", c: "#ffc05a", hot: "#5fe0c0", pale: "#fff3d6", ink: "#3a0c10" },
    dare: { a: "#101418", b: "#3a4650", c: "#c8f03a", hot: "#ff4a44", pale: "#f6ffe0", ink: "#0a0d10" },
    us: { a: "#123f3a", b: "#2f9e7e", c: "#ffd66b", hot: "#ff7a66", pale: "#fbffe8", ink: "#0a2623" },
  },
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const noise = (i: number, k = 1) => { const v = Math.sin(i * 78.233 + k * 12.9898) * 43758.5453; return v - Math.floor(v); };
const stars = (n: number, h: number, fill: string) => range(n).map((i) => (i % 5 ? <circle key={i} cx={noise(i) * 400} cy={noise(i, 2) * h} r={0.9 + noise(i, 3) * 1.8} fill={fill} opacity={0.4 + noise(i, 4) * 0.6} /> : <path key={i} d={sparklePath(noise(i) * 400, noise(i, 2) * h, 4 + noise(i, 3) * 7)} fill={fill} />));

const ART: Record<SongStyle, Record<SongTheme, (p: CoverLook) => ReactNode>> = {
  ballad: {
    // Last Light on the Floor: one lamp in an empty dance room.
    night: (p) => (<>
      <path d="M0 268H400V400H0Z" fill={p.ink} /><path d="M0 268H400" stroke={p.c} strokeWidth="3" /><g stroke={p.b} strokeWidth="3" opacity="0.55">{range(9).map((i) => <path key={i} d={`M${40 + i * 40} 268L${-300 + i * 125} 400`} />)}</g>
      <g fill="none" stroke={p.c} strokeWidth="3" opacity="0.4">{range(4).map((i) => <path key={i} d={`M${i * 118 - 18} 40V268H${i * 118 + 100}V40Z`} />)}<path d="M0 214H400" strokeWidth="6" /></g>
      <path d="M192 0H208L372 400H28Z" fill={p.hot} opacity="0.32" /><path d="M196 0H204L300 400H100Z" fill={p.pale} opacity="0.35" /><ellipse cx="200" cy="352" rx="168" ry="38" fill={p.hot} opacity="0.45" />
      <path d="M200 0V34" stroke={p.ink} strokeWidth="6" /><path d="M164 60C164 38 180 30 200 30s36 8 36 30Z" fill={p.ink} stroke={p.hot} strokeWidth="4" /><ellipse cx="200" cy="62" rx="25" ry="8" fill={p.pale} />
    </>),
    // Two Time Zones: one sky, morning on one side and moon on the other.
    home: (p) => (<>
      <path d="M200 0H400V400H200Z" fill={p.c} /><path d="M0 0H200V400H0Z" fill={p.a} />{stars(26, 210, p.pale).slice(0, 26).map((s, i) => <g key={i} transform="scale(0.5 1)">{s}</g>)}
      <circle cx="98" cy="96" r="44" fill={p.pale} /><circle cx="116" cy="86" r="38" fill={p.a} /><circle cx="304" cy="118" r="50" fill={p.hot} /><circle cx="304" cy="118" r="64" fill="none" stroke={p.hot} strokeWidth="5" opacity="0.5" /><g fill={p.pale}><path d="M318 160H386A14 14 0 0 0 372 140 20 20 0 0 0 336 138 15 15 0 0 0 318 160Z" /><path d="M222 92H276A11 11 0 0 0 264 77 16 16 0 0 0 236 76 12 12 0 0 0 222 92Z" /></g>
      <path d="M0 262L36 232V206H56V214L92 184 148 230V262H200V400H0Z" fill={p.ink} /><path d="M200 262H238V220L292 178 346 220V262H400V400H200Z" fill={p.b} /><g fill={p.hot}><path d="M78 222H106V252H78Z" /><path d="M20 288H44V314H20Z" /></g><path d="M278 224H306V254H278Z" fill={p.pale} />
      <path d="M92 252C150 330 250 330 292 254" fill="none" stroke={p.pale} strokeWidth="4" strokeDasharray="3 11" strokeLinecap="round" /><path d="M200 0V400" stroke={p.pale} strokeWidth="5" />
    </>),
    // First Step, Barefoot: steps of light over dark water.
    dare: (p) => (<>
      <circle cx="200" cy="120" r="88" fill={p.pale} opacity="0.9" /><circle cx="200" cy="120" r="120" fill={p.c} opacity="0.25" />
      <path d="M0 176Q100 158 200 176T400 176V400H0Z" fill={p.b} /><path d="M0 232Q100 214 200 232T400 232V400H0Z" fill={p.a} /><path d="M0 300Q100 282 200 300T400 300V400H0Z" fill={p.ink} />
      <g fill="none" stroke={p.pale} strokeWidth="4" opacity="0.6" strokeLinecap="round"><path d="M150 196H252M126 214H280M172 250H232M96 268H318" /></g>
      {[[96, 250, 0.55], [150, 292, 0.7], [84, 330, 0.9]].map(([x, y, s]) => <g key={y} transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx="54" ry="17" fill="none" stroke={p.hot} strokeWidth="5" /><ellipse rx="30" ry="9" fill={p.hot} /></g>)}
    </>),
    // Save Me the Window Seat: a carriage window and a string of lights.
    us: (p) => (<>
      <path d="M0 0H400V400H0Z" fill={p.a} /><rect x="34" y="30" width="332" height="236" rx="34" fill={p.c} /><circle cx="286" cy="118" r="42" fill={p.pale} />
      <path d="M34 210Q110 140 190 196T366 176V232Q366 266 332 266H68Q34 266 34 232Z" fill={p.b} /><path d="M34 236Q130 196 220 232T366 220V232Q366 266 332 266H68Q34 266 34 232Z" fill={p.a} opacity="0.7" />
      <rect x="34" y="30" width="332" height="236" rx="34" fill="none" stroke={p.ink} strokeWidth="13" /><path d="M200 30V266" stroke={p.ink} strokeWidth="11" /><path d="M46 48L120 48 60 140Z" fill={p.pale} opacity="0.35" />
      <path d="M0 292H400V400H0Z" fill={p.ink} /><path d="M20 400V306Q20 280 60 280H150Q180 280 180 306V400M220 400V306Q220 280 250 280H340Q380 280 380 306V400" fill={p.b} stroke={p.ink} strokeWidth="7" />
      <path d="M0 14Q200 74 400 14" fill="none" stroke={p.ink} strokeWidth="4" />{range(9).map((i) => { const t = (i + 0.5) / 9; return <circle key={i} cx={t * 400} cy={14 + 120 * t * (1 - t) + 10} r="8" fill={p.hot} stroke={p.ink} strokeWidth="3" />; })}
    </>),
  },
  dance: {
    // Fridge Light Disco: the door is open and the party is inside.
    night: (p) => (<>
      <g fill={p.b} opacity="0.75">{range(8).map((i) => <path key={i} d={`M${-220 + i * 84} 420L${20 + i * 84} -20H${62 + i * 84}L${-178 + i * 84} 420Z`} />)}</g>
      <path d="M0 312H400V400H0Z" fill={p.ink} />{range(40).map((i) => <path key={i} d={`M${(i % 10) * 40} ${312 + Math.floor(i / 10) * 22}h40v22h-40Z`} fill={(i + Math.floor(i / 10)) % 2 ? p.b : p.hot} opacity="0.5" />)}
      <rect x="112" y="44" width="176" height="290" rx="22" fill={p.pale} stroke={p.ink} strokeWidth="8" /><path d="M128 62H272V316H128Z" fill={p.c} /><path d="M128 130H272M128 206H272" stroke={p.pale} strokeWidth="7" />
      <path d="M112 44L30 84V360L112 334Z" fill={p.hot} stroke={p.ink} strokeWidth="8" strokeLinejoin="round" /><path d="M46 180V252" stroke={p.pale} strokeWidth="9" strokeLinecap="round" />
      <circle cx="200" cy="102" r="26" fill={p.pale} stroke={p.ink} strokeWidth="5" /><path d="M176 94H224M176 110H224M188 80V124M200 76V128M212 80V124" stroke={p.ink} strokeWidth="2.500" />
      {[[150, 176, p.hot], [186, 176, "#ffe27a"], [226, 176, p.hot]].map(([x, y, c]) => <rect key={x} x={x} y={y} width="24" height="28" rx="5" fill={String(c)} stroke={p.ink} strokeWidth="4" />)}{stars(20, 300, p.pale)}
    </>),
    // Postcard Sneakers.
    home: (p) => (<>
      <g fill={p.b} opacity="0.5">{range(8).map((i) => <path key={i} d={`M-20 ${-60 + i * 62}L420 ${-110 + i * 62}V${-80 + i * 62}L-20 ${-30 + i * 62}Z`} />)}</g>
      <g transform="rotate(-7 200 160)"><rect x="42" y="42" width="316" height="224" rx="6" fill={p.pale} stroke={p.ink} strokeWidth="7" /><rect x="56" y="56" width="288" height="196" fill="none" stroke={p.a} strokeWidth="8" strokeDasharray="22 14" /><path d="M206 78V230" stroke={p.ink} strokeWidth="4" />
        <rect x="266" y="76" width="62" height="70" fill={p.hot} stroke={p.ink} strokeWidth="5" /><path d={sparklePath(297, 111, 26, 0.32)} fill={p.c} stroke={p.ink} strokeWidth="4" /><path d="M224 172H326M224 196H326M224 220H290" stroke={p.b} strokeWidth="7" strokeLinecap="round" />
        <path d="M76 190V130C90 142 104 138 112 124L152 160C168 170 192 166 196 190V202H76Z" fill={p.a} stroke={p.ink} strokeWidth="7" strokeLinejoin="round" /><path d="M74 198H200V214H74Z" fill="#fff" stroke={p.ink} strokeWidth="6" /></g>
    </>),
    // Go on Two: a big 2 and an arrow off the edge.
    dare: (p) => (<>
      <g fill={p.c} opacity="0.85"><path d="M-40 330L440 90V170L-40 410Z" /><path d="M-40 220L440 -20V10L-40 250Z" fill={p.b} /></g>
      <g fill="none" stroke={p.pale} strokeWidth="3" opacity="0.35">{[70, 110, 150, 190].map((r) => <circle key={r} cx="200" cy="150" r={r} />)}</g>
      <path d="M112 128C112 20 292 20 290 128C288 188 200 212 178 258H292V312H104C104 214 222 184 226 132C228 88 174 88 172 134Z" fill={p.hot} stroke={p.ink} strokeWidth="12" strokeLinejoin="round" />
      <path d="M126 122C132 60 182 40 226 54" fill="none" stroke={p.pale} strokeWidth="10" strokeLinecap="round" />
      {[[38, 60, 30], [356, 254, 34], [348, 48, 18]].map(([x, y, s]) => <path key={x} d={sparklePath(x, y, s, 0.24)} fill={p.pale} stroke={p.ink} strokeWidth="5" />)}
    </>),
    // Matching by Accident: the same shape, many times, one of them wrong.
    us: (p) => (<>
      {range(20).map((i) => { const x = 40 + (i % 5) * 80, y = 38 + Math.floor(i / 5) * 78, odd = i === 7; return <g key={i} transform={`translate(${x} ${y}) rotate(${odd ? 34 : 0}) scale(1.350)`}><path d="M0 22C-20 8 -26 -3 -22 -12 -18 -22 -6 -22 0 -10 6 -22 18 -22 22 -12 26 -3 20 8 0 22Z" fill={odd ? p.hot : i % 2 ? p.a : p.pale} stroke={p.ink} strokeWidth="3.500" /></g>; })}
    </>),
  },
  hiphop: {
    // Night Shift Royalty: a crown over a sleeping city.
    night: (p) => (<>
      <circle cx="200" cy="136" r="128" fill={p.c} opacity="0.9" /><circle cx="200" cy="136" r="128" fill="none" stroke={p.hot} strokeWidth="4" />{stars(24, 150, p.pale)}
      <path d="M0 250V190H46V150H92V218H128V176H164V236H212V130H258V206H292V164H338V222H372V188H400V400H0Z" fill={p.ink} /><g fill={p.hot}>{range(30).map((i) => (noise(i, 5) > 0.45 ? <rect key={i} x={8 + (i % 15) * 26} y={234 + Math.floor(i / 15) * 22} width="10" height="12" /> : null))}</g>
      <path d="M118 128L106 46 150 82 200 26 250 82 294 46 282 128Z" fill={p.hot} stroke={p.ink} strokeWidth="9" strokeLinejoin="round" /><path d="M118 128H282V152H118Z" fill={p.pale} stroke={p.ink} strokeWidth="9" strokeLinejoin="round" /><g fill={p.pale} stroke={p.ink} strokeWidth="6"><circle cx="106" cy="44" r="12" /><circle cx="200" cy="24" r="13" /><circle cx="294" cy="44" r="12" /></g>
    </>),
    // Rice Cooker Anthem.
    home: (p) => (<>
      <g fill="none" stroke={p.c} strokeWidth="20" opacity="0.6">{range(6).map((i) => <circle key={i} cx="200" cy="200" r={90 + i * 42} />)}</g>
      <g fill="none" stroke={p.pale} strokeWidth="12" strokeLinecap="round"><path d="M140 72C122 50 156 36 140 8M200 62C180 38 218 24 200 -4M260 72C242 50 276 36 260 8" /></g>
      <path d="M84 132C90 92 310 92 316 132Z" fill={p.pale} stroke={p.ink} strokeWidth="9" strokeLinejoin="round" /><rect x="180" y="84" width="40" height="20" rx="8" fill={p.hot} stroke={p.ink} strokeWidth="7" /><path d="M72 132H328V252C328 292 72 292 72 252Z" fill={p.b} stroke={p.ink} strokeWidth="9" /><path d="M72 132H328V160H72Z" fill={p.pale} stroke={p.ink} strokeWidth="8" />
      <circle cx="140" cy="216" r="40" fill={p.ink} /><circle cx="140" cy="216" r="25" fill={p.c} /><circle cx="140" cy="216" r="10" fill={p.ink} /><circle cx="260" cy="216" r="40" fill={p.ink} /><circle cx="260" cy="216" r="25" fill={p.c} /><circle cx="260" cy="216" r="10" fill={p.ink} />
    </>),
    // No Permission Slip: warning tape, torn paper, a door kicked open.
    dare: (p) => (<>
      <g stroke={p.b} strokeWidth="26" opacity="0.55">{range(12).map((i) => <path key={i} d={`M${-200 + i * 62} 420L${20 + i * 62} -20`} />)}</g>
      <path d="M118 30H282V330H118Z" fill={p.c} stroke={p.ink} strokeWidth="9" /><path d="M282 30L366 70V372L282 330Z" fill={p.b} stroke={p.ink} strokeWidth="9" strokeLinejoin="round" /><circle cx="344" cy="216" r="9" fill={p.hot} stroke={p.ink} strokeWidth="4" />
      <path d="M118 330L20 400H330L282 330Z" fill={p.c} opacity="0.55" />
      {[[96, -9], [252, 7]].map(([y, r]) => <g key={y} transform={`rotate(${r} 200 ${y})`}><path d={`M-40 ${y - 17}H440V${y + 17}H-40Z`} fill={p.hot} stroke={p.ink} strokeWidth="6" /><g stroke={p.ink} strokeWidth="13">{range(13).map((i) => <path key={i} d={`M${-30 + i * 40} ${y + 17}L${-8 + i * 40} ${y - 17}`} />)}</g></g>)}
    </>),
    // Borrowed Hoodie: patches sewn on green.
    us: (p) => (<>
      <g fill="none" stroke={p.b} strokeWidth="5" opacity="0.7">{range(14).map((i) => <path key={i} d={`M${-20 + i * 34} 0V400M0 ${-20 + i * 34}H400`} />)}</g>
      <path d="M110 330V176C86 190 70 230 64 270L22 258C30 180 60 120 128 100C140 40 260 40 272 100C340 120 370 180 378 258L336 270C330 230 314 190 290 176V330Z" fill={p.c} stroke={p.ink} strokeWidth="10" strokeLinejoin="round" /><path d="M142 104C160 156 240 156 258 104C246 72 154 72 142 104Z" fill={p.ink} />
      <path d="M180 140V206M220 140V206" stroke={p.pale} strokeWidth="8" strokeLinecap="round" /><path d="M150 330V262Q200 238 250 262V330" fill="none" stroke={p.ink} strokeWidth="8" /><path d="M200 252C180 238 176 228 180 222c5-7 15-5 20 3 5-8 15-10 20-3 4 6 0 16-20 30Z" fill={p.hot} stroke={p.ink} strokeWidth="6" />
      {[[52, 60, 28, p.hot], [346, 64, 22, p.pale], [40, 330, 18, p.pale]].map(([x, y, s, c]) => <path key={x} d={sparklePath(Number(x), Number(y), Number(s), 0.3)} fill={String(c)} stroke={p.ink} strokeWidth="6" />)}
    </>),
  },
};

/** The drawing alone, 400 x 400, for whoever paints it somewhere else. */
export function CoverArt({ genre, theme }: { genre: SongStyle; theme: SongTheme }) {
  const id = useId().replace(/:/g, ""), p = COVER_LOOK[genre][theme];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
      <defs><linearGradient id={`${id}b`} x1="0" y1="0" x2={genre === "ballad" ? 0 : 0.7} y2="1"><stop stopColor={p.a} /><stop offset="0.6" stopColor={p.b} /><stop offset="1" stopColor={p.c} /></linearGradient></defs>
      <rect width="400" height="400" fill={`url(#${id}b)`} />{ART[genre][theme](p)}
    </svg>
  );
}

/** Where each of the (up to seven) faces stands: middle of the face and half of its height, in percent of the cover. The first three are the voices. */
export const COVER_SPOTS: Record<number, [x: number, y: number, half: number][]> = {
  1: [[50, 52, 17]], 2: [[33, 54, 14], [67, 54, 14]], 3: [[50, 55, 13.500], [22, 57, 12], [78, 57, 12]], 4: [[50, 60, 12.500], [24, 60, 11.500], [76, 60, 11.500], [50, 36, 9.500]],
  5: [[50, 60, 12.500], [23, 61, 11.500], [77, 61, 11.500], [36, 40, 9.500], [64, 40, 9.500]], 6: [[50, 60, 12], [23, 61, 11], [77, 61, 11], [50, 37, 9], [28, 41, 9], [72, 41, 9]],
  7: [[50, 60, 12], [24, 61, 11], [76, 61, 11], [39, 39, 9], [61, 39, 9], [15, 43, 8.500], [85, 43, 8.500]],
};
/** The killing voice (third of the cast) goes to the middle. */
export const coverOrder = (faces: number[]) => { const f = faces.slice(0, 7); return f.length >= 3 ? [f[2], f[0], f[1], ...f.slice(3)] : f; };

export default function SingleCover({ genre, theme, title, group, faces, className = "" }: { genre: SongStyle; theme: SongTheme; title: string; group?: string; faces: number[]; className?: string }) {
  const p = COVER_LOOK[genre][theme], order = coverOrder(faces), spots = COVER_SPOTS[order.length] ?? [];
  // Two lines at most, whatever the length.
  const size = Math.min(12.500, 172 / Math.max(12, title.length));
  return (
    <span data-testid="single-cover" data-genre={genre} data-theme={theme} role="img" aria-label={group ? `${title}. ${group}` : title} className={`relative block aspect-square overflow-hidden [container-type:inline-size] ${className}`} style={{ backgroundColor: p.b }}>
      <CoverArt genre={genre} theme={theme} />
      {/* Far ones first. */}
      {order.map((face, i) => ({ face, i })).reverse().map(({ face, i }) => {
        const [x, y, half] = spots[i], [fx, fy, chin] = FACE_BOX[face] ?? FACE_BOX[0], k = half / (chin - fy);
        return (
          <span key={`${face}-${i}`} className="absolute block" style={{ left: `${x - fx * k}%`, top: `${y - fy * k}%`, width: `${448 * k}%`, aspectRatio: "448 / 608", backgroundImage: `url(/games/monster-stage/cutouts/f${String(face + 1).padStart(2, "0")}.webp)`, backgroundSize: "100% 100%", filter: `drop-shadow(0 0 0.5cqw ${p.pale}) drop-shadow(0 0 0.5cqw ${p.pale}) drop-shadow(0 1cqw 1.6cqw ${p.ink}99)`, maskImage: "linear-gradient(to right, transparent, #000 5%, #000 95%, transparent), linear-gradient(to top, transparent, #000 16%)", maskComposite: "intersect" } as CSSProperties} />
        );
      })}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[34%]" style={{ background: `linear-gradient(to top, ${p.ink} 62%, ${p.ink}c0 80%, transparent)` }} />
      <span aria-hidden="true" className="absolute inset-x-[6%] bottom-[5%] block text-center">
        <span className="block font-display uppercase leading-[0.92] text-white" style={{ fontSize: `${size}cqw`, letterSpacing: "0.01em", textShadow: `0.5cqw 0.5cqw 0 ${p.a}` }}>{title}</span>
        {group ? <span className="mt-[1.8cqw] block truncate font-extrabold uppercase" style={{ fontSize: "4.6cqw", letterSpacing: "0.22em", color: `color-mix(in srgb, ${p.hot} 42%, white)` }}>{group}</span> : null}
      </span>
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(122deg,rgba(255,255,255,0.3)_0_7%,transparent_7.3%_12%,rgba(255,255,255,0.12)_12.2%_16%,transparent_16.3%)]" />
    </span>
  );
}

/* ---------- The debut single (Fase 2) ---------- */

/** A frame on the cover: the place of one face. x, y, w, h in percent of the cover; `face`: middle of the face and half of its height, in percent of the width of the frame. */
type Frame = { x: number; y: number; w: number; h: number; face: [x: number, y: number, half: number]; clip?: string; bg?: string; round?: string; turn?: number; edge?: string };
const all = (x: number, y: number, half: number): Frame => ({ x: 0, y: 0, w: 100, h: 100, face: [x, y, half] });
const STRIP = ["#ff2638", "#1b1114", "#f3e6e2", "#ff2638", "#1b1114", "#f3e6e2", "#ff2638"];
const TILE = ["#1fb0ff", "#ffcf2e", "#ff4fa3", "#22c99a", "#ff4fa3", "#7b4dff", "#ffcf2e"];
/** One composition for each concept: two formal rows, slanted strips, stickers, a fan around the sun, bubbles. In the order of the seven, the middle first. */
const FRAMES: Record<Concept, Frame[]> = {
  elegant: [all(50, 49, 9.500), all(25.500, 50, 9), all(74.500, 50, 9), all(38, 30, 7.800), all(62, 30, 7.800), all(13.500, 32, 7.500), all(86.500, 32, 7.500)],
  rebel: [3, 2, 4, 1, 5, 0, 6].map((col) => ({ x: -7 + col * 14.8, y: 3 + Math.abs(col - 3) * 1.4, w: 25, h: 70, face: [53, 108 + (col % 2) * 40, 39], clip: "polygon(42% 0, 98% 0, 58% 100%, 2% 100%)", bg: STRIP[col] })),
  colorful: [{ x: 34.500, y: 2.500, w: 31, h: 35 }, { x: 2, y: 3, w: 31, h: 35 }, { x: 67, y: 3, w: 31, h: 35 }, { x: 26, y: 39.500, w: 23.500, h: 31 }, { x: 50.500, y: 39, w: 23.500, h: 31 }, { x: 1.500, y: 39, w: 23.500, h: 31 }, { x: 75, y: 40, w: 23.500, h: 31 }]
    .map((f, i) => ({ ...f, face: [50, i < 3 ? 56 : 62, i < 3 ? 27 : 29], bg: TILE[i], round: "9% / 8%", turn: [-1, -3, 3, 2, -2, -2, 3][i], edge: "#1a1040" })),
  retro: [all(50, 48, 10.500), all(27.500, 50, 9.500), all(72.500, 50, 9.500), all(39, 28, 7.800), all(61, 28, 7.800), all(11.500, 38, 7.800), all(88.500, 38, 7.800)],
  dreamy: [{ x: 32, y: 26, w: 36 }, { x: 4, y: 33, w: 29 }, { x: 67, y: 32, w: 29 }, { x: 22, y: 4, w: 24 }, { x: 51, y: 1, w: 25 }, { x: 0.500, y: 9, w: 21 }, { x: 77, y: 8, w: 21.500 }]
    .map((f) => ({ ...f, h: f.w, face: [50, 54, 27], round: "50%", bg: "radial-gradient(circle at 34% 26%, rgba(255,255,255,0.95), rgba(222,206,255,0.75) 38%, rgba(140,120,230,0.85))", edge: "#ffffff" })),
};

/**
 * Cover of the debut single: another composition for each concept, always with the seven in the stage clothes. `faces`: the
 * seven, whoever goes in the middle first. Measured on the cover itself, so it is the same drawing at 48 px and on a wall.
 */
export function DebutCover({ concept, title, group, faces, className = "" }: { concept: Concept; title: string; group?: string; faces: number[]; className?: string }) {
  const p = CONCEPT_LOOK[concept], frames = FRAMES[concept], open = concept === "elegant" || concept === "retro";
  const words = Math.max(...title.split(" ").map((w) => w.length)), wide = concept === "elegant" ? 1.22 : 1;
  // Two lines at most, and the longest word always fits.
  const size = Math.min(concept === "rebel" ? 13 : 12.500, (title.length > 13 ? 236 : 150) / title.length / wide, 132 / words / wide);
  return (
    <span data-testid="debut-cover" data-concept={concept} role="img" aria-label={group ? `${title}. ${group}` : title} className={`relative block aspect-square overflow-hidden [container-type:inline-size] ${className}`} style={{ backgroundColor: p.b }}>
      <ConceptArt concept={concept} />
      {concept === "dreamy" ? <span aria-hidden="true" className="absolute inset-0 bg-[#7a70d8]/25" /> : concept === "colorful" ? <span aria-hidden="true" className="absolute inset-0 bg-[#fffbe8]/35" /> : null}
      {faces.slice(0, 7).map((face, i) => ({ face, i })).reverse().map(({ face, i }) => {
        const f = frames[i], [fx, fy, chin] = FACE_BOX[face] ?? FACE_BOX[0], k = f.face[2] / (chin - fy), ratio = f.w / f.h;
        return (
          <span key={`${face}-${i}`} aria-hidden="true" className={`absolute block ${open ? "" : "overflow-hidden"}`} style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.w}%`, height: `${f.h}%`, background: f.bg, clipPath: f.clip, borderRadius: f.round, rotate: f.turn ? `${f.turn}deg` : undefined, border: f.edge ? `${concept === "dreamy" ? 0.5 : 1}cqw solid ${f.edge}` : undefined, boxShadow: f.round ? `0 1cqw 2.4cqw ${p.ink}80` : undefined } as CSSProperties}>
            <span className="absolute block" style={{
              left: `${f.face[0] - fx * k}%`, top: `${(f.face[1] - fy * k) * ratio}%`, width: `${448 * k}%`, aspectRatio: "448 / 608", backgroundImage: `url(/games/monster-stage/outfits/${concept}/f${String(face + 1).padStart(2, "0")}.webp)`, backgroundSize: "100% 100%",
              ...(open ? { filter: `drop-shadow(0 0 0.45cqw ${p.pale}) drop-shadow(0 1cqw 1.6cqw ${p.ink}99)`, maskImage: "linear-gradient(to right, transparent, #000 5%, #000 95%, transparent), linear-gradient(to top, transparent, #000 16%)", maskComposite: "intersect" } : {}),
            } as CSSProperties} />
            {concept === "dreamy" ? <i className="absolute left-[14%] top-[9%] block h-[16%] w-[30%] -rotate-[28deg] rounded-full bg-white/65" /> : null}
          </span>
        );
      })}
      <CoverTitle concept={concept} title={title} group={group} size={size} />
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(122deg,rgba(255,255,255,0.22)_0_7%,transparent_7.3%_12%,rgba(255,255,255,0.09)_12.2%_16%,transparent_16.3%)]" />
    </span>
  );
}

function CoverTitle({ concept, title, group, size }: { concept: Concept; title: string; group?: string; size: number }) {
  const p = CONCEPT_LOOK[concept], big: CSSProperties = { fontSize: `${size}cqw` }, name = (color: string, gap = "0.2em"): CSSProperties => ({ fontSize: `${Math.min(4.6, 82 / Math.max(12, group?.length ?? 0))}cqw`, letterSpacing: gap, color });
  const title0 = "block font-display leading-[0.95] text-balance";
  if (concept === "elegant") return (<>
    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[36%]" style={{ background: `linear-gradient(to top, ${p.ink} 48%, ${p.ink}b0 72%, transparent)` }} />
    <span aria-hidden="true" className="absolute inset-[3%] border-[0.75cqw]" style={{ borderColor: p.hot }} />
    <span aria-hidden="true" className="absolute inset-x-[8%] bottom-[7.5%] text-center">
      <span className={`${title0} uppercase text-white`} style={{ ...big, letterSpacing: "0.09em" }}>{title}</span>
      {group ? <span className="mt-[2cqw] flex items-center justify-center gap-[2cqw]"><i className="h-px flex-1" style={{ background: p.hot }} /><b className="truncate font-bold uppercase" style={name(p.hot, "0.26em")}>{group}</b><i className="h-px flex-1" style={{ background: p.hot }} /></span> : null}
    </span>
  </>);
  if (concept === "rebel") return (
    <span aria-hidden="true" className="absolute -inset-x-[6%] bottom-[7%] block -rotate-[5deg] text-center">
      <span className="block border-y-[1.2cqw] px-[9%] py-[2.6cqw]" style={{ background: p.hot, borderColor: p.ink }}><span className={`${title0} uppercase text-white`} style={{ ...big, textShadow: `0.7cqw 0.7cqw 0 ${p.ink}` }}>{title}</span></span>
      {group ? <b className="relative -mt-[1.2cqw] inline-block max-w-[80%] rotate-[2deg] truncate px-[3cqw] py-[0.8cqw] font-extrabold uppercase" style={{ ...name(p.ink, "0.16em"), background: p.pale }}>{group}</b> : null}
    </span>
  );
  if (concept === "colorful") return (
    <span aria-hidden="true" className="absolute inset-x-[2.5%] bottom-[2.5%] grid h-[25.500%] place-items-center rounded-[3cqw] border-[1cqw] px-[3%] text-center" style={{ background: p.pale, borderColor: p.ink }}>
      <span className="block w-full">
        <span className={title0} style={{ ...big, fontSize: `${size * 0.92}cqw`, WebkitTextStroke: `1.5cqw ${p.ink}`, paintOrder: "stroke fill" }}>{title.split("").map((c, i) => <i key={i} className="not-italic" style={{ color: ["#ff4fa3", "#ffcf2e", "#1fb0ff", "#22c99a"][i % 4] }}>{c}</i>)}</span>
        {group ? <b className="mt-[1.4cqw] block truncate font-extrabold uppercase" style={name(p.ink, "0.14em")}>{group}</b> : null}
      </span>
    </span>
  );
  if (concept === "retro") return (<>
    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[36%]" style={{ background: `linear-gradient(to top, ${p.ink} 48%, ${p.ink}b0 78%, transparent)` }} />
    <span aria-hidden="true" className="absolute inset-x-[5%] bottom-[5.500%] text-center">
      <span className={`${title0} uppercase`} style={{ ...big, color: p.pale, textShadow: `0.7cqw 0.7cqw 0 ${p.c}, 1.4cqw 1.4cqw 0 ${p.b}, 2.1cqw 2.1cqw 0 #c22f2f` }}>{title}</span>
      {group ? <b className="mt-[3.2cqw] block truncate font-extrabold uppercase" style={name(p.c)}>{group}</b> : null}
    </span>
  </>);
  return (<>
    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[36%]" style={{ background: `linear-gradient(to top, ${p.a} 46%, ${p.a}b8 74%, transparent)` }} />
    <span aria-hidden="true" className="absolute inset-x-[6%] bottom-[6%] text-center">
      <span className={`${title0} text-white`} style={{ ...big, textShadow: `0 0 3cqw ${p.hot}, 0 0.5cqw 0 ${p.ink}` }}>{title}</span>
      {group ? <b className="mt-[1.8cqw] block truncate font-bold" style={name("#fff3c9", "0.24em")}>{group}</b> : null}
    </span>
  </>);
}
