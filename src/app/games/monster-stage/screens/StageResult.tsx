import gsap from "gsap";
import * as m from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import type { Rank, Trainee } from "../engine";
import CountUp from "../fx/CountUp";
import { prefersReducedMotion } from "../fx/reduced";
import { getFxUiCopy } from "../fx/ui-copy";
import { IconSkip, type IconComponent } from "../icons";
import { GSAP_EASE, SPRING } from "../motion-tokens";
import { useSfx } from "../sfx/useSfx";
import { castStage, lanesFor } from "../stage/cast";
import type { SongStyle, StagePerformance, StageSceneHandle, Venue } from "../stage/contract";
import { buildSong } from "../stage/music/song";
import { loadStagePrefs } from "../stage/prefs";
import StageScene from "../stage/scene/StageScene";
import type { OwnSongView } from "../stage/own-song";
import SingleCover from "../stage/SingleCover";
import SongCover from "../stage/SongCover";
import StageBreakdown from "../stage/StageBreakdown";
import { songCard } from "../stage/stage-copy";
import RankBadge from "../ui/RankBadge";
import { stageVars } from "./StageRoom";

/** How excited the audience is after each grade. */
const HYPE: Record<Rank, number> = { D: 0.12, C: 0.3, B: 0.5, A: 0.7, S: 0.88, SS: 1 };
/** The grade lands here (seconds), and with it the last pose, the confetti and the light. */
const STAMP = 2.1;

/**
 * After the show, with the show still there: the group on its stage (or sidewalk) in front of the
 * audience, and the sheet with the score beside it (below it on phones).
 */
