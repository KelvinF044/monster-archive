import * as m from "motion/react-m";
import type { CSSProperties, ReactNode } from "react";

import type { Concept } from "../../debut";
import { sparklePath } from "../../icons";
import { SPRING } from "../../motion-tokens";
import type { SigningCard, SigningTurn, Tone } from "../../promo";
import { INK, range, roll } from "../debut/night-parts";
import { PosePerson, smallBg } from "./promo-parts";

/** The people of the line, what they bring, how each member signs, and the album of the afternoon. */

export type FanId = "office" | "beanie" | "camera" | "dad" | "glasses" | "child" | "patches" | "phone" | "grandma" | "student" | "slim" | "elder";
/** Each picture: its size, the middle of the eyes and the chin (scripts/monster-stage-fans.py paints them). `size`: how big this person is beside the others. */
const FAN: Record<FanId, { w: number; h: number; x: number; y: number; chin: number; size?: number }> = {
  office: { w: 402, h: 586, x: 217, y: 140, chin: 212 }, beanie: { w: 448, h: 608, x: 226, y: 132, chin: 200 }, camera: { w: 431, h: 590, x: 231, y: 152, chin: 224 }, dad: { w: 535, h: 583, x: 260, y: 189, chin: 253 },
  glasses: { w: 448, h: 608, x: 224, y: 200, chin: 272 }, child: { w: 493, h: 608, x: 227, y: 314, chin: 408, size: 0.86 }, patches: { w: 472, h: 606, x: 243, y: 205, chin: 286, size: 1.04 }, phone: { w: 444, h: 591, x: 218, y: 214, chin: 288, size: 1.04 },
  grandma: { w: 448, h: 608, x: 224, y: 183, chin: 255, size: 0.95 }, student: { w: 448, h: 608, x: 232, y: 323, chin: 412, size: 1.12 }, slim: { w: 502, h: 602, x: 205, y: 143, chin: 238, size: 1.06 }, elder: { w: 448, h: 608, x: 215, y: 186, chin: 300, size: 1.1 },
};
const src = (id: FanId) => `/games/monster-stage/guests/fan-${id}.webp`;

/** Who can bring each request: alone, with a friend, or a child who always comes with a grown-up (the child is the last one of the pair). */
const WHO: Record<SigningCard, FanId[][]> = {
  first: [["beanie"], ["slim"]], poster: [["office"], ["phone"], ["camera"]], letter: [["elder"], ["dad"]], dance: [["glasses", "patches"], ["office", "camera"]], sister: [["glasses"], ["office"], ["patches"]], song: [["camera"], ["glasses"], ["phone"]],
  set: [["student"], ["beanie"], ["slim"]], concept: [["patches"]], teaser: [["beanie"], ["student"], ["slim"]], part: [["glasses", "child"], ["office", "child"]], street: [["office"], ["patches"], ["glasses"]], night: [["dad"], ["beanie"]], drawing: [["dad", "child"], ["elder", "child"]],
  dictionary: [["elder"], ["dad"]], badDay: [["beanie"], ["slim"], ["student"]], teacher: [["glasses"], ["office"], ["camera"]], grandma: [["grandma", "camera"], ["grandma", "glasses"]], friends: [["beanie", "student"], ["slim", "beanie"]], singer: [["beanie", "child"], ["student", "child"], ["slim", "child"]],
  train: [["phone"], ["camera"], ["patches"]], note: [["slim"], ["beanie"], ["student"]], show: [["phone"], ["office"], ["patches"]],
};
/** The five of today, trying not to see the same face twice in one line. */
export function castLine(cards: string[]): FanId[][] {
  const seen = new Set<FanId>();
  return cards.map((card) => {
    const list = WHO[card as SigningCard] ?? WHO.first, best = [...list].sort((a, b) => a.filter((f) => seen.has(f)).length - b.filter((f) => seen.has(f)).length)[0];
    best.forEach((f) => seen.add(f));
    return best;
  });
}

