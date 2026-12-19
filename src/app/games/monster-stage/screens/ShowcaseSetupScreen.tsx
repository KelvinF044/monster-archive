import gsap from "gsap";
import { useLayoutEffect, useRef, useState } from "react";

import Backdrop from "../backdrops";
import type { GameState } from "../engine";
import { SONG_ATTRS, stageScore, type Song } from "../phase0";
import { prefersReducedMotion } from "../fx/reduced";
import { GSAP_EASE } from "../motion-tokens";
import Portrait from "../portrait";
import type { Copy } from "../ui/shared";

/** December showcase: pick the song and three trainees for the stage. */
export default function ShowcaseSetupScreen({ game, copy, onStart }: { game: GameState; copy: Copy; onStart: (lineup: string[], song: Song) => void }) {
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
  const power = picked.length ? Math.round(picked.reduce((s, id) => s + stageScore(game.trainees.find((t) => t.id === id)!, song), 0) / picked.length) : 0;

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
        <div className="flex flex-wrap gap-2" role="group">
          {(["ballad", "dance", "hiphop"] as const).map((sg) => (
            <button key={sg} type="button" data-fx="song" data-testid={`showcase-song-${sg}`} onClick={() => setSong(sg)} aria-pressed={song === sg}
              className={`rounded-xl border px-4 py-2 text-left ${song === sg ? "border-[#ff2e88] bg-[#ff2e88]/25" : "border-white/15 bg-black/60 hover:border-violet-400"}`}>
              <span className="block font-semibold">{copy.songs[sg]}</span>
              <span className="block text-xs text-zinc-300">{copy.songAttrs[sg]}</span>
            </button>
          ))}
        </div>
        <div className="grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 lg:grid-cols-5">
          {available.map((t) => {
            const on = picked.includes(t.id);
            const [a, b] = SONG_ATTRS[song];
            return (
              <button key={t.id} type="button" data-fx="trainee" data-testid="showcase-trainee" data-trainee-id={t.id} onClick={() => toggle(t.id)} aria-pressed={on}
                className={`flex gap-2 rounded-xl border p-2 text-left ${on ? "border-[#ff2e88] bg-[#2a0f22]/85" : "border-white/15 bg-black/65 hover:border-violet-400"}`}>
                <Portrait look={t.look} className="h-16 w-16 shrink-0 rounded-lg" title={t.name} />
                <span className="min-w-0 text-xs">
                  <span className="block truncate text-sm font-semibold">{t.name}</span>
                  <span className="block text-zinc-300">{copy.attrs[a]} {Math.floor(t.attrs[a])} · {copy.attrs[b]} {Math.floor(t.attrs[b])}</span>
                  <span className="block text-zinc-400">{copy.energy} {Math.round(t.energy)} · {copy.mood} {Math.round(t.mood)}</span>
                  <span className="block font-semibold text-amber-200">{copy.stagePower}: {Math.round(stageScore(t, song))}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
          <span className="rounded-full bg-black/60 px-3 py-1 text-sm">{copy.pickThree(picked.length + (3 - need))}{picked.length ? ` · ${copy.stagePower} ${power}` : ""}</span>
          <button type="button" data-testid="showcase-start" disabled={picked.length < need || need === 0} onClick={() => onStart(picked, song)}
            className="rounded-full bg-[#ff2e88] px-8 py-2.5 font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:opacity-50">{copy.goOnStage}</button>
        </div>
      </div>
    </section>
  );
}