export default function StageResult({ testId, venue, style, seed, members, killing, score, grade, training, performance, line, kicker, caption, prizes, quote, actions, locale, own, sticks }: {
  /** "showcase" or "street". */
  testId: string; venue: Venue; style: SongStyle; seed: number; members: Trainee[]; killing?: string;
  score: number; grade: Rank; training?: number; performance?: StagePerformance;
  line: string; kicker: string;
  /** Under the song title: who sang. */
  caption: string;
  prizes: { Icon: IconComponent; value: string; label: string; tone: string }[];
  quote?: ReactNode; actions: ReactNode; locale: Locale;
  /** P4: they sang the group's own song: its title and its cover. And the colours of the fan club's lightsticks. */
  own?: OwnSongView | null; sticks?: [string, string, string];
}) {
  const { play } = useSfx();
  const sound = useRef(play);
  useLayoutEffect(() => { sound.current = play; });
  const root = useRef<HTMLElement>(null);
  const scene = useRef<StageSceneHandle>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [still] = useState(prefersReducedMotion);
  const [playing, setPlaying] = useState(!still);
  const [instant, setInstant] = useState(still);
  const [light] = useState(() => loadStagePrefs().light);
  // The show's own clock: the song is over, the bodies and the lights keep its beat.
  const [clock] = useState(() => { const from = window.performance.now() - 8000; return () => (window.performance.now() - from) / 1000; });
  const [beat] = useState(() => buildSong(style, seed).beat);
  const { performers, killing: star } = castStage(members, killing ?? null, style);
  const good = grade !== "D" && grade !== "C";

  useEffect(() => {
    scene.current?.setSection("chorus");
    scene.current?.setHype(HYPE[grade]);
  }, [grade]);

  // The sheet comes in, the score climbs, the grade lands and the group strikes the last pose.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (still) { scene.current?.finale(good); return; }
    const ctx = gsap.context(() => {
      timeline.current = gsap.timeline({ onComplete: () => { gsap.set(el.querySelectorAll("[data-fx]"), { clearProps: "all" }); setPlaying(false); } })
        .fromTo("[data-fx=caption]", { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.6, ease: GSAP_EASE.out }, 0.3)
        .fromTo("[data-fx=panel]", { autoAlpha: 0, y: 44 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: GSAP_EASE.out }, 0.5)
        .add(() => { sound.current("reveal"); }, 0.5)
        .fromTo("[data-fx=after]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.09, ease: GSAP_EASE.out }, STAMP + 0.15)
        .add(() => { sound.current("stamp"); scene.current?.finale(good); }, STAMP)
        .add(() => { if (good) sound.current("fanfare"); }, STAMP + 0.12)
        .to({}, { duration: 0.5 });
    }, el);
    return () => { ctx.revert(); timeline.current = null; };
  }, [still, good]);
  const skip = () => { setInstant(true); timeline.current?.progress(1); };

  return (
    <section ref={root} data-testid={`${testId}-result`} data-grade={grade} data-playing={playing ? "true" : undefined} style={stageVars(style)} className="ms-room relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#07040f]">
      <div className="ms-curtain absolute inset-x-0 top-0 h-[58%] lg:inset-y-0 lg:left-0 lg:right-[29rem] lg:h-auto" data-testid={`${testId}-members`}>
        <StageScene ref={scene} venue={venue} style={style} beat={beat} performers={performers} laneOf={lanesFor(performers.length, star)} killing={star} time={clock} paused={false} sticks={sticks} light={light} />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(7,4,15,0.35),transparent_18%,transparent_62%,#07040f)] lg:bg-[linear-gradient(to_top,rgba(7,4,15,0.85),transparent_30%),linear-gradient(to_left,#07040f,transparent_16%)]" />
      </div>
      {playing ? (
        <button type="button" data-testid={`${testId}-skip`} onClick={skip}
          className="absolute left-3 top-3 z-30 flex h-10 items-center gap-2 rounded-full border border-white/20 bg-black/60 px-4 text-sm text-zinc-100 hover:bg-white/10 lg:left-5 lg:top-5">
          <IconSkip size={16} duo={false} />{getFxUiCopy(locale).skipShowcase}
        </button>
      ) : null}

      <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:flex-row lg:items-stretch">
        <div className="flex h-[41%] shrink-0 items-end p-3 lg:h-auto lg:min-w-0 lg:flex-1 lg:p-6">
          {/* Like the caption of a music show: what was sung and by whom. */}
          <div data-fx="caption" className="flex max-w-full items-center gap-3 rounded-2xl border border-white/15 bg-black/65 p-1.5 pr-4">
            {own ? <SingleCover genre={own.style} theme={own.theme} title={own.title} group={own.group} faces={own.faces} className="h-12 w-12 shrink-0 rounded-xl lg:h-16 lg:w-16" />
              : <SongCover style={style} seed={seed} className="h-12 w-12 shrink-0 rounded-xl lg:h-16 lg:w-16" />}
            <span className="min-w-0"><b className="block truncate font-display text-lg leading-tight text-white lg:text-2xl">{own?.title ?? songCard(locale, style, seed).title}</b><span className="block truncate text-xs text-zinc-300 lg:text-sm">{caption}</span></span>
          </div>
        </div>
        <div data-fx="panel" className="flex min-h-0 flex-1 flex-col rounded-t-3xl border-t border-white/15 bg-[#0d0817]/90 lg:w-[29rem] lg:flex-none lg:rounded-none lg:border-l lg:border-t-0">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="flex min-h-full flex-col justify-center gap-3 p-4 lg:p-5">
              <div className="text-center">
                <p className="text-sm font-semibold text-[#ff9cc9]">{kicker}</p>
                <div className="mt-1 flex items-center justify-center gap-4">
                  <span className="font-display text-7xl leading-none text-white"><CountUp key={String(instant)} value={score} instant={instant} duration={1.1} delay={0.9} /></span>
                  <span className="relative flex h-16 w-16 items-center justify-center">
                    {instant || !playing || still ? null : <i aria-hidden="true" className="ms-stamp-ring" style={{ animationDelay: `${STAMP}s` }} />}
                    <m.span key={String(instant)} initial={instant ? false : { scale: 3, opacity: 0, rotate: -14 }} animate={{ scale: 1, opacity: 1, rotate: -6, transition: { ...SPRING.pop, delay: instant ? 0 : STAMP } }} className="ms-grade"><RankBadge rank={grade} /></m.span>
                  </span>
                </div>
                <p className="mx-auto mt-2 max-w-[24rem] text-balance text-sm text-zinc-200">{line}</p>
              </div>
              <ul className="grid grid-cols-3 gap-2">
                {prizes.map(({ Icon, value, label, tone }) => (
                  <li key={label} data-fx="after" className="flex min-w-0 flex-col items-center rounded-xl border border-white/10 bg-white/5 px-1 py-2 text-center">
                    <Icon size={20} className={tone} /><b className="mt-0.5 max-w-full truncate text-sm tabular-nums text-white">{value}</b><span className="max-w-full truncate text-[0.7rem] text-zinc-400">{label}</span>
                  </li>
                ))}
              </ul>
              <div data-fx="after"><StageBreakdown score={score} training={training} performance={performance} /></div>
              {quote ? <div data-fx="after">{quote}</div> : null}
            </div>
          </div>
          <footer className="flex shrink-0 gap-2 border-t border-white/10 bg-black/40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:px-4">{actions}</footer>
        </div>
      </div>
    </section>
  );
}
