import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

import { HORN_STAR } from "../agency/fans";
import type { JobKind, SoloType, Trainee } from "../engine";
import { SPRING } from "../motion-tokens";
import Portrait from "../portrait";

const PLACE: Record<JobKind, string> = { model: "bg/river", backing: "rooms/studio", dancer: "bg/showcase", cover: "rooms/practice" };
const LIGHT: Record<JobKind, string> = { model: "#ff9ccb", backing: "#8b7bff", dancer: "#ff5fa2", cover: "#4fd3ec" };
/** Fase 2, after the debut: the five jobs where a company asks for one of the seven by name. */
const SOLO: Record<SoloType, [place: string, light: string]> = { magazine: ["mv/clouds", "#ff9ccb"], commercial: ["rooms/cafe", "#ffd37a"], variety: ["bg/stairs", "#ffcf4a"], ost: ["bg/radio", "#8b7bff"], host: ["bg/offstage", "#ff5fa2"] };

/**
 * The job as a scene: the real place of each kind of work, and in it whoever is going. Until someone is picked there is
 * only an outline waiting for her. The big picture on the computer is a small one beside the terms on phones.
 */
export default function JobArt({ kind, solo, client, who }: { kind: JobKind; /** A solo job has a scene of its own, whatever its kind. */ solo?: SoloType; client: string; who: Trainee | null }) {
  const [place, light] = solo ? SOLO[solo] : [PLACE[kind], LIGHT[kind]];
  return (
    <div role="img" aria-label={who ? `${client}: ${who.name}` : client} data-testid="proposal-art" data-solo={solo} className="relative float-left mr-3 h-36 w-28 overflow-hidden rounded-xl border-2 border-white/25 bg-[#1b1030] shadow-lg sm:float-none sm:mr-0 sm:h-full sm:max-h-[24rem] sm:min-h-[16rem] sm:w-full">
      <i aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(/games/monster-stage/${place}.webp)` }} />
      <i aria-hidden="true" className="absolute inset-0" style={{ background: `radial-gradient(70% 55% at 50% 42%, ${light}66, transparent), linear-gradient(to top, rgba(18,5,38,0.9), transparent 55%)` }} />
      {(solo ? solo === "host" : kind === "dancer") ? [12, 60].map((x, i) => <i key={x} aria-hidden="true" className="ms-beam absolute -top-[6%] h-[115%] w-[40%] origin-top [clip-path:polygon(44%_0,56%_0,100%_100%,0_100%)]" style={{ left: `${x - 6}%`, background: `linear-gradient(${i ? "#ffe9a8" : light}77, transparent 85%)`, animationDelay: `${-i * 3}s` }} />) : null}
      <AnimatePresence initial={false}>
        <m.span key={who?.id ?? "nobody"} aria-hidden="true" initial={{ opacity: 0, y: 40, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.modal }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="absolute inset-x-0 bottom-0 top-[14%] block">
          {who ? <span className="ms-breathe block h-full w-full"><Portrait look={who.look} crop="full" cutout expression="happy" className="h-full w-full !object-contain !object-bottom" /></span>
            : <span className="block h-full w-full opacity-55 brightness-0 drop-shadow-[0_0_10px_rgba(255,255,255,0.75)]"><Portrait look="mentor" crop="full" cutout className="h-full w-full !object-contain !object-bottom" /></span>}
        </m.span>
      </AnimatePresence>
      {/* What each work puts in front of her: the viewfinder of the photo and of the video, the voice in the booth. */}
      {!solo && (kind === "model" || kind === "cover") ? (
        <svg aria-hidden="true" viewBox="0 0 100 130" preserveAspectRatio="none" className="absolute inset-[5%] h-[90%] w-[90%]" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><path vectorEffect="non-scaling-stroke" d="M2 18V2H18M82 2H98V18M98 112V128H82M18 128H2V112" /></svg>
      ) : null}
      {!solo && kind === "cover" ? <i aria-hidden="true" className="ms-twinkle absolute right-[10%] top-[8%] h-3 w-3 rounded-full bg-[#ff3b5c] shadow-[0_0_8px_#ff3b5c]" /> : null}
      {!solo && kind === "backing" ? (
        <span aria-hidden="true" className="absolute inset-x-[8%] top-[6%] flex h-[16%] items-center justify-between">{Array.from({ length: 15 }, (_, i) => <i key={i} className="ms-softlight block w-[3.5%] rounded-full bg-[#b9adff]" style={{ height: `${28 + Math.abs(Math.sin(i * 1.3)) * 70}%`, animationDelay: `${-i * 0.35}s` }} />)}</span>
      ) : null}
      {solo ? <SoloThings solo={solo} light={light} /> : null}
      <b className="absolute inset-x-1.5 bottom-1.5 rounded-lg bg-[#160a2c]/90 px-1.5 py-1 text-center text-[0.7rem] font-bold leading-tight text-white sm:inset-x-3 sm:bottom-3 sm:text-base">{client}</b>
    </div>
  );
}

const INK = "#160c28";
/** What each solo job puts around her: the cover of the magazine, the iced tea, the questions of each floor, the voice of the song, the cards of the host. */
function SoloThings({ solo, light }: { solo: SoloType; light: string }) {
  const twinkle = (list: [number, number][], c = "#fff") => list.map(([x, y], i) => <path key={i} className="ms-twinkle" style={{ animationDelay: `${-i * 0.6}s` }} transform={`translate(${x} ${y}) scale(0.7)`} d={HORN_STAR} fill={c} stroke={INK} strokeWidth="1.400" />);
  return (
    <svg aria-hidden="true" viewBox="0 0 100 130" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round">
      {solo === "magazine" ? <>
        <path d="M5 5H95V125H5Z" fill="none" stroke="#fff" strokeWidth="2.500" /><path d="M9 10H91V25H9Z" fill="#e01b74" stroke={INK} strokeWidth="2" />{[20, 35, 50, 65, 80].map((x) => <path key={x} transform={`translate(${x} 18) scale(0.72)`} d={HORN_STAR} fill="#fff" />)}
        <path d="M10 34H26M10 39H22M10 44H25" stroke="#fff" strokeWidth="2.200" /><path d="M76 88H91V99H76Z" fill="#fff" stroke={INK} strokeWidth="1.500" /><path d="M79 90V97M81.500 90V97M83 90V97M86 90V97M88.500 90V97" stroke={INK} strokeWidth="1.100" />{twinkle([[86, 40], [14, 78]], "#ffe27a")}
      </> : solo === "commercial" ? <>
        <path d="M4 16V4H16M84 4H96V16M96 82V94" fill="none" stroke="#fff" strokeWidth="2.200" /><circle cx="90" cy="11" r="3.200" fill="#ff3b5c" className="ms-twinkle" />
        <g transform="translate(17 82)"><path d="M-11 -20H11L8 20H-8Z" fill="#ffd98a" stroke={INK} strokeWidth="2.500" /><path d="M-10 -10H10L8 20H-8Z" fill="#d9743a" /><path d="M-6 -6l6-2 2 6-6 2ZM1 2l6 1-1 6-6-1Z" fill="#fff" fillOpacity="0.75" /><path d="M-11 -20H11L8 20H-8Z" fill="none" stroke={INK} strokeWidth="2.500" /><path d="M2 -14L8 -34" stroke={INK} strokeWidth="4.500" /><path d="M2 -14L8 -34" stroke="#ff8fc0" strokeWidth="2.200" /><circle cx="-10" cy="-20" r="6" fill="#ffe27a" stroke={INK} strokeWidth="2" /></g>{twinkle([[33, 62], [84, 66], [12, 46]], "#fff6cf")}
      </> : solo === "variety" ? <>
        {([[16, 30, "#ffe27a", -10], [83, 24, "#ff9fd0", 9], [86, 62, "#9fd8ff", 6]] as const).map(([x, y, c, r], i) => <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}><g className="ms-hop" style={{ transformBox: "fill-box", animationDelay: `${-i * 0.9}s` }}><path d="M-11 -11H11V8H2L-3 14V8H-11Z" fill={c} stroke={INK} strokeWidth="2.200" /><path d="M-4 -5C-4 -10 5 -10 4 -4 4 -1 0 -1 0 2M0 5V5.200" fill="none" stroke={INK} strokeWidth="2.600" /></g></g>)}
        <path d="M4 100L4 92H14V84H24V76" fill="none" stroke={INK} strokeWidth="6" /><path d="M4 100L4 92H14V84H24V76" fill="none" stroke="#ffe27a" strokeWidth="3" /><path d="M19 80L24 74L29 80" fill="none" stroke="#ffe27a" strokeWidth="3" />
      </> : solo === "ost" ? <>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => <rect key={i} className="ms-softlight" style={{ animationDelay: `${-i * 0.23}s` }} x={9 + i * 6.600} y={16 - (4 + ((i * 7) % 5) * 1.800)} width="3.200" height={(4 + ((i * 7) % 5) * 1.800) * 2} rx="1.600" fill={light} stroke={INK} strokeWidth="0.800" />)}
        <g transform="translate(16 74)"><path d="M0 14V44" stroke={INK} strokeWidth="5" /><path d="M0 14V44" stroke="#b9aed2" strokeWidth="2.200" /><rect x="-8" y="-16" width="16" height="28" rx="8" fill="#e6dcff" stroke={INK} strokeWidth="2.500" /><path d="M-7 -6H7M-8 0H8M-7 6H7" stroke={INK} strokeWidth="1.500" /></g>
        <g fill="#ffe27a" stroke={INK} strokeWidth="1.500"><path d="M80 40V26L92 23V36" fill="none" stroke={INK} strokeWidth="4.500" /><path d="M80 40V26L92 23V36" fill="none" stroke="#ffe27a" strokeWidth="2.200" /><ellipse cx="77" cy="40" rx="4" ry="3" /><ellipse cx="89" cy="36" rx="4" ry="3" /></g>
      </> : <>
        <g transform="translate(17 86) rotate(-12)"><path d="M-12 -16H12V16H-12Z" fill="#fff" stroke={INK} strokeWidth="2.500" /><path d="M-12 -16H12V-8H-12Z" fill="#e01b74" stroke={INK} strokeWidth="2" /><path d="M-8 -3H8M-8 2H6M-8 7H8M-8 12H3" stroke="#a58fc0" strokeWidth="1.800" /></g>
        <g transform="translate(84 82) rotate(14)"><path d="M-4 0H4L3 32H-3Z" fill="#3a2a5a" stroke={INK} strokeWidth="2.200" /><circle cy="-6" r="9" fill="#ffe27a" stroke={INK} strokeWidth="2.500" /><path d="M-8 -9H8M-9 -4H9M-3 -14V2M3 -14V2" stroke={INK} strokeWidth="1.100" /></g>{twinkle([[14, 22], [87, 28]], "#ffe27a")}
      </>}
    </svg>
  );
}
