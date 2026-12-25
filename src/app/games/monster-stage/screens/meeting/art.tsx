import type { ReactNode } from "react";

import { HORN_STAR } from "../../agency/fans";
import type { MeetingCopy } from "../../content/meeting-copy";
import { sparklePath } from "../../icons";
import type { Hall, Letter, MeetingGame, MeetingGift, MeetingPiece, MeetingSong, Move } from "../../meeting";
import { INK, range } from "../debut/night-parts";

/** Drawings of the choices of the meeting: the same ones in the planner, on the big screen of the hall and in the result. */
const L = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const HEART = "M0 9.5C-14 0 -10 -9.5 -4.5 -8.5 -2 -8 -.5 -6 0 -4.5 .5 -6 2 -8 4.500 -8.500 10 -9.500 14 0 0 9.500Z";
const Heart = ({ x, y, s, c = "#ff3f8e", cls }: { x: number; y: number; s: number; c?: string; cls?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path className={cls} style={{ transformBox: "fill-box", transformOrigin: "center" }} d={HEART} fill={c} stroke={INK} strokeWidth={3.4 / s} strokeLinejoin="round" /></g>;

const SEATS: Record<Hall, { rows: number; cols: number; r: number }> = { small: { rows: 3, cols: 8, r: 5 }, medium: { rows: 4, cols: 13, r: 3.6 }, large: { rows: 6, cols: 18, r: 2.7 } };
/** The hall from above: the stage and the seats, taken as far as the forecast says. */
export function HallMap({ hall, full, className = "" }: { hall: Hall; full: number; className?: string }) {
  const { rows, cols, r } = SEATS[hall], total = rows * cols, came = Math.round(full * total);
  return (
    <svg viewBox="0 0 140 78" aria-hidden="true" className={className}>
      <path d="M6 72V26C6 12 30 4 70 4S134 12 134 26V72Z" fill="#4a2a7c" {...L} /><path d={hall === "small" ? "M38 8H102V22Q70 32 38 22Z" : hall === "medium" ? "M30 8H110V20Q70 30 30 20Z" : "M22 9H118V18H84V27H56V18H22Z"} fill="#ff8fc0" {...L} strokeWidth={3} /><path d="M52 14H88" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      {range(total).map((i) => { const row = Math.floor(i / cols), k = (i % cols) - (cols - 1) / 2, x = 70 + (k * 116) / cols, y = 36 + (row * 32) / (rows - 0.4) + (k * k * 11) / (cols * cols) * -1.6 + 2; return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r} fill={i < came ? "#ffe27a" : "#6b4a9e"} stroke={i < came ? "#160c28" : "none"} strokeWidth="1.1" />; })}
    </svg>
  );
}

const MOVE_ART: Record<Move, ReactNode> = {
  left: <path d="M4-20L-20 0 4 20V9H22V-9H4Z" fill="#fff" {...L} strokeWidth={5} />,
  right: <path d="M-4-20L20 0-4 20V9H-22V-9H-4Z" fill="#fff" {...L} strokeWidth={5} />,
  spin: <><path d="M15-13A20 20 0 1 0 20 5" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" /><path d="M8-25L24-9 4-4Z" fill="#fff" {...L} strokeWidth={5} /><path d="M15-13A20 20 0 1 0 20 5" fill="none" stroke="#fff" strokeWidth="6.500" strokeLinecap="round" /></>,
  hands: <>{[-1, 1].map((k) => <g key={k} transform={`translate(${k * 12} 0) scale(${k} 1) rotate(14)`}><path d="M-9 20C-13 10-13 2-11-6L-8-20C-7-25-2-24-2-19L-2-10 1-22C2-27 7-26 6-21L5-8C12-14 16-8 11-2L6 10V20Z" fill="#fff" {...L} strokeWidth={4.500} /></g>)}</>,
};
const SONG: Record<MeetingSong, ReactNode> = {
  single: <><circle cx="60" cy="45" r="36" fill="#241545" {...L} /><g fill="none" stroke="#fff" strokeWidth="2" opacity="0.35"><circle cx="60" cy="45" r="28" /><circle cx="60" cy="45" r="22" /></g><circle cx="60" cy="45" r="14" fill="#ff5fa2" {...L} strokeWidth={3} /><path d={HORN_STAR} transform="translate(60 46)" fill="#fff" /><path d="M36 28C42 20 50 15 58 15" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" /><path className="ms-twinkle" d={sparklePath(103, 20, 11)} fill="#ffe27a" {...L} strokeWidth={3} /><path className="ms-twinkle" style={{ animationDelay: "-1.4s" }} d={sparklePath(17, 72, 8)} fill="#8fd3ff" {...L} strokeWidth={3} /></>,
  bside: <>{[[30, 8, "#8fd3ff"], [60, 0, "#ffe27a"], [90, 8, "#ff8fc0"]].map(([x, y, c], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${(i - 1) * 9} 0 80)`}><path d="M-6 40H6L4 82H-4Z" fill="#3a2a6a" {...L} strokeWidth={3} /><rect x="-12" y="12" width="24" height="31" rx="12" fill={c as string} {...L} /><path d="M-12 24H12M-12 32H12" stroke={INK} strokeWidth="2" opacity="0.6" /><path d="M-6 18C-7 21-7 24-7 27" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>)}</>,
  together: <><g transform="rotate(-24 40 54)"><path d="M33 50H47L44 88H36Z" fill="#3a2a6a" {...L} strokeWidth={3} /><rect x="27" y="14" width="26" height="38" rx="13" fill="#ff8fc0" {...L} /><path d="M27 30H53M27 39H53" stroke={INK} strokeWidth="2.500" opacity="0.6" /></g>{[[70, 60, 1.25, "#ffe27a"], [98, 46, 1.6, "#ff5fa2"], [76, 24, 1.05, "#8fd3ff"], [108, 14, 0.95, "#c9a6ff"]].map(([x, y, s, c], i) => <Heart key={i} x={+x} y={+y} s={+s} c={c as string} cls="ms-nextdot" />)}</>,
};
const GAME: Record<MeetingGame, ReactNode> = {
  quiz: <>{[["#8fd3ff", -16, 32], ["#ffe27a", 12, 84]].map(([c, r, x], i) => <rect key={i} x={+x - 22} y="16" width="46" height="60" rx="7" fill={c as string} {...L} transform={`rotate(${r} ${x} 60)`} />)}<rect x="35" y="7" width="50" height="70" rx="8" fill="#fff" {...L} /><path d="M49 31C49 17 72 17 72 31 72 41 60 41 60 52" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" /><path d="M49 31C49 17 72 17 72 31 72 41 60 41 60 52" fill="none" stroke="#e01b74" strokeWidth="6.500" strokeLinecap="round" /><circle cx="60" cy="65" r="6" fill="#e01b74" stroke={INK} strokeWidth="3" /></>,
  steps: <>{([["left", 24, 26, "#ff5fa2"], ["spin", 60, 56, "#ffd23d"], ["right", 96, 26, "#46b8ff"]] as const).map(([mv, x, y, c]) => <g key={mv} transform={`translate(${x} ${y})`}><circle r="22" fill={c} {...L} /><g transform="scale(0.62)">{MOVE_ART[mv as Move]}</g></g>)}<path d="M40 38L46 42M74 42L80 38" stroke={INK} strokeWidth="5" strokeLinecap="round" /></>,
};
const LETTER: Record<Letter, ReactNode> = {
  thanks: <><path d="M16 34L60 6 104 34V82H16Z" fill="#ffb3d4" {...L} /><path d="M26 30H94V66L60 78 26 66Z" fill="#fffaf0" {...L} strokeWidth={3} /><Heart x={60} y={46} s={1.35} /><path d="M16 36L56 62Q60 65 64 62L104 36V82H16Z" fill="#ff8fc0" {...L} /></>,
  road: <><path d="M20 8H100V80H20Z" fill="#fffaf0" {...L} transform="rotate(-4 60 45)" /><path d="M34 70C64 70 32 46 60 44S70 22 88 22" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" /><path d="M34 70C64 70 32 46 60 44S70 22 88 22" fill="none" stroke="#b99bff" strokeWidth="6.500" strokeLinecap="round" /><path d="M34 71 34 70" stroke="#ffe27a" strokeWidth="7" strokeLinecap="round" /><Heart x={90} y={18} s={0.95} /></>,
  next: <><path d="M10 48L108 10 76 80 56 58Z" fill="#fff" {...L} /><path d="M108 10L56 58 58 78 68 68Z" fill="#c9a6ff" {...L} strokeWidth={3} /><path d="M10 48L108 10 56 58Z" fill="#8fd3ff" {...L} strokeWidth={3} /><path d="M10 74C20 66 30 70 38 64M22 86C28 80 36 82 42 78" fill="none" stroke="#ff5fa2" strokeWidth="4" strokeLinecap="round" strokeDasharray="7 7" /></>,
};
export const MOVE_TONE: Record<Move, [a: string, b: string]> = { left: ["#ff5fa2", "#c4125f"], right: ["#46b8ff", "#1565b8"], spin: ["#ffd23d", "#c98406"], hands: ["#a57bff", "#6a35d6"] };
export const MoveArt = ({ move, className = "" }: { move: Move; className?: string }) => <svg viewBox="-32 -30 64 60" aria-hidden="true" className={`overflow-visible ${className}`}>{MOVE_ART[move]}</svg>;

const Art = ({ children, className = "" }: { children: ReactNode; className?: string }) => <svg viewBox="0 0 120 90" aria-hidden="true" className={`overflow-visible ${className}`}>{children}</svg>;
export const SongArt = ({ song, className }: { song: MeetingSong; className?: string }) => <Art className={className}>{SONG[song]}</Art>;
export const GameArt = ({ game, className }: { game: MeetingGame; className?: string }) => <Art className={className}>{GAME[game]}</Art>;
export const LetterArt = ({ letter, className }: { letter: Letter; className?: string }) => <Art className={className}>{LETTER[letter]}</Art>;
/** The five pieces of the result. */
export function PieceArt({ piece, plan, className }: { piece: MeetingPiece; plan: { song: MeetingSong; game: MeetingGame; letter: Letter }; className?: string }) {
  if (piece === "song") return <SongArt song={plan.song} className={className} />;
  if (piece === "game") return <GameArt game={plan.game} className={className} />;
  if (piece === "letter") return <LetterArt letter={plan.letter} className={className} />;
  if (piece === "house") return <Art className={className}>{[[24, "#8fd3ff"], [60, "#ffe27a"], [96, "#ff8fc0"]].map(([x, c], i) => <g key={i}><path d={`M${+x - 18} 86V50C${+x - 18} 38 ${+x + 18} 38 ${+x + 18} 50V86Z`} fill="#2a2350" {...L} /><circle cx={x} cy={i === 1 ? 24 : 30} r="14" fill={c as string} {...L} /></g>)}</Art>;
  return <Art className={className}><Heart x={42} y={48} s={2.6} c="#a57bff" /><Heart x={78} y={42} s={2.6} /></Art>;
}

const GIFTS = ["fans", "hype", "harmony", "mood", "energy"] as const;
const num = (n: number, locale: string) => `${n < 0 ? "−" : "+"}${Math.abs(n).toLocaleString(locale)}`;
/** What a choice gives and takes, one small tag for each. */
export function Gifts({ gift, c, locale, dark = false, className = "" }: { gift: MeetingGift; c: MeetingCopy["plan"]["gifts"]; locale: string; dark?: boolean; className?: string }) {
  return (
    <span className={`flex flex-wrap gap-1 ${className}`}>
      {GIFTS.filter((k) => Math.round(gift[k]) !== 0).map((k) => <span key={k} className={`whitespace-nowrap rounded-full border-2 px-1.5 text-xs font-extrabold leading-[1.45] tabular-nums lg:px-2 lg:text-[0.95rem] ${gift[k] < 0 ? "border-[#8a6fc0] bg-[#ece4fb] text-[#4b2f86]" : dark ? "border-[#160c28] bg-[#ffe27a] text-[#3a2400]" : "border-[#2f9a66] bg-[#dcf7e6] text-[#0d5a35]"}`}>{num(Math.round(gift[k]), locale)} {c[k]}</span>)}
    </span>
  );
}
