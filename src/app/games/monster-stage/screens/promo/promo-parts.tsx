import { useId, type CSSProperties, type ReactNode } from "react";

import type { Concept } from "../../debut";
import { expressionSrc, type Expression as Mood } from "../../expressions";
import { FACE_BOX } from "../../face-box";
import { sparklePath } from "../../icons";
import { SKIN } from "../../memories/scenes";
import type { ActId, Expression, Plan, ShowId, Slot } from "../../promo";
import Person from "../../sheets/road/person";
import { SHOW_LAMPS } from "../../stage/scene/shows";
import { INK, range, type PlaceName } from "../debut/night-parts";
import { trophyArt } from "./trophy-art";

/** Pieces that every screen of the promotion weeks shares: colours of each show, trophies, the other acts and the poses. */

/** The light of each day: dark, middle, bright, hot (buttons and bars) and pale. The same in the agenda, backstage, on the board, on the wall and on the shelf. */
export const SLOT_LOOK: Record<Slot, { a: string; b: string; c: string; hot: string; pale: string }> = {
  votes: { a: "#4a0a34", b: "#c21a63", c: "#ff7ab0", hot: "#e01b6c", pale: "#ffe0ec" },
  plays: { a: "#150f52", b: "#4a34d8", c: "#46d4ff", hot: "#4b3fe0", pale: "#def3ff" },
  live: { a: "#12323a", b: "#c2502c", c: "#ffb06a", hot: "#c4491f", pale: "#ffe9d6" },
  signing: { a: "#1d4a50", b: "#7a5ab8", c: "#ffc9a0", hot: "#7449b8", pale: "#fff0dc" },
  grand: { a: "#1f1650", b: "#7c4fb4", c: "#ffdf96", hot: "#8a4fb8", pale: "#fff4d4" },
};
export const setOf = (show: ShowId): PlaceName => `show-${show}`;
export const smallBg = (name: string) => `/games/monster-stage/bg/s/${name}.webp`;
/** Where each painting is looked at, on a wide window and on a phone. */
export const SET_EYE: Record<ShowId, { wide: [number, number, number]; phone: [number, number, number] }> = {
  votes: { wide: [0.5, 0.4, 1.02], phone: [0.5, 0.36, 1] }, plays: { wide: [0.5, 0.55, 1.02], phone: [0.5, 0.5, 1] },
  live: { wide: [0.5, 0.42, 1.04], phone: [0.5, 0.4, 1] }, grand: { wide: [0.5, 0.4, 1.02], phone: [0.5, 0.36, 1] },
};
/** Lamps of each painting, in its own pixels: the same ones that follow the music on the stage. */
export const SET_LAMPS = SHOW_LAMPS;

/** The mark of each day: what the show looks at, without a word. */
export function SlotIcon({ slot, className = "h-6 w-6" }: { slot: Slot; className?: string }) {
  const p = SLOT_LOOK[slot];
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className} strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="2.600">
      {slot === "votes" ? <><path d="M5 19H35V36H5Z" fill={p.hot} /><path d="M12 19H28" stroke="#fff" strokeWidth="3" /><path d="M20 24C8 15 10 4 16 5 19 5 20 8 20 9 20 8 21 5 24 5 30 4 32 15 20 24Z" fill="#ff8fc0" /></>
        : slot === "plays" ? <><rect x="3.500" y="7" width="33" height="26" rx="6" fill={p.hot} /><path d="M16 13.500L27 20 16 26.500Z" fill="#fff" /></>
          : slot === "live" ? <><path d="M14 5H26V19A6 6 0 0 1 14 19Z" fill="#ffb06a" /><path d="M9 17C9 32 31 32 31 17M20 28V36M13 36H27" fill="none" stroke={INK} strokeWidth="5" /><path d="M9 17C9 32 31 32 31 17M20 28V36M13 36H27" fill="none" stroke={p.hot} strokeWidth="1.800" /><path d="M14 11H26" /></>
            : slot === "signing" ? <><path d="M4 7H28V35H4Z" fill="#fff" /><path d="M8 29C12 20 14 20 14 25S19 28 23 22" fill="none" stroke={p.hot} strokeWidth="2.800" /><path d="M20 22L33 5 37 8 24 25 19 26Z" fill="#ffb648" /></>
              : <><path d="M4 35H36V30H31V25H26V20H14V25H9V30H4Z" fill={p.hot} /><path d="M20 2L22.800 8.200 29.500 9 24.500 13.500 25.900 20 20 16.700 14.100 20 15.500 13.500 10.500 9 17.200 8.200Z" fill="#ffe27a" /></>}
    </svg>
  );
}
/** What the seven do that day. */
export function PlanIcon({ plan, className = "h-6 w-6" }: { plan: Plan; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinejoin="round" strokeLinecap="round">
      {plan === "go" ? <><path d="M4 28V12H25L33 20H36V28Z" /><circle cx="12" cy="29" r="4" fill="currentColor" /><circle cx="29" cy="29" r="4" fill="currentColor" /><path d="M10 18H20" /></>
        : plan === "practice" ? <><circle cx="24" cy="7" r="3.600" fill="currentColor" /><path d="M22 14L15 22 22 27 19 36M22 14L31 19 36 14M22 14L12 12 6 17" /></>
          : <><path d="M30 24A13 13 0 1 1 18 7 10 10 0 0 0 30 24Z" /><path d="M27 6H35L27 14H35" strokeWidth="2.800" /></>}
    </svg>
  );
}