/** One of the line, measured by the head like `Person`. The parent is a size container; `half` is any CSS length. */
export function FanArt({ id, x, y, half, foot, className = "", move = "", style }: { id: FanId; x: number; y: number; half: string; /** The picture has to reach this height (percent of the box): whoever is shorter stands a little lower. */ foot?: number; className?: string; move?: string; style?: CSSProperties }) {
  const f = FAN[id], k = 1 / (f.chin - f.y), size = f.size ?? 1, top = `calc(${y}cqh - var(--h) * ${(f.y * k).toFixed(3)})`;
  return (
    <span className={`absolute block ${className}`} style={{ "--h": `calc(${half} * ${size})`, width: `calc(var(--h) * ${(f.w * k).toFixed(3)})`, aspectRatio: `${f.w} / ${f.h}`, left: `calc(${x}cqw - var(--h) * ${(f.x * k).toFixed(3)})`, top: foot ? `max(${top}, calc(${foot}cqh - var(--h) * ${(f.h * k).toFixed(3)}))` : top, ...style } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small cutout, already in its size */}
      <img src={src(id)} alt="" draggable={false} className={`block h-full w-full max-w-none ${move}`} />
    </span>
  );
}
/** A small round face of whoever came: the bubble and the place in the line. */
export const FanFace = ({ who, className = "" }: { who: FanId[]; className?: string }) => { const id = who[who.length - 1]; return (
  <span aria-hidden="true" className={`relative block shrink-0 overflow-hidden rounded-full border-[3px] border-[#160c28] bg-[linear-gradient(#ffd9a8,#f39ac0)] [container-type:size] ${className}`}>
    {who.length > 1 ? <><FanArt id={who[0]} x={34} y={42} half="20cqh" /><FanArt id={id} x={67} y={58} half="20cqh" /></> : <FanArt id={id} x={50} y={46} half="27cqh" />}
  </span>
); };

