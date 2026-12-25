import { lazy, Suspense } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { debutWork, isPhase2, singleStep, theSeven, type Concept } from "../debut";
import type { GameState } from "../engine";
import { faceOf } from "../face";
import { sparklePath } from "../icons";
import Person from "../sheets/road/person";
import { CONCEPT_LOOK } from "../stage/scene/concept-art";
import { isDebuted } from "../launch";
import { mvStep } from "../mv";
import { fanTones } from "../road";
import { coverFaces, groupOf, single as singleOf } from "../sheets/debut/data";
import { DebutCover } from "../stage/SingleCover";
import { countdownOf } from "../teasers";

/** Only who has a teaser out pays for its drawing. */
const TeaserArt = lazy(() => import("../sheets/debut/Teaser"));

/**
 * Fase 2: what the street and the rooms show of the debut that is coming. Two long banners with the seven on the front,
 * the stage clothes in the dance room once there is a concept, and the red light of the studio while they record.
 */

/** The front of the building: three of them on one side, four on the other, in their stage clothes when they have them. */
export function DebutBanners({ game }: { game: GameState }) {
  if (!isPhase2(game)) return null;
  const { concept } = debutWork(game), seven = theSeven(game), look = concept ? CONCEPT_LOOK[concept] : { a: "#3a1f6e", b: "#7a3fc0", c: "#ff8fc6", hot: "#ff5fa2", pale: "#fff0b8", ink: "#1c0f36" };
  return [seven.slice(0, 3), seven.slice(3)].map((side, i) => (
    <span key={i} aria-hidden="true" data-testid={i ? undefined : "debut-banner"} data-concept={concept ?? ""} className={`ms-banner pointer-events-none absolute top-[17%] z-[11] block w-[4.9%] drop-shadow-[0_0.4cqw_0.5cqw_rgba(0,0,0,0.55)] ${i ? "right-[0.2%] h-[66%]" : "left-[0.2%] h-[52%]"}`} style={{ animationDelay: `${-i * 2.3}s` }}>
      <i className="absolute inset-x-[-6%] top-0 block h-[max(0.6cqw,2px)] rounded-full bg-[#2a1c3e]" />
      <span className="absolute inset-0 top-[0.3cqw] flex flex-col overflow-hidden border-x-[max(0.2cqw,1px)] border-[#160c28] pb-[1.6cqw] pt-[0.5cqw] [clip-path:polygon(0_0,100%_0,100%_100%,50%_calc(100%-1.7cqw),0_100%)]" style={{ background: `linear-gradient(${look.a}, ${look.b} 45%, ${look.c})` }}>
        <svg viewBox="0 0 40 24" className="block w-full shrink-0"><path d={sparklePath(20, 12, 10)} fill={look.pale} stroke={look.ink} strokeWidth="2" /><circle cx="6" cy="12" r="2.500" fill={look.pale} /><circle cx="34" cy="12" r="2.500" fill={look.pale} /></svg>
        {side.map((t, k) => <span key={t.id} className="relative block min-h-0 flex-1 overflow-hidden border-t-[max(0.15cqw,1px)] [container-type:size]" style={{ borderColor: look.ink, background: k % 2 ? `${look.hot}66` : `${look.pale}3d` }}><Person face={faceOf(t.look)} outfit={concept} expression="happy" y={46} half="min(24cqh, 31cqw)" /></span>)}
      </span>
    </span>
  ));
}