/** Colours of the other acts. Their emblems are ours: no faces, no names. */
export const ACT_LOOK: Record<ActId, [dark: string, middle: string, light: string]> = {
  noctyra: ["#0d1c4a", "#3a5cb8", "#e9eefc"], act1: ["#7a1f3c", "#ff7a59", "#ffe2b0"], act2: ["#0c4a4e", "#22b39a", "#d4ffe9"], act3: ["#432277", "#a06bff", "#f0e0ff"], act4: ["#7a4a08", "#ffb52e", "#fff5cc"], act5: ["#17395e", "#4aa8f0", "#e0f4ff"],
};
/** Who else sings today: the only picture of NOCTYRA, or the emblem of the act. */
export function ActEmblem({ act, className = "h-16 w-16" }: { act: ActId; className?: string }) {
  const [a, b, c] = ACT_LOOK[act];
  if (act === "noctyra") return <span aria-hidden="true" className={`relative block shrink-0 overflow-hidden rounded-xl border-[3px] border-[#160c28] bg-[#1c3a7a] ${className}`} style={{ backgroundImage: `url(${smallBg("noctyra")})`, backgroundSize: "auto 172%", backgroundPosition: "52% 26%" }}><i className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.28)_0_14%,transparent_14.5%)]" /></span>;
  return (
    <span aria-hidden="true" className={`relative block shrink-0 overflow-hidden rounded-xl border-[3px] border-[#160c28] ${className}`} style={{ background: `linear-gradient(150deg, ${b}, ${a})` }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="4">{EMBLEM[act](a, b, c)}</svg>
      <i className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.3)_0_16%,transparent_16.5%)]" />
    </span>
  );
}
const EMBLEM: Record<Exclude<ActId, "noctyra">, (a: string, b: string, c: string) => ReactNode> = {
  // SIXLANE: a road with six lanes that goes up.
  act1: (a, b, c) => <><path d="M34 14H66L94 92H6Z" fill={a} />{[0, 2, 4].map((i) => <path key={i} d={`M${34 + i * 5.33} 14h5.330L${20.7 + i * 14.67 + 0.01} 92H${6 + i * 14.67}Z`} fill={i === 2 ? c : b} strokeWidth="3" />)}</>,
  // Noh Dallae: a moon and a sprig of small flowers.
  act2: (a, b, c) => <><circle cx="54" cy="44" r="32" fill={c} /><path d="M20 92C34 74 44 62 46 34M38 66C52 66 60 60 66 50M32 76C24 70 20 64 18 54" fill="none" strokeWidth="6" />{[[46, 32], [68, 48], [18, 52]].map(([x, y]) => <g key={x}><path d={`M${x} ${y + 9}C${x - 15} ${y + 6} ${x - 15} ${y - 10} ${x - 5} ${y - 9}L${x} ${y - 14}L${x + 5} ${y - 9}C${x + 15} ${y - 10} ${x + 15} ${y + 6} ${x} ${y + 9}Z`} fill={b} strokeWidth="3.500" /></g>)}</>,
  // Slow Elevator: the doors, and a pick instead of the button.
  act3: (a, b, c) => <><path d="M14 12H70V90H14Z" fill={a} /><path d="M20 22H40V90H20ZM44 22H64V90H44Z" fill={c} /><path d="M34 40L28 48H34M50 48H56L50 56" fill="none" strokeWidth="3" /><path d="M70 40C80 34 94 38 92 48 90 58 84 66 80 68 75 64 68 52 70 40Z" fill="#ffd45c" /></>,
  // Paper Comet: a folded paper with three tails.
  act4: (a, b, c) => <><path d="M12 26L50 44M8 48L42 56M16 72L46 66" fill="none" stroke={a} strokeWidth="7" /><path d="M88 20L40 48 56 58Z" fill="#fff" /><path d="M88 20L56 58 62 84Z" fill={c} /><path d="M88 20L62 84 78 70Z" fill={b} /></>,
  // Pyo Sanho: a branch of coral with a bow tie.
  act5: (a, b, c) => <><path d="M50 74V24M50 58C34 56 28 44 28 26M50 48C66 46 72 36 72 20M28 40L14 32M72 34L86 28" fill="none" strokeWidth="19" /><path d="M50 74V24M50 58C34 56 28 44 28 26M50 48C66 46 72 36 72 20M28 40L14 32M72 34L86 28" fill="none" stroke="#ff8d72" strokeWidth="11" /><path d="M50 80L24 68V94ZM50 80L76 68V94Z" fill={c} /><circle cx="50" cy="80" r="6" fill={a} /></>,
};