/** What each one puts on the table. Always drawn in a 64 x 64 box with ink lines. */
const album = (x: number, y: number, tone: string, r = 0) => <g transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-15" y="-15" width="30" height="30" rx="3" fill={tone} /><path d={sparklePath(0, 0, 11, 0.28)} fill="#fff" strokeWidth="1.800" /></g>;
const paper = (fill = "#fffaf0") => <path d="M14 9H50V55H14Z" fill={fill} />;
const THING: Record<SigningCard, ReactNode> = {
  first: album(32, 32, "#ff6fb0", -8),
  poster: <><path d="M12 7H52V57H12Z" fill="#7a4fe0" /><path d="M16 11H48V44H16Z" fill="#ffd6ea" /><path d={sparklePath(32, 28, 14, 0.28)} fill="#ff5fa2" /><path d="M20 50H44" stroke="#fff" strokeWidth="4" /></>,
  letter: <><path d="M6 16H58V50H6Z" fill="#fff1d6" /><path d="M6 16L32 37 58 16M6 50L25 32M58 50L39 32" fill="none" /><path d="M32 42C22 36 26 28 32 33 38 28 42 36 32 42Z" fill="#ff5fa2" /></>,
  dance: <><path d="M8 44C16 44 20 30 28 28L38 38C46 42 56 42 57 50H8Z" fill="#58c4ff" /><path d="M8 50H57V55H8Z" fill="#fff" /><path d="M27 34L33 30M31 38L37 34" /><path d="M44 8V22M44 8L56 5V18" fill="none" /><circle cx="40" cy="23" r="4" fill="#ff5fa2" /><circle cx="52" cy="19" r="4" fill="#ff5fa2" /></>,
  sister: <>{album(24, 25, "#58c4ff", -10)}{album(41, 40, "#ff6fb0", 7)}</>,
  song: <><path d="M12 40V32C12 6 52 6 52 32V40" fill="none" strokeWidth="9" /><path d="M12 40V32C12 6 52 6 52 32V40" fill="none" stroke="#ffe27a" strokeWidth="4" /><rect x="5" y="34" width="14" height="21" rx="6" fill="#ff5fa2" /><rect x="45" y="34" width="14" height="21" rx="6" fill="#ff5fa2" /></>,
  set: <><path d="M8 26H56V54H8Z" fill="#3b2a66" /><path d="M8 26L6 16 53 7 56 17Z" fill="#fff" /><path d="M17 14L22 23M29 12L34 21M41 9L46 19" strokeWidth="5" /><path d="M16 36H48M16 44H36" stroke="#fff" strokeWidth="3" /></>,
  concept: <><path d="M22 10L8 20 12 34 18 31V55H46V31L52 34 56 20 42 10C38 17 26 17 22 10Z" fill="#9a7bf0" /><path d="M32 17V55" /><path d="M22 10L32 24 42 10" fill="#fff" /><path d={sparklePath(25, 38, 5, 0.4)} fill="#ffe27a" strokeWidth="1.500" /></>,
  teaser: <><path d="M14 7H52V57H14Z" fill="#23b26d" /><path d="M20 7V57" /><path d="M27 18H45V31H27Z" fill="#fff" /><path d="M31 25H41" /><path d="M9 14H18M9 24H18M9 34H18M9 44H18" stroke="#fff" strokeWidth="4" /></>,
  part: <><rect x="26" y="6" width="14" height="30" rx="7" fill="#ff9fc8" /><path d="M29 12H37M29 18H37M29 24H37" /><path d="M29 36H37L35 58H31Z" fill="#ff5fa2" /></>,
  street: <><path d="M12 24H52L47 56H17Z" fill="#fff" /><path d="M14 34H50L49 42H15Z" fill="#ff5fa2" /><path d="M10 24C10 10 24 14 26 11 32 5 40 9 42 13 52 11 56 20 54 24Z" fill="#ffcf7a" /></>,
  night: <><path d="M6 40C4 22 18 14 32 14S60 22 58 40C58 50 6 50 6 40Z" fill="#e8a552" /><path d="M20 20L25 32M31 17L35 30M43 19L47 31" stroke="#fff1d6" strokeWidth="4" /></>,
  drawing: <>{paper()}<path d="M20 47H44" stroke="#9a7bf0" strokeWidth="3" /><circle cx="32" cy="24" r="6" fill="#ffd0a8" strokeWidth="2" /><path d="M32 30L24 44H40Z" fill="#9a7bf0" strokeWidth="2" /><path d="M46 60L58 40" stroke="#7a4fe0" strokeWidth="6" /></>,
  dictionary: <><path d="M10 12C18 8 26 10 32 14 38 10 46 8 54 12V52C46 48 38 50 32 54 26 50 18 48 10 52Z" fill="#fffaf0" /><path d="M32 14V54" /><path d="M16 22H26M16 30H26M38 22H48M38 30H48M38 38H46" stroke="#a78fc4" /></>,
  badDay: <><path d="M22 4L32 18 42 4" fill="none" stroke="#7a4fe0" strokeWidth="5" /><rect x="15" y="17" width="34" height="41" rx="4" fill="#fff" /><path d="M15 21Q15 17 19 17H45Q49 17 49 21V27H15Z" fill="#58c4ff" /><circle cx="32" cy="38" r="6" fill="#ffd0a8" /><path d="M23 52H41" /></>,
  teacher: <>{paper()}<path d="M19 20H45M19 28H45M19 36H45" stroke="#b9a5d6" strokeWidth="1.800" /><path d="M26 34V20L39 17V31" fill="none" /><circle cx="23.500" cy="34" r="3.500" fill="#ff5fa2" /><circle cx="36.500" cy="31" r="3.500" fill="#ff5fa2" /></>,
  grandma: <><path d="M8 34C20 24 44 24 56 34L50 58H14Z" fill="#ff9fc8" /><path d="M16 32C14 12 50 12 48 32" fill="none" strokeWidth="4" /><circle cx="24" cy="44" r="3" fill="#fff" /><circle cx="38" cy="42" r="3" fill="#fff" /><circle cx="32" cy="51" r="3" fill="#fff" /></>,
  friends: <><path d="M10 12H46V46H10Z" fill="#fff" transform="rotate(-6 28 29)" /><path d="M14 16H42V36H14Z" fill="#8fd6ff" transform="rotate(-6 28 29)" /><circle cx="23" cy="29" r="5" fill="#ffd0a8" /><circle cx="33" cy="28" r="5" fill="#d99a6c" /><path d="M40 58L56 34" stroke="#ff5fa2" strokeWidth="6" /></>,
  singer: <><path d="M20 36L42 14" strokeWidth="14" /><path d="M20 36L42 14" stroke="#9a7bf0" strokeWidth="8" /><circle cx="44" cy="17" r="11" fill="#ffe27a" /><path d="M37 11L52 23M36 19L45 27" strokeWidth="1.800" /><path d="M18 38C8 46 22 52 14 59" fill="none" /></>,
  train: <><path d="M16 24C16 6 48 6 48 24V54H16Z" fill="#ff8f4a" /><path d="M22 34H42V50H22Z" fill="#ffc83d" /><path d="M25 12C25 4 39 4 39 12M28 40H36" fill="none" /><path d="M16 30H9V48H16M48 30H55V48H48" fill="#e0662a" /></>,
  note: <><path d="M12 14H52V50H12Z" fill="#ffe27a" transform="rotate(4 32 32)" /><path d="M20 25H44M20 33H44M20 41H34" transform="rotate(4 32 32)" stroke="#a3145c" /></>,
  show: <><path d="M10 44L44 10 54 20 20 54Z" fill="#ff9fc8" /><ellipse cx="49" cy="15" rx="7" ry="7" fill="#fff" /><path d="M46 15C46 12 51 11 51 15" fill="none" strokeWidth="2" /><path d="M24 30L34 40" stroke="#ffe27a" strokeWidth="6" /></>,
};
export const Thing = ({ card, className = "" }: { card: string; className?: string }) => <svg viewBox="0 0 64 64" aria-hidden="true" className={className} stroke={INK} strokeWidth="2.600" strokeLinejoin="round" strokeLinecap="round">{THING[card as SigningCard] ?? THING.first}</svg>;

