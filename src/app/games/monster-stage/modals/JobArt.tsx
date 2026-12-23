import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

import type { JobKind, Trainee } from "../engine";
import { SPRING } from "../motion-tokens";
import Portrait from "../portrait";

const PLACE: Record<JobKind, string> = { model: "bg/river", backing: "rooms/studio", dancer: "bg/showcase", cover: "rooms/practice" };
const LIGHT: Record<JobKind, string> = { model: "#ff9ccb", backing: "#8b7bff", dancer: "#ff5fa2", cover: "#4fd3ec" };

/**
 * The job as a scene: the real place of each kind of work, and in it whoever is going. Until someone is picked there is
 * only an outline waiting for her. The big picture on the computer is a small one beside the terms on phones.
 */
export default function JobArt({ kind, client, who }: { kind: JobKind; client: string; who: Trainee | null }) {
  const light = LIGHT[kind];
  return (
    <div role="img" aria-label={who ? `${client}: ${who.name}` : client} data-testid="proposal-art" className="relative float-left mr-3 h-36 w-28 overflow-hidden rounded-xl border-2 border-white/25 bg-[#1b1030] shadow-lg sm:float-none sm:mr-0 sm:h-full sm:max-h-[24rem] sm:min-h-[16rem] sm:w-full">
      <i aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(/games/monster-stage/${PLACE[kind]}.webp)` }} />
      <i aria-hidden="true" className="absolute inset-0" style={{ background: `radial-gradient(70% 55% at 50% 42%, ${light}66, transparent), linear-gradient(to top, rgba(18,5,38,0.9), transparent 55%)` }} />
      {kind === "dancer" ? [12, 60].map((x, i) => <i key={x} aria-hidden="true" className="ms-beam absolute -top-[6%] h-[115%] w-[40%] origin-top [clip-path:polygon(44%_0,56%_0,100%_100%,0_100%)]" style={{ left: `${x - 6}%`, background: `linear-gradient(${i ? "#ffe9a8" : light}77, transparent 85%)`, animationDelay: `${-i * 3}s` }} />) : null}
      <AnimatePresence initial={false}>
        <m.span key={who?.id ?? "nobody"} aria-hidden="true" initial={{ opacity: 0, y: 40, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.modal }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="absolute inset-x-0 bottom-0 top-[14%] block">
          {who ? <span className="ms-breathe block h-full w-full"><Portrait look={who.look} crop="full" cutout expression="happy" className="h-full w-full !object-contain !object-bottom" /></span>
            : <span className="block h-full w-full opacity-55 brightness-0 drop-shadow-[0_0_10px_rgba(255,255,255,0.75)]"><Portrait look="mentor" crop="full" cutout className="h-full w-full !object-contain !object-bottom" /></span>}
        </m.span>
      </AnimatePresence>
      {/* What each work puts in front of her: the viewfinder of the photo and of the video, the voice in the booth. */}
      {kind === "model" || kind === "cover" ? (
        <svg aria-hidden="true" viewBox="0 0 100 130" preserveAspectRatio="none" className="absolute inset-[5%] h-[90%] w-[90%]" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><path vectorEffect="non-scaling-stroke" d="M2 18V2H18M82 2H98V18M98 112V128H82M18 128H2V112" /></svg>
      ) : null}
      {kind === "cover" ? <i aria-hidden="true" className="ms-twinkle absolute right-[10%] top-[8%] h-3 w-3 rounded-full bg-[#ff3b5c] shadow-[0_0_8px_#ff3b5c]" /> : null}
      {kind === "backing" ? (
        <span aria-hidden="true" className="absolute inset-x-[8%] top-[6%] flex h-[16%] items-center justify-between">{Array.from({ length: 15 }, (_, i) => <i key={i} className="ms-softlight block w-[3.5%] rounded-full bg-[#b9adff]" style={{ height: `${28 + Math.abs(Math.sin(i * 1.3)) * 70}%`, animationDelay: `${-i * 0.35}s` }} />)}</span>
      ) : null}
      <b className="absolute inset-x-1.5 bottom-1.5 rounded-lg bg-[#160a2c]/90 px-1.5 py-1 text-center text-[0.7rem] font-bold leading-tight text-white sm:inset-x-3 sm:bottom-3 sm:text-base">{client}</b>
    </div>
  );
}