/** The four trophies: each show has its own (trophy-art.ts). `shine`: a light crosses it (only the big one). */
export function Trophy({ show, shine = false, className = "h-24" }: { show: ShowId; shine?: boolean; className?: string }) {
  const id = useId();
  return <svg viewBox="0 0 120 170" aria-hidden="true" data-trophy={show} className={`w-auto overflow-visible ${className}`} dangerouslySetInnerHTML={{ __html: trophyArt(show, id, shine) }} />;
}

/** Beams of the stage that fall from the ceiling. Always from above, never around a centre. */
export const CeilingBeams = ({ colors, n = 5, className = "" }: { colors: readonly string[]; n?: number; className?: string }) => (
  <span aria-hidden="true" className={`pointer-events-none absolute inset-0 block overflow-hidden mix-blend-screen ${className}`}>
    {range(n).map((i) => <i key={i} className="ms-showbeam absolute top-[-4%] block h-[92%] w-[20%]" style={{ left: `${(i + 0.5) * (100 / n) - 10}%`, "--tilt": `${((n - 1) / 2 - i) * 7}deg`, animationDelay: `${-i * 1.3}s`, background: `linear-gradient(${colors[i % colors.length]}cc, transparent 88%)`, clipPath: "polygon(44% 0, 56% 0, 100% 100%, 0 100%)" } as CSSProperties} />)}
  </span>
);
/** Hearts that go up. */
export const HeartsUp = ({ n = 8, tones = ["#ff5fa2", "#ff9fc8", "#fff"], className = "" }: { n?: number; tones?: readonly string[]; className?: string }) => (
  <span aria-hidden="true" className={`pointer-events-none absolute block ${className}`}>
    {range(n).map((i) => <svg key={i} viewBox="-12 -12 24 24" className="ms-heartup absolute bottom-0 block w-5 lg:w-7" style={{ left: `${(i * 61.8 + 6) % 92}%`, animationDelay: `${(i * 0.37) % 2.6}s`, "--drift": `${((i * 37) % 50) - 25}px` } as CSSProperties}><path d="M0 9.500C-14 0 -10 -9.500 -4.500 -8.500 -2 -8 -0.500 -6 0 -4.500 0.500 -6 2 -8 4.500 -8.500 10 -9.500 14 0 0 9.500Z" fill={tones[i % tones.length]} stroke={INK} strokeWidth="1.800" /></svg>)}
  </span>
);

/** The four faces of the final pose, made of the ones each portrait already has. The wink is one eye of "happy" over "excited". */
export const POSE_MOOD: Record<Expression, Mood> = { smile: "happy", wink: "excited", serious: "normal", heart: "excited" };
/**
 * One of the seven doing a pose. The parent is a size container, like in `Person`. `hands`: the heart is made with the
 * hands too (there has to be room under her chin).
 */