/** Each of the seven has her own signature, always the same: a few loops, a long line under them and a little mark. */
export function Autograph({ who, tone = "#7a2ad0", still = false, className = "" }: { who: string; tone?: string; /** It is already dry. */ still?: boolean; className?: string }) {
  const seed = [...who].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7), r = (k: number) => roll(seed, k);
  // A big first letter, then four strokes: a tall loop, a round one, a hump, a tail under the line, a quick wave.
  const first = ["M10 14C26 4 34 20 20 26 38 24 36 46 12 44c10 3 14 0 18 -4", "M30 12C10 6 4 28 14 30 30 32 24 50 8 42c12 6 20 4 26 -2", "M8 44C14 30 20 8 26 8 30 14 28 34 32 42M12 30c8 -4 14 -4 24 -2 -2 8 0 12 6 14", "M10 10C12 24 10 36 8 44M8 28C18 6 40 10 28 26 24 32 14 32 14 30c10 2 14 12 22 12"][seed % 4];
  const part = ["c7 -8 13 -34 7 -34s-8 28 5 34", "c8 -3 11 -15 4 -15s-7 14 7 15", "c1 -15 9 -15 9 0c1 -15 9 -15 9 0", "c9 -16 12 -14 9 4s-15 14 -8 4 9 -8 12 -8", "c4 -14 6 2 9 -2s5 -10 8 2"];
  const d = first + range(4).map((i) => part[(Math.floor(r(i + 5) * 5) + i) % 5]).join("");
  const mark = seed % 3;
  return (
    <svg viewBox="0 0 128 64" aria-hidden="true" className={className} fill="none" stroke={tone} strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} className={still ? "" : "ms-sign"} style={{ "--len": 520 } as CSSProperties} />
      <path d={`M14 56C44 ${(46 + r(9) * 6).toFixed(0)} 78 58 106 ${(47 + r(8) * 6).toFixed(0)}`} className={still ? "" : "ms-sign"} style={{ "--len": 100, animationDelay: "0.9s" } as CSSProperties} />
      <path d={mark === 0 ? "M116 26C106 19 110 11 116 16 122 11 126 19 116 26Z" : mark === 1 ? sparklePath(116, 18, 9, 0.35) : "M110 20q3-6 6 0t6 0M112 10v1M120 10v1"} className={still ? "" : "ms-sign"} style={{ "--len": 70, animationDelay: "1.1s" } as CSSProperties} />
    </svg>
  );
}

