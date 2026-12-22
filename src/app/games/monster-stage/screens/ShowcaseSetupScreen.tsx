import gsap from "gsap";
import { useLayoutEffect, useRef, useState } from "react";

import Backdrop from "../backdrops";
import type { GameState } from "../engine";
import { stageSeed, type Song } from "../phase0";
import { prefersReducedMotion } from "../fx/reduced";
import { GSAP_EASE } from "../motion-tokens";
import type { StagePerformance } from "../stage/contract";
import StageFlow from "../stage/StageFlow";
import type { Copy } from "../ui/shared";
import LineupPicker, { lineupPower } from "./LineupPicker";

/**
 * December showcase: pick the song and three trainees, then the Stage. The song in progress lives
 * only here: reloading the page in the middle of it comes back to this choice.
 */
export default function ShowcaseSetupScreen({ game, copy, onStart }: {
  game: GameState; copy: Copy; onStart: (lineup: string[], song: Song, performance: StagePerformance, killing?: string) => void;
}) {
  const root = useRef<HTMLElement>(null);
  // Entrance: title, song buttons and trainee cards come up in sequence (about 1 s), stage lights sweep.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ onComplete: () => { gsap.set(el.querySelectorAll("[data-fx]"), { clearProps: "all" }); } })
        .from("[data-fx=title]", { autoAlpha: 0, y: -16, duration: 0.45, ease: GSAP_EASE.out }, 0)
        .from("[data-fx=beam]", { autoAlpha: 0, duration: 0.8, stagger: 0.12 }, 0)
        .from("[data-fx=song]", { autoAlpha: 0, y: 16, duration: 0.4, stagger: 0.08, ease: GSAP_EASE.out }, 0.15)
        .from("[data-fx=trainee]", { autoAlpha: 0, y: 24, duration: 0.45, stagger: 0.06, ease: GSAP_EASE.out }, 0.3);
    }, el);
    return () => ctx.revert();
  }, []);
  const [song, setSong] = useState<Song>("dance");
  const [picked, setPicked] = useState<string[]>([]);
  const available = game.trainees.filter((t) => t.activity.kind !== "job");
  const need = Math.min(3, available.length);
  const toggle = (id: string) => setPicked((l) => (l.includes(id) ? l.filter((x) => x !== id) : l.length >= need ? l : [...l, id]));
  const [onStage, setOnStage] = useState(false);

  return (
    <section ref={root} data-testid="showcase-setup" className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="showcase" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
        <div data-fx="beam" className="absolute -top-10 left-[15%] h-[120%] w-36 -rotate-12 origin-top bg-gradient-to-b from-[#ff7ab8]/35 to-transparent [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]" />
        <div data-fx="beam" className="absolute -top-10 right-[15%] h-[120%] w-36 rotate-12 origin-top bg-gradient-to-b from-violet-300/35 to-transparent [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]" />
      </div>
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 p-3 lg:p-5">
        <div data-fx="title">
          <h1 className="font-display text-2xl text-violet-100 drop-shadow lg:text-3xl">{copy.showcaseTitle}</h1>
          <p className="text-sm text-zinc-200 drop-shadow">{copy.showcaseHint}</p>
        </div>
        <LineupPicker prefix="showcase" copy={copy} song={song} onSong={setSong} trainees={available} picked={picked} onToggle={toggle} />
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
          <span className="rounded-full bg-black/60 px-3 py-1 text-sm">{copy.pickThree(picked.length + (3 - need))}{picked.length ? ` · ${copy.stagePower} ${lineupPower(available, picked, song)}` : ""}</span>
          <button type="button" data-testid="showcase-start" disabled={picked.length < need || need === 0} onClick={() => setOnStage(true)}
            className="rounded-full bg-[#ff2e88] px-8 py-2.5 font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:opacity-50">{copy.goOnStage}</button>
        </div>
      </div>
      {onStage ? (
        <StageFlow trainees={picked.flatMap((id) => available.filter((t) => t.id === id))} style={song} seed={stageSeed(game)} venue="showcase"
          onBack={() => setOnStage(false)} onDone={(performance, killing) => onStart(picked, song, performance, killing)} />
      ) : null}
    </section>
  );
}
