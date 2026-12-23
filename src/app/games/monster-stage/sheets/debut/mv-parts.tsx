import type { CSSProperties } from "react";

import type { Concept } from "../../debut";
import type { GameState } from "../../engine";
import type { Expression } from "../../expressions";
import { faceOf } from "../../face";
import { FILM_LOOK, SET_LIGHT } from "../../mv/scene/look";
import type { Camera, MvScene, MvSet } from "../../mv";
import Person from "../road/person";

/** Pieces that the four steps of the video share: a scene in small, its energy, the camera, and the director. */
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const INK = "#160c28";
/** A scene while it is being decided: anything may be missing. */
export type Draft = Partial<MvScene>;
export const smallSet = (set: MvSet) => `/games/monster-stage/mv/s/${set}.webp`;
const MOVE: Record<Camera, string> = { push: "ms-lens-push", track: "ms-lens-track", orbit: "ms-lens-orbit" };
/** Where the faces are on a small picture: x, y, half of the face (cqh). */
const FACES: Record<number, [x: number, y: number, half: number][]> = {
  1: [[50, 48, 20]], 2: [[35, 52, 17], [67, 46, 15]], 3: [[50, 56, 16], [23, 45, 13], [77, 45, 13]],
  7: [[50, 64, 13], [27, 62, 12], [73, 62, 12], [38, 38, 9.500], [62, 38, 9.500], [12, 42, 9.500], [88, 42, 9.500]],
};