/** How each kind of answer looks. */
export const TONE_LOOK: Record<Tone, { a: string; b: string; icon: ReactNode }> = {
  playful: { a: "#ffd23d", b: "#fff3c4", icon: <><circle cx="16" cy="16" r="12.500" fill="#ffd23d" /><path d="M10 12.500Q12 10 14 12.500M20 12.500H22.500M10 18.500Q16 26 22 18.500Z" fill="#fff" /></> },
  warm: { a: "#ff8fbd", b: "#ffe3ef", icon: <path d="M16 27C-1 15 5 3 11.500 5 14 5.700 15.500 8 16 9.500 16.500 8 18 5.700 20.500 5 27 3 33 15 16 27Z" fill="#ff5fa2" /> },
  honest: { a: "#7cc8ff", b: "#dff2ff", icon: <><path d="M4 6H28V22H17L10 28V22H4Z" fill="#58c4ff" /><path d="M10 14L14 18 22 10.500" fill="none" stroke="#fff" strokeWidth="3.200" /></> },
  proud: { a: "#b79bff", b: "#ebe2ff", icon: <path d={sparklePath(16, 16, 15, 0.3)} fill="#9a7bf0" /> },
};
export const ToneIcon = ({ tone, className = "" }: { tone: Tone; className?: string }) => <svg viewBox="0 0 32 32" aria-hidden="true" className={className} stroke={INK} strokeWidth="2.200" strokeLinejoin="round" strokeLinecap="round">{TONE_LOOK[tone].icon}</svg>;

/** One memory of the afternoon: she and what the fan brought, signed. Without `turn`, a place that is still waiting in the album. */
export function Polaroid({ turn, i, face, name, outfit, still = true, className = "" }: { turn?: Pick<SigningTurn, "card" | "who" | "fit">; i: number; face?: number; name?: string; outfit?: Concept; still?: boolean; className?: string }) {
  const tilt = [-4, 3, -2, 4, -3][i % 5];
  if (!turn || face === undefined) return <span aria-hidden="true" className={`grid aspect-[4/5] place-items-center rounded-md border-2 border-dashed border-[#b79fce] bg-white/50 font-display text-xl text-[#8d74a8] ${className}`} style={{ rotate: `${tilt / 2}deg` }}>{i + 1}</span>;
  return (
    <m.span initial={still ? false : { scale: 1.7, opacity: 0, rotate: tilt * 5 }} animate={{ scale: 1, opacity: 1, rotate: tilt, transition: SPRING.pop }} className={`relative block aspect-[4/5] rounded-md border-2 border-[#160c28] bg-white p-[5%] shadow-[0_0.3rem_0.6rem_rgba(40,10,60,0.35)] ${className}`}>
      <span className="relative block h-[66%] overflow-hidden rounded-sm bg-cover [container-type:size]" style={{ backgroundImage: `url(${smallBg("signing")})`, backgroundPosition: "12% 40%" }}><PosePerson face={face} outfit={outfit} pose={turn.fit ? "heart" : "smile"} hands={false} x={42} y={48} half="27cqh" loose /><Thing card={turn.card} className="absolute bottom-[-3%] right-[1%] w-[42cqw] rotate-6" /></span>
      <Autograph who={turn.who} still={still} className="mx-auto h-[30%] w-full" />
      {turn.fit ? <svg viewBox="-12 -12 24 24" aria-hidden="true" className="absolute -right-[9%] -top-[7%] w-[30%]"><path d="M0 9.500C-14 0 -10 -9.500 -4.500 -8.500 -2 -8 -0.500 -6 0 -4.500 0.500 -6 2 -8 4.500 -8.500 10 -9.500 14 0 0 9.500Z" fill="#ff3f8e" stroke={INK} strokeWidth="1.800" /></svg> : null}
      {name ? <span className="sr-only">{name}</span> : null}
    </m.span>
  );
}

/** Crates of records in front of everything: the bookstore continues on this side of the table. Drawn in the pixels of the painting. */
export const Crates = () => (
  <svg viewBox="0 0 470 190" className="absolute bottom-0 left-0 w-[35%]" preserveAspectRatio="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" style={{ height: "24.700%" }}>
    {[0, 232].map((x, k) => <g key={x} transform={`translate(${x} ${k * 8})`}>
      {range(13).map((i) => <path key={i} d={`M${12 + i * 16} ${22 - ((i * 7) % 5) * 3}l15 4v60h-15Z`} fill={["#ff8fbd", "#8f7ae0", "#58c4ff", "#ffd23d", "#5fd6a0", "#fff1e0"][(i * 5 + k * 2) % 6]} />)}
      <path d="M2 52H228L222 200H8Z" fill="#a4623f" /><path d="M2 52H228L227 74H3Z" fill="#c98152" /><path d="M7 116H223M8 158H222" stroke="#7c4329" /><path d="M88 92H142Q148 92 148 98T142 104H88Q82 104 82 98T88 92Z" fill="#5c2f1f" />
    </g>)}
  </svg>
);
