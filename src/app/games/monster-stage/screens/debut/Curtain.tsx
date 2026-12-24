import * as m from "motion/react-m";
import { useState, type CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { Fans } from "../../agency/fans";
import { getLaunchCopy } from "../../content/launch-copy";
import { debutWork, theSeven } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { prefersReducedMotion } from "../../fx/reduced";
import { SKIN } from "../../memories/scenes";
import { SPRING } from "../../motion-tokens";
import { FILM_LOOK } from "../../mv/scene/look";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { Back } from "../../sheets/debut/Audience";
import { useWide } from "../../sheets/debut/place";
import { Arrow } from "../../sheets/debut/ui";
import Person from "../../sheets/road/person";
import { Glow, GO, Head, INK, Mentor, NightFrame, Painting, range, useTurn } from "./night-parts";

/** Who looks at us, across the pile of hands: middle of the face and size. The other four are near, from behind: the middle of the head. */
const FAR = { wide: [[50, 41, 1.02], [35, 45, 0.98], [65, 45, 0.98]], phone: [[50, 44, 1.02], [20, 49, 0.98], [80, 49, 0.98]] };
const NEAR = { wide: [[9, 60, 1], [91, 60, 1], [24, 81, 1.14], [76, 81, 1.14]], phone: [[-1, 66, 0.96], [101, 66, 0.96], [20, 88, 1.12], [80, 88, 1.12]] };

/** The evening of the same day. The curtain is a hand away from opening, and the seven put their hands together. */
export default function Curtain({ game, locale, onStage }: { game: GameState; locale: Locale; onStage: () => void }) {
  const c = getLaunchCopy(locale).door, { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion), line = useTurn(c.mentor.length, 5600);
  const seven = theSeven(game), concept = debutWork(game).concept ?? "elegant", look = FILM_LOOK[concept], tones = fanTones(game) ?? (["#ff8fc0", "#ffe9a8", "#c9b6ff"] as const), at = wide ? "wide" : "phone";
  // The leader, the center and the one who closes the row look at us; the others are around them.
  const far = [seven[5], seven[0], seven[4]].filter(Boolean), near = seven.filter((t) => !far.includes(t));
  return (
    <NightFrame part="door" label={c.title} className="flex flex-col justify-between bg-[#2a0a4a]">
      <m.div initial={calm ? false : { scale: 1.12 }} animate={{ scale: 1, transition: { duration: 5, ease: "easeOut" } }} className="absolute inset-x-0 bottom-[27%] top-[-27%] origin-[50%_60%] [container-type:size]">
        <Painting name="backstage" x={0.5} y={1} zoom={wide ? 1.16 : 1}>
          {/* The seats, with the light of the fan club. */}
          <span className="absolute left-[39.3%] top-[60%] block h-[17%] w-[21.500%] overflow-hidden">{range(46).map((i) => <i key={i} className="ms-twinkle absolute block aspect-square w-[2.2%] rounded-full" style={{ left: `${(i * 61.8 + 4) % 98}%`, top: `${6 + ((i * 37.7) % 84)}%`, background: tones[i % 3], boxShadow: `0 0 0.6rem 0.15rem ${tones[i % 3]}`, animationDelay: `${-(i * 0.43) % 5}s` }} />)}<Fans step={4} tones={tones as [string, string, string]} size={wide ? "1.7rem" : "1.500rem"} dark="#0d0620" className="!bottom-[-8%]" /></span>
          <Glow x={672} y={400} r={420} c={`color-mix(in srgb, ${look.light} 60%, transparent)`} a={0.75} />
          <i className="ms-gaplight absolute bottom-0 left-[34%] block h-[24%] w-[32%] mix-blend-screen" style={{ background: `linear-gradient(${tones[1]}cc, transparent)`, clipPath: "polygon(18% 0, 82% 0, 100% 100%, 0 100%)" }} />
        </Painting>
      </m.div>
      <i aria-hidden="true" className="absolute inset-x-0 top-0 block h-[22%] bg-[linear-gradient(rgba(12,5,34,0.86),transparent)]" />
      <i aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-[56%] bg-[linear-gradient(transparent,rgba(42,10,74,0.75)_36%,#2a0a4a_50%,#160632)]" />
      {/* The circle. Far side first, then the hands, then whoever is near. */}
      <div aria-hidden="true" data-testid="launch-huddle" className="absolute inset-x-0 bottom-[9.500rem] top-[19%] [container-type:size] lg:inset-x-[17%] lg:bottom-0 lg:top-[15%]">
        <i className="ms-softlight absolute left-1/2 top-[-6%] block h-[70%] w-[78%] -translate-x-1/2 mix-blend-screen" style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${look.light} 55%, transparent), transparent)` }} />
        {far.map((t, i) => ({ t, i })).reverse().map(({ t, i }) => { const [x, y, k] = FAR[at][i]; return <Person key={t.id} face={faceOf(t.look)} outfit={concept} expression={i === 0 ? "excited" : "happy"} x={x} y={y} half={`calc(min(11.500cqh, ${wide ? 9 : 14}cqw) * ${k})`} move={i % 2 ? "ms-breathe" : "ms-live-idle"} loose className="brightness-105" />; })}
        <i className="absolute inset-x-0 bottom-0 block h-[46%] bg-[linear-gradient(transparent,rgba(16,6,40,0.72))]" />
        <Hands skins={seven.map((t) => SKIN[faceOf(t.look)] ?? SKIN[0])} calm={calm} tone={look.pop} glow={look.light} className="left-1/2 top-[58%] h-[min(36%,52cqw)] -translate-x-1/2" />
        {near.map((t, i) => { const [x, y, k] = NEAR[at][i]; return (
          <span key={t.id} className="absolute block [container-type:size]" style={{ "--tall": `calc(min(12cqh, ${wide ? 9.4 : 15}cqw) * ${(k / 0.17).toFixed(3)})`, left: `${x}%`, width: 0, height: "var(--tall)", top: `calc(${y}cqh - var(--tall) * 0.36)` } as CSSProperties}><span className={`absolute inset-0 block ${i % 2 ? "ms-breathe" : "ms-live-idle"}`} style={{ rotate: `${[7, -7, 4, -4][i]}deg` }}><Back face={faceOf(t.look)} concept={concept} /></span></span>
        ); })}
      </div>
      {range(12).map((i) => <i key={i} aria-hidden="true" className="ms-mote absolute block rounded-full" style={{ left: `${30 + ((i * 61.8) % 40)}%`, top: `${20 + ((i * 37.7) % 50)}%`, width: `${3 + (i % 3)}px`, height: `${3 + (i % 3)}px`, background: tones[i % 3], animationDelay: `${-i * 1.3}s` }} />)}
      <Head title={c.title} hint={c.hint} />
      <div className="relative z-20 flex flex-col gap-2.5 bg-[linear-gradient(transparent,rgba(12,5,34,0.9)_34%)] px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-10 lg:flex-row lg:items-end lg:justify-between lg:px-6 lg:pb-5">
        <Mentor key={line} className="lg:w-[34%] lg:max-w-[34rem]">{c.mentor[line]}</Mentor>
        <span className="flex flex-col items-center gap-1.5 lg:w-[34%] lg:max-w-[34rem]"><button type="button" data-testid="launch-stage" onClick={() => { play("click"); onStage(); }} className={`${GO} w-full lg:min-h-16 lg:text-2xl`}>{c.go}<Arrow /></button><span className="text-center text-xs font-bold leading-snug text-[#eadfff] [text-shadow:0_1px_3px_#000] lg:text-base">{c.auto}</span></span>
      </div>
    </NightFrame>
  );
}

/** Seven hands, one on top of the other, from the two sides: each sleeve in a colour of the concept, each hand in the skin of its face. */
function Hands({ skins, tone, glow, calm, className }: { skins: string[]; tone: string[]; glow: string; calm: boolean; className: string }) {
  return (
    <svg viewBox="0 0 520 260" className={`absolute aspect-[2/1] max-w-none ${className}`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="260" cy="120" rx="150" ry="90" fill={glow} opacity="0.35" className="ms-softlight" />
      {skins.map((skin, i) => { const left = i % 2 === 0, y = 178 - i * 19, tilt = [14, 11, 8, 4, 1, -4, -8][i]; return (
        <m.g key={i} initial={calm ? false : { opacity: 0, x: left ? -170 : 170 }} animate={{ opacity: 1, x: 0, transition: { ...SPRING.pop, delay: 0.5 + i * 0.16 } }}>
          <g transform={`translate(260 ${y}) scale(${left ? 1 : -1} 1) rotate(${-tilt})`}>
            <path d="M-250 -32L-116 -22V24L-250 40Z" fill={tone[i % tone.length]} stroke={INK} strokeWidth="6" /><path d="M-134 -24V27" stroke={INK} strokeWidth="4" /><path d="M-236 -13L-150 -8" stroke="#fff" strokeWidth="5" opacity="0.55" />
            <path d="M-118 -15C-70 -16 -52 -25 -22 -25C10 -26 44 -21 60 -13C70 -8 68 0 58 1C68 4 64 14 52 13C46 20 24 20 -4 19C-40 20 -80 18 -118 17Z" fill={skin} stroke={INK} strokeWidth="5.500" />
            <path d="M58 1C44 -2 28 -3 14 -3M52 13C40 10 26 8 12 8" fill="none" stroke={INK} strokeWidth="3.500" /><path d="M-52 -20C-36 -36 -8 -40 4 -32C10 -26 0 -20 -10 -19" fill={skin} stroke={INK} strokeWidth="5" />
          </g>
        </m.g>
      ); })}
    </svg>
  );
}