/** The rail with the stage clothes, waiting by the mirror. */
export function ClothesRack({ game }: { game: GameState }) {
  const { concept } = debutWork(game);
  if (!concept) return null;
  const p = CONCEPT_LOOK[concept], cloth = CLOTH[concept];
  return (
    <svg viewBox="0 0 150 190" aria-hidden="true" data-testid="debut-rack" className="pointer-events-none absolute right-[1.5%] top-[17%] h-[62%]" strokeLinejoin="round" strokeLinecap="round">
      <path d="M12 186V14H138V186M2 186H24M126 186H148" fill="none" stroke="#160c28" strokeWidth="11" /><path d="M12 186V14H138V186M2 186H24M126 186H148" fill="none" stroke="#e4dcf6" strokeWidth="5" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${35 + i * 27} 14)`}><path d="M0 0v11" stroke="#160c28" strokeWidth="4" />
          <path d="M-7 14Q0 8 7 14L21 26 25 82 15 84 15 100H-15V84L-25 82-21 26Z" fill={cloth[i % 2]} stroke="#160c28" strokeWidth="5" /><path d="M0 16V98" stroke="#160c28" strokeWidth="3" /><path d="M-14 58H14" stroke={cloth[2]} strokeWidth="6" /><path d="M-7 14L0 27 7 14Z" fill={p.pale} stroke="#160c28" strokeWidth="3" /><circle cx="9" cy="41" r="3.500" fill={cloth[2]} />
        </g>
      ))}
      <path className="ms-twinkle" d={sparklePath(118, 36, 15)} fill="#fff6c9" stroke="#160c28" strokeWidth="3" />
    </svg>
  );
}
const CLOTH: Record<Concept, [string, string, string]> = {
  elegant: ["#ffffff", "#dfe6f6", "#160c28"], rebel: ["#241a26", "#3a2a3a", "#ff3b4e"], colorful: ["#ff6fae", "#4fb4ff", "#ffe14a"], retro: ["#ff8a3a", "#8a2340", "#fff0d0"], dreamy: ["#cdbcff", "#bfe3ff", "#ffffff"],
};

/** Quiet, please: the lamp over the door, and its colour on everything. */
export function StudioRed({ game }: { game: GameState }) {
  if (!isPhase2(game) || singleStep(game) !== "recording") return null;
  return (
    <span aria-hidden="true" data-testid="debut-red" className="pointer-events-none absolute inset-0 z-[1] block">
      <i className="ms-reclight absolute inset-0 bg-[radial-gradient(75%_90%_at_72%_4%,rgba(255,50,70,0.75),rgba(190,10,50,0.32)_55%,rgba(120,0,40,0.12))]" style={{ animationDuration: "3.2s" }} />
      <span className="absolute right-[5%] top-[6%] flex items-center gap-[0.5cqw] rounded-[0.5cqw] border-[max(0.25cqw,1px)] border-[#160c28] bg-[#e0162f] px-[0.8cqw] py-[0.3cqw] shadow-[0_0_2cqw_rgba(255,50,70,0.95)]"><i className="ms-reclight block h-[1.2cqw] w-[1.2cqw] rounded-full bg-white" /><svg viewBox="0 0 24 24" className="h-[1.9cqw] w-[1.9cqw]" fill="none" stroke="#fff" strokeWidth="2.800" strokeLinecap="round"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500" fill="#fff" /><path d="M5 11c0 9 14 9 14 0M12 18v3.500" /></svg></span>
    </span>
  );
}

/** The video is being cut: a lamp of the shoot forgotten in the lounge, and the clapper over the door. */
export function FilmLight({ game }: { game: GameState }) {
  if (!isPhase2(game) || mvStep(game) !== "editing") return null;
  return (
    <span aria-hidden="true" data-testid="debut-film" className="pointer-events-none absolute inset-0 z-[1] block">
      <i className="ms-tv absolute inset-0 bg-[radial-gradient(70%_80%_at_22%_30%,rgba(255,240,190,0.75),rgba(180,120,255,0.25)_60%,transparent)]" />
      <svg viewBox="0 0 110 180" className="absolute bottom-[4%] left-[2%] h-[70%]" strokeLinejoin="round" strokeLinecap="round" stroke="#160c28" strokeWidth="6"><path d="M52 58V176M52 110L22 176M52 110L82 176" fill="none" strokeWidth="9" /><path d="M16 22L70 6V74L16 56Z" fill="#fff3c4" /><path d="M70 6L88 -4V84L70 74Z" fill="#6a4fc0" /></svg>
      <span className="absolute right-[5%] top-[6%] flex items-center gap-[0.5cqw] rounded-[0.5cqw] border-[max(0.25cqw,1px)] border-[#160c28] bg-[#7a4fe0] px-[0.8cqw] py-[0.3cqw] shadow-[0_0_2cqw_rgba(160,110,255,0.95)]"><i className="ms-reclight block h-[1.2cqw] w-[1.2cqw] rounded-full bg-white" /><svg viewBox="0 0 24 24" className="h-[1.9cqw] w-[1.9cqw]" strokeLinejoin="round" stroke="#160c28" strokeWidth="2"><path d="M3 10H21V21H3Z" fill="#fff" /><path d="M3 9L20 3.500 21 7 4 12Z" fill="#fff" /><path d="M8 7.500l3 2M14 5.500l3 2" strokeWidth="2.600" /></svg></span>
    </span>
  );
}

/** A screen on the sidewalk with the last teaser that went out: the first thing whoever arrives sees. */
export function TeaserSign({ game }: { game: GameState }) {
  const { locale } = useLanguage(), last = countdownOf(game).posted.at(-1), { concept } = debutWork(game);
  if (!isPhase2(game) || !last || !concept) return null;
  // Once it is out, the screen shows the single itself.
  const p = CONCEPT_LOOK[concept], out = isDebuted(game) ? singleOf(game, locale) : null;
  return (
    <span aria-hidden="true" data-testid="debut-teaser" data-teaser={last.teaser} className="pointer-events-none absolute bottom-[5.6%] left-[0.5%] z-[12] block h-[23%] w-[9.6%]">
      <i className="ms-softlight absolute -inset-[34%] block" style={{ background: `radial-gradient(closest-side, ${p.lamp}aa, transparent)` }} />
      <i className="absolute bottom-0 left-[18%] block h-[14%] w-[10%] bg-[#160c28]" /><i className="absolute bottom-0 right-[18%] block h-[14%] w-[10%] bg-[#160c28]" />
      <span className="absolute inset-x-0 bottom-[10%] top-0 block overflow-hidden rounded-[0.5cqw] border-[max(0.4cqw,2px)] border-[#160c28] bg-[#160c28]">{out ? <span className="absolute inset-0 grid place-items-center" style={{ background: `radial-gradient(circle, ${p.c}, ${p.a})` }}><span className="block aspect-square h-[94%]"><DebutCover concept={concept} title={out.sheet.title} group={groupOf(game)} faces={coverFaces(game)} className="h-full" /></span></span> : <Suspense fallback={null}><TeaserArt game={game} locale={locale} teaser={last.teaser} /></Suspense>}<i className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.28)_0_18%,transparent_18.5%)]" /></span>
    </span>
  );
}

/** After the debut: the poster of the group on the front, beside the name of the studio, with its own two lamps. */
export function DebutPoster({ game }: { game: GameState }) {
  const { locale } = useLanguage(), made = singleOf(game, locale);
  if (!isDebuted(game) || !made) return null;
  const p = CONCEPT_LOOK[made.concept], seven = theSeven(game);
  return (
    <span aria-hidden="true" data-testid="debut-poster" className="pointer-events-none absolute left-[42.8%] top-[13%] z-[11] block h-[14%] w-[23%] rotate-1 drop-shadow-[0_0.5cqw_0.7cqw_rgba(0,0,0,0.6)]">
      <i className="ms-softlight absolute -inset-[16%] block" style={{ background: `radial-gradient(closest-side, ${p.lamp}aa, transparent)` }} />
      <span className="absolute inset-0 block overflow-hidden rounded-[0.5cqw] border-[max(0.4cqw,2px)] border-[#160c28] [container-type:size]" style={{ background: `linear-gradient(100deg, ${p.a}, ${p.b} 50%, ${p.c})` }}>
        <span className="absolute inset-y-0 left-0 block w-full">{seven.map((t, i) => <Person key={t.id} face={faceOf(t.look)} outfit={made.concept} expression={i % 2 ? "happy" : "excited"} x={9 + i * 13.700} y={i % 2 ? 36 : 42} half="24cqh" loose />)}</span>
        <i className="absolute inset-x-0 bottom-0 block h-[44%]" style={{ background: `linear-gradient(transparent, ${p.ink}e6 55%)` }} />
        <b className="absolute inset-x-[2%] bottom-[3%] truncate text-center font-display font-normal leading-none text-white" style={{ fontSize: "25cqh", textShadow: `0 0 0.6cqw ${p.hot}` }}>{groupOf(game)}</b>
        <i className="absolute inset-0 bg-[linear-gradient(110deg,rgba(255,255,255,0.22)_0_12%,transparent_12.4%)]" />
      </span>
      {[16, 84].map((x) => <i key={x} className="absolute top-[-9%] block h-[9%] w-[7%] rounded-t-full border-[max(0.25cqw,1px)] border-[#160c28] bg-[#ffe9a8]" style={{ left: `${x - 3.500}%` }} />)}
    </span>
  );
}

/** Flowers that companies and fans send to the door on the days after a debut. */
export function DebutFlowers({ game }: { game: GameState }) {
  if (!isDebuted(game)) return null;
  const tones = fanTones(game) ?? ["#ff8fc0", "#ffe9a8", "#c9b6ff"];
  return (
    <span aria-hidden="true" data-testid="debut-flowers" className="pointer-events-none absolute bottom-[6%] right-[0.8%] z-[12] flex h-[17%] items-end gap-[0.3cqw]">
      {[0, 1, 2].map((k) => (
        <svg key={k} viewBox="0 0 60 130" className="h-full" style={{ height: `${[88, 100, 82][k]}%` }} strokeLinejoin="round" strokeLinecap="round" stroke="#160c28" strokeWidth="3">
          <path d="M22 70L10 126M38 70L50 126M30 70V122" fill="none" stroke="#160c28" strokeWidth="7" /><path d="M22 70L10 126M38 70L50 126M30 70V122" fill="none" stroke="#e8d3a8" strokeWidth="3" />
          {[[30, 14], [14, 22], [46, 22], [8, 38], [52, 38], [14, 54], [46, 54], [30, 60], [22, 34], [38, 34], [30, 46]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="9.500" fill={[tones[0], "#fff", tones[2], "#ff9fc4"][(i + k) % 4]} /><circle cx={x} cy={y} r="3" fill={tones[1]} strokeWidth="1.500" /></g>)}
          <path d="M8 74H52L48 98H12Z" fill="#fff" /><path d="M30 94C20 87 20 79 26 79 29 79 30 82 30 83 30 82 31 79 34 79 40 79 40 87 30 94Z" fill="#ff3f8e" strokeWidth="2" />
        </svg>
      ))}
    </span>
  );
}