/** One scene as a picture that moves: the place, the people in it, and the camera. */
export function SceneThumb({ game, scene, concept, live = true, face, className = "" }: { game: GameState; scene: Draft; concept: Concept; live?: boolean; /** The face she made in the take. */ face?: Expression; className?: string }) {
  const { set, camera } = scene, cast = (scene.cast ?? []).flatMap((id) => game.trainees.find((t) => t.id === id) ?? []), at = FACES[cast.length] ?? FACES[7], move = live && camera ? MOVE[camera] : "", film = FILM_LOOK[concept];
  return (
    <span aria-hidden="true" className={`absolute inset-0 block overflow-hidden bg-[#2a1b48] [container-type:size] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small picture of the game */}
      {set ? <img src={smallSet(set)} alt="" draggable={false} className={`absolute inset-0 h-full w-full object-cover ${move}`} /> : <Empty />}
      {set ? <i className="absolute inset-0" style={{ background: `radial-gradient(70% 60% at 50% 46%, ${SET_LIGHT[set].glow}66, transparent), linear-gradient(transparent 45%, ${SET_LIGHT[set].ink}cc)` }} /> : null}
      <span className={`absolute inset-0 block ${move ? `${move}-in` : ""}`}>
        {cast.map((t, i) => ({ t, i })).reverse().map(({ t, i }) => { const [x, y, half] = at[i] ?? at[0]; return <Person key={t.id} face={faceOf(t.look)} outfit={concept} expression={i === 0 && face ? face : i % 2 ? "happy" : "normal"} x={x} y={y} half={`${half}cqh`} className={i && cast.length > 1 ? "brightness-90" : ""} />; })}
      </span>
      {set ? <i className="absolute inset-0 mix-blend-soft-light" style={{ background: `linear-gradient(120deg, ${film.light}88, transparent 50%, ${film.shade}aa)` }} /> : null}
    </span>
  );
}
/** Nobody chose anything yet: the pencil of the storyboard. */
const Empty = () => <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none" stroke="#bfa9ea" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round"><path d="M0 0H160V90H0Z" fill="#3b2a66" stroke="none" /><path d="M10 74H150M22 74L56 48H104L138 74" strokeDasharray="5 6" /><path d="M70 40c0-14 20-14 20 0 0 12-20 12-20 0ZM62 74c0-16 8-20 18-20s18 4 18 20" fill="#4a3680" /><path d="M118 14h24v14h-24ZM118 18h24" /></svg>;

const HEAT = ["#6fd3ff", "#ffc83d", "#ff5f7a"];
/** Energy, 1 to 3: bars of a meter, so it never depends on the colour alone. */
export const EnergyBars = ({ level, className = "h-6 w-7", dim = false }: { level: number; className?: string; dim?: boolean }) => (
  <svg viewBox="0 0 34 28" aria-hidden="true" className={className}>{range(3).map((i) => <rect key={i} x={2 + i * 11} y={18 - i * 7.500} width="8" height={8 + i * 7.500} rx="2.500" fill={i < level ? HEAT[level - 1] : dim ? "#ffffff33" : "#4a3a70"} stroke={INK} strokeWidth="2.200" />)}</svg>
);
export const energyColor = (level: number) => HEAT[level - 1];

/** The three moves, drawn from above: the camera, its rail and the people. */
export function CameraArt({ camera, on, className = "" }: { camera: Camera; on: boolean; className?: string }) {
  const cam = <g><path d="M-9 -7H7V7H-9Z" fill="#ffe27a" stroke={INK} strokeWidth="3" /><path d="M7 -4L14 -7V7L7 4Z" fill="#ffe27a" stroke={INK} strokeWidth="3" /></g>;
  return (
    <svg viewBox="0 0 100 64" aria-hidden="true" className={className} strokeLinejoin="round" strokeLinecap="round">
      <g fill="none" stroke={INK} strokeWidth="9">{camera === "push" ? <path d="M50 62V34" /> : camera === "track" ? <path d="M10 48H90" /> : <path d="M14 26A36 30 0 0 0 86 26" />}</g>
      <g fill="none" stroke="#cdb8ff" strokeWidth="3.500" strokeDasharray="2 6">{camera === "push" ? <path d="M50 62V34" /> : camera === "track" ? <path d="M10 48H90" /> : <path d="M14 26A36 30 0 0 0 86 26" />}</g>
      {[34, 50, 66].map((x) => <g key={x}><circle cx={x} cy="16" r="7" fill="#ff8fc0" stroke={INK} strokeWidth="3" /></g>)}
      {camera === "push" ? <g transform="translate(50 50) rotate(-90)">{on ? <g><animateTransform attributeName="transform" type="translate" values="-8 0;12 0;-8 0" dur="3s" repeatCount="indefinite" />{cam}</g> : cam}</g>
        : camera === "track" ? <g transform="translate(50 48)">{on ? <g><animateTransform attributeName="transform" type="translate" values="-30 0;30 0;-30 0" dur="3.4s" repeatCount="indefinite" /><g transform="rotate(-90)">{cam}</g></g> : <g transform="rotate(-90)">{cam}</g>}</g>
          : <g>{on ? <animateTransform attributeName="transform" type="rotate" values="62 50 20;-62 50 20;62 50 20" dur="3.8s" repeatCount="indefinite" /> : null}<g transform="translate(50 54) rotate(-90)">{cam}</g></g>}
    </svg>
  );
}

/**
 * Tak Nari, the director: short hair with a white streak, headphones and a cardboard tube. `low`: she put the tube down, and
 * that only happens when she loves it.
 */
export function Director({ low = false, talk = false, className = "", style }: { low?: boolean; talk?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 240 260" aria-hidden="true" className={className} style={style} strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth="5">
      {/* Jacket with many pockets, and a scarf. */}
      <path d="M22 262C22 206 58 184 96 178H146C186 184 220 206 220 262Z" fill="#2f7d74" /><path d="M96 178L120 214 146 178 156 192 128 262H112L84 192Z" fill="#f6ecd9" /><path d="M52 222H86V250H52ZM158 222H192V250H158Z" fill="#256a62" /><path d="M52 230H86M158 230H192" fill="none" />
      <path d="M84 170C94 190 148 190 158 170L164 190C148 208 94 208 78 190Z" fill="#ff8a5c" /><path d="M140 194L154 236 134 232Z" fill="#ff8a5c" />
      <path d="M100 150H142V180C134 194 108 194 100 180Z" fill="#dca27e" />
      {/* Hair behind, face, hair in front. */}
      <path d="M50 108C40 44 84 18 124 20 170 20 202 52 194 112 192 140 182 156 168 158L164 96H78L76 158C60 154 52 136 50 108Z" fill="#2a2238" />
      <path d="M72 96C70 142 92 168 121 168S174 142 172 96C172 66 72 66 72 96Z" fill="#f0bd98" />
      <path d="M92 142c4 6 10 6 12 2M88 132" fill="none" strokeWidth="3" opacity="0.5" />
      <g className="ms-blink">{low ? <path d="M88 106q9-10 18 0M136 106q9-10 18 0" fill="none" /> : <><ellipse cx="97" cy="106" rx="6" ry="8" fill={INK} stroke="none" /><circle cx="99" cy="103" r="2.400" fill="#fff" stroke="none" /></>}</g>
      <path d="M84 88q12-8 22-2M134 86q12-6 22 2" fill="none" strokeWidth="5" />
      <path d="M118 112q-6 14 4 16" fill="none" strokeWidth="3.500" />
      {low ? <path d="M100 136C108 156 136 156 144 136Z" fill="#8a2a3a" /> : talk ? <path className="ms-hop" d="M106 140C110 152 128 152 132 140Z" fill="#8a2a3a" /> : <path d="M104 142q14 8 28 0" fill="none" />}
      <path d="M82 124h10M150 124h10" stroke="#f08a80" strokeWidth="6" opacity="0.7" />
      <path d="M62 104C60 54 96 40 126 40 164 40 184 66 182 104 168 98 158 84 154 68 132 88 92 92 62 104Z" fill="#2a2238" /><path d="M132 42C150 44 166 56 172 76L156 70C150 58 142 48 132 42Z" fill="#fff6e8" />
      {/* Headphones. */}
      <path d="M54 104C44 10 200 10 190 104" fill="none" strokeWidth="15" /><path d="M54 104C44 10 200 10 190 104" fill="none" stroke="#ffcf4a" strokeWidth="6" /><rect x="40" y="92" width="24" height="42" rx="11" fill="#ff5f7a" /><rect x="180" y="92" width="24" height="42" rx="11" fill="#ff5f7a" />
      {/* The tube, on her eye or down in her hand. */}
      {low ? <g transform="translate(196 214) rotate(28)"><path d="M-14 -44H14V40H-14Z" fill="#c9955a" /><ellipse cy="-44" rx="14" ry="6" fill="#8a5a30" /><path d="M-14 -20L14 -8M-14 6L14 18" fill="none" strokeWidth="3" /><path d="M-22 -4C-24 -18 22 -18 24 -2 24 14 -20 16 -22 -4Z" fill="#f0bd98" /></g>
        : <g className="ms-lampswing" style={{ transformBox: "fill-box", transformOrigin: "20% 40%" }}><path d="M130 88L224 72 230 112 136 122Z" fill="#c9955a" /><ellipse cx="227" cy="92" rx="9" ry="20" fill="#6b4422" transform="rotate(-9 227 92)" /><path d="M156 84l6 34M186 79l6 34" fill="none" strokeWidth="3" /><path d="M168 128C156 108 170 92 184 96 200 96 206 112 198 126 194 144 176 146 168 128Z" fill="#f0bd98" /><path d="M176 106v16M186 104v18M195 106v14" fill="none" strokeWidth="3" /><path d="M168 134L198 134 214 208 172 214Z" fill="#2f7d74" /></g>}
    </svg>
  );
}

/** The director and what she says, on every step. `line` changes by itself or by what just happened. */
export function Says({ name, line, low = false, className = "", testId }: { name: string; line: string; low?: boolean; className?: string; testId?: string }) {
  return (
    <div data-testid={testId} className={`pointer-events-none flex items-end gap-1.5 lg:gap-3 ${className}`}>
      <Director low={low} talk className="h-[5.2rem] w-[4.8rem] shrink-0 drop-shadow-[0_0.3rem_0.6rem_rgba(10,2,24,0.6)] lg:h-[11rem] lg:w-[10.2rem]" />
      <p key={line} className="ms-bubble mb-2 min-w-0 rounded-2xl rounded-bl-sm border-2 border-[#160c28] bg-white px-3 py-1.5 text-left text-[0.82rem] font-medium leading-snug text-[#2a1636] shadow-[0_0.5rem_1.2rem_rgba(6,0,20,0.45)] lg:mb-6 lg:px-4 lg:py-2 lg:text-lg"><b className="block text-xs font-extrabold leading-tight text-[#8a2560] lg:text-sm">{name}</b>{line}</p>
    </div>
  );
}