export function PosePerson({ face, pose, hands = true, x = 50, y = 42, half = "24cqh", outfit, loose = false, move = "", className = "" }: { face: number; pose: Expression; hands?: boolean; x?: number; y?: number; half?: string; outfit?: Concept; loose?: boolean; move?: string; className?: string }) {
  const [fx, fy, chin] = FACE_BOX[face] ?? FACE_BOX[0], h = chin - fy, pc = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
  const eye = { maskImage: `linear-gradient(90deg, transparent ${pc(fx, 448)}, #000 ${pc(fx + h * 0.06, 448)}), linear-gradient(#000 ${pc(fy + h * 0.38, 608)}, transparent ${pc(fy + h * 0.45, 608)})`, maskComposite: "intersect" } as CSSProperties;
  const box = { left: `calc(${x}cqw - ${half} * ${(fx / h).toFixed(3)})`, top: `calc(${y}cqh - ${half} * ${(fy / h).toFixed(3)})`, width: `calc(${half} * ${(448 / h).toFixed(3)})`, aspectRatio: "448 / 608" }, skin = SKIN[face] ?? SKIN[0];
  return (
    <span className={`absolute inset-0 block ${move} ${className}`}>
      <Person face={face} outfit={outfit} expression={POSE_MOOD[pose]} x={x} y={y} half={half} loose />
      {/* eslint-disable-next-line @next/next/no-img-element -- one eye of the other expression, over the same picture */}
      {pose === "wink" ? <img src={expressionSrc(face, "happy")} alt="" draggable={false} className="absolute max-w-none" style={{ ...box, ...eye }} /> : null}
      {pose === "wink" ? <svg viewBox="0 0 40 40" className="ms-twinkle absolute" style={{ left: `calc(${x}cqw + ${half} * 1.15)`, top: `calc(${y}cqh - ${half} * 0.75)`, width: `calc(${half} * 0.6)` }}><path d={sparklePath(20, 20, 18)} fill="#ffe27a" stroke={INK} strokeWidth="2.600" /></svg> : null}
      {pose === "heart" && hands ? (
        <svg viewBox="-110 -60 220 170" className="absolute" style={{ left: `calc(${x}cqw - ${half} * 1.32)`, top: `calc(${y}cqh + ${half} * 1.06)`, width: `calc(${half} * 2.64)` }} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle r="54" cy="4" fill="#ff5fa2" opacity="0.35" className="ms-softlight" />
          {[1, -1].map((s) => <g key={s} transform={`scale(${s} 1)`}><path d="M-104 108L-44 34" stroke={INK} strokeWidth="38" /><path d="M-104 108L-44 34" stroke={skin} strokeWidth="29" /><path d="M-3 -14C-12 -42 -54 -38 -47 0 -43 18 -20 30 -3 42" stroke={INK} strokeWidth="26" /><path d="M-3 -14C-12 -42 -54 -38 -47 0 -43 18 -20 30 -3 42" stroke={skin} strokeWidth="17" /><path d="M-52 20L-44 34" stroke={skin} strokeWidth="24" /><path d="M-27 -33L-31 -24M-42 -24L-34 -20M-26 26L-34 21" stroke={INK} strokeWidth="3" opacity="0.6" /></g>)}
        </svg>
      ) : null}
      {loose ? null : <i className="absolute inset-x-0 bottom-0 block h-[8%] bg-[linear-gradient(transparent,rgba(12,5,34,0.45))]" />}
    </span>
  );
}

/** Position on the podium: a medal with the number, the same for the three. */
export const MEDAL: Record<number, [string, string]> = { 1: ["#ffd45c", "#e09a1c"], 2: ["#e6ebfa", "#9aa6cc"], 3: ["#ffbe8f", "#c9733f"] };
export const Medal = ({ place, className = "h-10 w-10" }: { place: number; className?: string }) => {
  const [a, b] = MEDAL[place] ?? MEDAL[3];
  return <svg viewBox="0 0 48 48" aria-hidden="true" className={className} strokeLinejoin="round"><path d="M12 2H22L27 18H18ZM36 2H26L21 18H30Z" fill="#e01b74" stroke={INK} strokeWidth="2.400" /><circle cx="24" cy="30" r="15.500" fill={a} stroke={INK} strokeWidth="3" /><path d="M24 14.500A15.500 15.500 0 0 1 24 45.500 24 24 0 0 0 24 14.500Z" fill={b} opacity="0.7" /><text x="24" y="37" textAnchor="middle" fontSize="19" fontWeight="900" fill={INK}>{place}</text></svg>;
};
