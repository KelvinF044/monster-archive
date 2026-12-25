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

/** Tak Nari, the director, with the camera on her shoulder: the same picture of the scene in the snow. `low`: she loves what she sees. */
const Director = ({ low = false, className = "" }: { low?: boolean; className?: string }) => (
  <span aria-hidden="true" className={`relative block ${className}`}>
    {/* eslint-disable-next-line @next/next/no-img-element -- small local cutout */}
    <img src="/games/monster-stage/guests/nari-cut.webp" alt="" draggable={false} className="ms-breathe h-full w-full object-cover [mask-image:linear-gradient(#000_86%,transparent)] [object-position:50%_78%]" />
    {low ? <svg viewBox="0 0 24 24" className="ms-badge absolute right-0 top-[8%] w-[26%]"><path d="M12 21C4 15 2 11 2 7.500 2 4.500 4.300 3 6.800 3 9 3 11 4.300 12 6.300 13 4.300 15 3 17.200 3 19.700 3 22 4.500 22 7.500 22 11 20 15 12 21Z" fill="#ff4f8f" stroke={INK} strokeWidth="2" strokeLinejoin="round" /></svg> : null}
  </span>
);

/** The director and what she says, on every step. `line` changes by itself or by what just happened. */
export function Says({ name, line, low = false, className = "", testId }: { name: string; line: string; low?: boolean; className?: string; testId?: string }) {
  return (
    <div data-testid={testId} className={`pointer-events-none flex items-end gap-1.5 lg:gap-3 ${className}`}>
      <Director low={low} className="h-[5.2rem] w-[4.8rem] shrink-0 drop-shadow-[0_0.3rem_0.6rem_rgba(10,2,24,0.6)] lg:h-[11rem] lg:w-[10.2rem]" />
      <p key={line} className="ms-bubble mb-2 min-w-0 rounded-2xl rounded-bl-sm border-2 border-[#160c28] bg-white px-3 py-1.5 text-left text-[0.82rem] font-medium leading-snug text-[#2a1636] shadow-[0_0.5rem_1.2rem_rgba(6,0,20,0.45)] lg:mb-6 lg:px-4 lg:py-2 lg:text-lg"><b className="block text-xs font-extrabold leading-tight text-[#8a2560] lg:text-sm">{name}</b>{line}</p>
    </div>
  );
}
