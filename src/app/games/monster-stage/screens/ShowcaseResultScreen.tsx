import gsap from "gsap";
import * as m from "motion/react-m";
import { useLayoutEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "../backdrops";
import { formatWon } from "../copy";
import { traitsOf, type GameState } from "../engine";
import Confetti from "../fx/Confetti";
import CountUp from "../fx/CountUp";
import { prefersReducedMotion } from "../fx/reduced";
import { getFxUiCopy } from "../fx/ui-copy";
import { IconSkip } from "../icons";
import { useSfx } from "../sfx/useSfx";
import { GSAP_EASE, SPRING } from "../motion-tokens";
import Portrait from "../portrait";
import { renderShowcaseCard, shareButton, shareOrDownload } from "../share-card";
import StageBreakdown from "../stage/StageBreakdown";
import { getStageCopy } from "../stage/stage-copy-temp";
import RankBadge from "../ui/RankBadge";
import type { Copy } from "../ui/shared";

/** Showcase result: score, grade, prize and the share card. */
export default function ShowcaseResultScreen({ game, copy, locale, onDone }: { game: GameState; copy: Copy; locale: Locale; onDone: () => void }) {
  const { play } = useSfx();
  const sound = useRef(play);
  useLayoutEffect(() => { sound.current = play; });
  const [sharing, setSharing] = useState(false);
  const r = game.showcase;
  const root = useRef<HTMLElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [playing, setPlaying] = useState(true);
  const [skipped, setSkipped] = useState(false);
  const skip = () => { setSkipped(true); tlRef.current?.progress(1); };
  const hasResult = Boolean(r);

  // Entrance: stage lights sweep in, the group walks up one by one, the result card rises, then score and grade land.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !hasResult) return;
    if (prefersReducedMotion()) { // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion shows the result at once
      setPlaying(false); setSkipped(true); return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: () => { gsap.set(el.querySelectorAll("[data-fx]"), { clearProps: "all" }); setPlaying(false); } });
      tlRef.current = tl;
      tl.fromTo("[data-fx=beam-l]", { autoAlpha: 0, rotation: -34 }, { autoAlpha: 0.55, rotation: -14, duration: 0.9, ease: GSAP_EASE.reveal }, 0)
        .fromTo("[data-fx=beam-r]", { autoAlpha: 0, rotation: 34 }, { autoAlpha: 0.55, rotation: 14, duration: 0.9, ease: GSAP_EASE.reveal }, 0.1)
        .add(() => { sound.current("reveal"); }, 0.3)
        .fromTo("[data-fx=member]", { autoAlpha: 0, y: 90 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.25, ease: "back.out(1.4)" }, 0.3)
        .fromTo("[data-fx=panel]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: GSAP_EASE.out }, 1.1)
        .add(() => {   }, 1.5)
        .add(() => { sound.current("stamp"); }, 2.5)
        .add(() => { sound.current("fanfare"); }, 2.6)
        .to({}, { duration: 0.6 }); // hold so the grade is seen before the skip button goes away
    }, el);
    return () => { ctx.revert(); tlRef.current = null; };
  }, [hasResult]);

  if (!r) return null;
  const ui = getFxUiCopy(locale);
  const big = r.grade === "S" || r.grade === "SS";
  const members = game.trainees.filter((t) => r.lineup.includes(t.id));
  const star = members.find((t) => t.id === r.killing);
  const words = star ? getStageCopy(locale).killingReaction[traitsOf(star)[0]] : [];
  const share = async () => {
    setSharing(true);
    try {
      const blob = await renderShowcaseCard({
        locale,
        agency: game.agencyName,
        grade: r.grade,
        score: r.score,
        song: copy.songs[r.song],
        prize: `${copy.showcasePrize}: +${formatWon(r.money, locale)} · +${r.fans} ${copy.fans.toLowerCase()} · +${r.fame} ${copy.fame.toLowerCase()}`,
        line: copy.showcaseLines[r.grade],
        members: members.map((t) => ({ name: t.name, look: t.look })),
      });
      await shareOrDownload(blob, locale);
    } finally {
      setSharing(false);
    }
  };
  return (
    <section ref={root} data-testid="showcase-result" data-playing={playing ? "true" : undefined} className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="showcase" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
        <div data-fx="beam-l" className="absolute -top-10 left-[12%] h-[130%] w-40 origin-top bg-gradient-to-b from-[#ff7ab8]/60 to-transparent opacity-40 [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]" />
        <div data-fx="beam-r" className="absolute -top-10 right-[12%] h-[130%] w-40 origin-top bg-gradient-to-b from-violet-300/60 to-transparent opacity-40 [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]" />
      </div>
      {(r.grade === "S" || r.grade === "SS" || r.grade === "A") && !skipped ? <Confetti light={r.grade === "A"} delay={2.5} originY={70} /> : null}
      {playing ? (
        <button type="button" data-testid="showcase-skip" onClick={skip}
          className="absolute right-3 top-3 z-30 flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-4 py-2 text-sm text-zinc-100 hover:bg-white/10">
          <IconSkip size={16} duo={false} />{ui.skipShowcase}
        </button>
      ) : null}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-4 overflow-y-auto p-4">
        {/* Every member of the line-up stands on stage (cutouts with a transparent background, no box behind). */}
        <div data-testid="showcase-members" className="relative mt-auto flex max-w-full shrink-0 items-end justify-center px-2">
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-[8%] bottom-0 h-8 rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,122,184,0.45),transparent)] blur-md" />
          {members.map((t, i) => {
            const mid = members.length >= 3 && i === Math.floor(members.length / 2);
            return (
              <div key={t.id} data-fx="member" className={`relative shrink-0 ${mid ? "z-10 -mx-3 sm:-mx-4" : ""}`}>
                <Portrait look={t.look} crop="full" cutout title={t.name}
                  className={`ms-dance block aspect-[336/456] h-auto w-[min(27vw,13rem)] !object-contain drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_78%,transparent)] ${mid ? "scale-110" : ""}`} />
              </div>
            );
          })}
        </div>
        <div data-fx="panel" className={`w-full max-w-[40rem] rounded-2xl border bg-black/85 p-5 text-center ${big ? "border-amber-300/50" : "border-white/15"}`}>
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff7ab8]">{copy.showcaseResult} · {copy.songs[r.song]}</p>
          <p className="mt-2 flex items-center justify-center gap-3">
            <span className="font-display text-5xl text-amber-200"><CountUp value={r.score} instant={skipped} duration={1.2} delay={1.4} /></span>
            <m.span key={String(skipped)} initial={skipped ? false : { scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: { ...SPRING.pop, delay: skipped ? 0 : 2.5 } }} className="inline-flex scale-125"><RankBadge rank={r.grade} /></m.span>
          </p>
          <p className="mt-2 text-sm text-zinc-200">{copy.showcaseLines[r.grade]}</p>
          <div className="mt-3"><StageBreakdown score={r.score} training={r.training} performance={r.performance} /></div>
          {star ? (
            <p data-testid="showcase-reaction" className="mt-3 flex items-center gap-2.5 text-left text-sm italic text-zinc-200">
              <Portrait look={star.look} title={star.name} className="h-10 w-10 shrink-0 rounded-full border border-amber-300/60" />“{words[r.score % words.length]}”
            </p>
          ) : null}
          <p className="mt-3 text-xs text-zinc-400">{copy.showcasePrize}</p>
          <p className="text-sm font-semibold">+{formatWon(r.money, locale)} · +{r.fans} {copy.fans.toLowerCase()} · +{r.fame} {copy.fame.toLowerCase()}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button type="button" data-testid="showcase-share" disabled={sharing} onClick={() => void share()} className="rounded-full border border-[#ff7ab8]/60 px-5 py-2.5 font-semibold text-[#ffb3d6] hover:bg-white/10 disabled:opacity-50">
              {sharing ? "…" : shareButton(locale)}
            </button>
            <button type="button" data-testid="showcase-back" onClick={onDone} className="rounded-full bg-violet-600 px-6 py-2.5 font-semibold hover:bg-violet-500">{copy.backToAgency}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
