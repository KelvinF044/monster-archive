import gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "../backdrops";
import { formatWon } from "../copy";
import { traitsOf, type Candidate, type GameState } from "../engine";
import { prefersReducedMotion } from "../fx/reduced";
import { getFxUiCopy } from "../fx/ui-copy";
import { getFxCopy } from "../fx-copy";
import { IconCheck, IconSkip, IconSparkle } from "../icons";
import CardBack from "../fx/CardBack";
import { GSAP_EASE, REVEAL } from "../motion-tokens";
import Portrait from "../portrait";
import { useSfx } from "../sfx/useSfx";
import AttrBars from "../ui/AttrBars";
import RankBadge from "../ui/RankBadge";
import TraitChips from "../ui/TraitChips";
import type { Copy } from "../ui/shared";

/** Audition hall: pick candidates (exactly 3 in the first, free audition). */
export default function AuditionScreen({ game, copy, locale, pickExactly, onHire, onLeave }: {
  game: GameState; copy: Copy; locale: Locale; pickExactly?: number; onHire: (ids: string[]) => void; onLeave?: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const total = game.candidates.filter((c) => picked.includes(c.id)).reduce((sum, c) => sum + c.cost, 0);
  const first = pickExactly !== undefined;
  const canHire = first ? picked.length === pickExactly : picked.length > 0 && total <= game.money;
  const kindLabel = game.auditionKind && game.auditionKind !== "first" ? copy.auditionKinds[game.auditionKind] : "";
  const { play } = useSfx();
  const sound = useRef(play);
  useEffect(() => { sound.current = play; });
  const lineup = game.candidates.map((c) => c.id).join(",");
  const fx = getFxCopy(locale);
  const root = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // Reveal controls filled in by the effect: skip all, or hurry one card (returns true when it was still face down).
  const controls = useRef<{ skip: () => void; hurry: (i: number) => boolean } | null>(null);
  // Cards start face down; the reveal runs once per lineup (GSAP), one card at a time, and can be skipped.
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const revealing = revealedFor !== lineup;
  const skipReveal = () => { controls.current?.skip(); };

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !lineup) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion shows the result straight away
    if (prefersReducedMotion()) { setRevealedFor(lineup); return; }
    let alive = true;
    let pending: gsap.core.Tween | null = null;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
      const stage = el.querySelector("[data-stage]");
      const n = cards.length;
      const started = new Set<number>();
      const done = new Set<number>();
      let current = -1;
      // Perspective is set once, before any turn: tweening it from 0 made the picture blow up over the whole screen.
      gsap.set(cards, { transformPerspective: REVEAL.perspective, transformOrigin: "50% 50%" });

      const finish = () => {
        if (!alive) return;
        alive = false;
        pending?.kill();
        gsap.set([...cards, ...el.querySelectorAll("[data-badge], [data-rline], [data-glow]")], { clearProps: "all" });
        if (stage) gsap.set(stage, { clearProps: "transform" });
        setRevealedFor(lineup);
      };

      /** Brings a card into view inside the list (phones scroll; the computer grid shows all five). */
      const bringIntoView = (card: HTMLElement) => {
        const sc = scroller.current;
        if (!sc || sc.scrollHeight <= sc.clientHeight + 2) return;
        const r = card.getBoundingClientRect();
        const s = sc.getBoundingClientRect();
        if (r.top >= s.top && r.bottom <= s.bottom) return;
        const offset = r.height > s.height ? r.top - s.top - 8 : r.top - s.top - (s.height - r.height) / 2;
        sc.scrollTo({ top: sc.scrollTop + offset, behavior: "smooth" });
      };

      const build = (card: HTMLElement, i: number) => {
        const q = (sel: string) => card.querySelector(sel);
        const cover = q("[data-cover]");
        const hint = q("[data-hint]");
        const badge = q("[data-badge]");
        const line = q("[data-rline]");
        const glow = q("[data-glow]");
        const sheen = q("[data-sheen]");
        const burst = q("[data-burst]");
        const sparks = card.querySelectorAll("[data-spark]");
        const high = card.dataset.rank === "S" || card.dataset.rank === "SS";
        const a = high ? REVEAL.anticipateHigh : REVEAL.anticipate;
        const turned = a + REVEAL.flipIn;
        const land = turned + REVEAL.flipOut * 0.45;
        const tl = gsap.timeline({ paused: true, onComplete: () => settle(i) });
        tl.add(() => { bringIntoView(card); }, 0)
          // 1. Anticipation: the hint glow grows, the card breathes and trembles.
          .to(hint, { autoAlpha: 1, duration: a * 0.8, ease: "power1.in" }, 0.05)
          .to(card, { scale: 1.035, duration: a, ease: "sine.inOut" }, 0)
          .to(card, { keyframes: { x: high ? [0, -3, 3, -2.5, 2.5, -1.5, 1.5, 0] : [0, -1.4, 1.4, -1, 0] }, duration: high ? 0.55 : 0.28, ease: "none" }, a - (high ? 0.55 : 0.28));
        if (high) tl.to(hint, { scale: 1.05, duration: 0.22, yoyo: true, repeat: 1, ease: "sine.inOut" }, a * 0.45);
        // 2. Slow turn: back to edge, swap faces, front comes round and settles.
        tl.add(() => { sound.current("reveal"); }, a)
          .to(card, { rotationY: 90, scale: 1.07, duration: REVEAL.flipIn, ease: "power2.in" }, a)
          .set(cover, { display: "none" }, turned)
          .fromTo(card, { rotationY: -90 }, { rotationY: 0, duration: REVEAL.flipOut, ease: "back.out(1.15)", immediateRender: false }, turned)
          .to(card, { scale: 1, duration: REVEAL.flipOut, ease: "power2.out" }, turned)
          .fromTo(sheen, { xPercent: -120, autoAlpha: 1 }, { xPercent: 220, autoAlpha: 0.6, duration: 0.75, ease: "power1.inOut", immediateRender: false }, land - 0.1)
          // 3. Rank stamp and the line about it.
          .fromTo(badge, { scale: 2.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: GSAP_EASE.stamp, immediateRender: false }, land)
          .fromTo(line, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: GSAP_EASE.out, immediateRender: false }, land + 0.15);
        if (high) {
          // 4. S / SS: burst of light, sparks, a short shake of the whole hall.
          tl.add(() => { sound.current("rankHigh"); }, turned + 0.05)
            .fromTo(burst, { scale: 0.3, autoAlpha: 1 }, { scale: 1.9, autoAlpha: 0, duration: 0.9, ease: "power2.out", immediateRender: false }, turned)
            .fromTo(glow, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: GSAP_EASE.reveal, immediateRender: false }, land)
            .to(glow, { autoAlpha: 0.7, duration: 0.6, ease: "sine.inOut" }, land + 0.5)
            .fromTo(sparks, { scale: 0, rotation: -40, autoAlpha: 1 }, { scale: 1.2, rotation: 20, autoAlpha: 0, duration: 1, stagger: 0.07, ease: "power2.out", immediateRender: false }, turned + 0.05);
          if (stage) tl.to(stage, { keyframes: { x: [0, -5, 5, -4, 3, -2, 0], y: [0, 2, -2, 1, -1, 0, 0] }, duration: 0.42, ease: "none" }, turned + 0.05);
          tl.to({}, { duration: REVEAL.highHold });
        }
        return { tl, stride: land + REVEAL.gap + (high ? REVEAL.highHold : 0) };
      };
      const runs = cards.map(build);

      function run(i: number) {
        started.add(i);
        current = i;
        runs[i].tl.play(0);
        pending?.kill();
        pending = gsap.delayedCall(runs[i].stride, advance);
      }
      function advance() {
        pending = null;
        const next = runs.findIndex((_, k) => !started.has(k));
        if (next >= 0) run(next);
      }
      function settle(i: number) {
        done.add(i);
        if (done.size === n) { finish(); return; }
        if (i === current) { pending?.kill(); pending = gsap.delayedCall(0.12, advance); }
      }

      controls.current = {
        skip: () => {
          pending?.kill();
          runs.forEach((r) => { r.tl.progress(1, true); });
          finish();
        },
        hurry: (i) => {
          const r = runs[i];
          if (!r || done.has(i)) return false;
          r.tl.timeScale(REVEAL.hurry);
          if (!started.has(i)) { started.add(i); r.tl.play(0); }
          return true;
        },
      };
      pending = gsap.delayedCall(REVEAL.start, advance);
    }, el);
    return () => { alive = false; pending?.kill(); ctx.revert(); controls.current = null; };
  }, [lineup]);

  // The candidates walk in: one reveal sound per new lineup.
  useEffect(() => {
    if (lineup) play("reveal");
  }, [lineup, play]);

  const toggle = (c: Candidate, idx: number) => {
    // During the reveal a tap only turns that card (quickly); picking comes after it is face up.
    if (revealing && controls.current?.hurry(idx)) return;
    setPicked((list) => {
      if (list.includes(c.id)) return list.filter((id) => id !== c.id);
      if (first && list.length >= (pickExactly ?? 0)) return list;
      return [...list, c.id];
    });
  };

  return (
    <section ref={root} data-testid="audition-screen" data-first={first ? "true" : undefined} data-revealing={revealing ? "true" : undefined} className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="hall" />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 p-3 lg:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl text-violet-100 drop-shadow lg:text-3xl">{first ? copy.firstAuditionTitle : copy.auditionTitle(kindLabel)}</h1>
            <p className="text-sm text-zinc-200 drop-shadow">{first ? copy.firstAuditionHint((pickExactly ?? 0) - picked.length) : copy.auditionHint}</p>
          </div>
          <p className="rounded-full bg-black/60 px-3 py-1 text-xs text-zinc-200">{copy.groupProgress(game.trainees.length)}</p>
        </div>

        <div ref={scroller} data-stage="" className="-mx-1 grid min-h-0 flex-1 grid-cols-1 content-start gap-3 overflow-y-auto overflow-x-hidden overscroll-contain p-1 sm:grid-cols-2 lg:auto-rows-fr lg:content-stretch lg:grid-cols-5 lg:overflow-hidden">
          {game.candidates.map((c, idx) => {
            const on = picked.includes(c.id);
            const high = c.rank === "S" || c.rank === "SS";
            return (
              // A div (not a <button>): iOS Safari did not paint the picture inside a button card.
              <div key={c.id} data-card="" data-rank={c.rank} data-testid="audition-candidate" data-candidate-id={c.id} role="button" tabIndex={0} onClick={() => toggle(c, idx)} aria-pressed={on}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(c, idx); } }}
                className={`relative flex cursor-pointer flex-col rounded-2xl border p-3 text-left transition lg:min-h-0 ${on ? "border-[#ff2e88] bg-[#2a0f22]/85 ring-2 ring-[#ff2e88]/60" : "border-white/15 bg-black/65 hover:border-violet-400/70"}`}>
                <div className="relative h-56 shrink-0 overflow-hidden rounded-xl bg-gradient-to-b from-violet-500/30 to-transparent sm:h-64 lg:h-auto lg:min-h-[5rem] lg:flex-1 lg:shrink">
                  <Portrait look={c.look} crop="full" className="block h-full w-full lg:absolute lg:inset-0" title={c.name} />
                  <span data-badge="" className={`absolute left-2 top-2 ${revealing ? "opacity-0" : ""}`}><RankBadge rank={c.rank} /></span>
                  {on ? <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-[#ff2e88] text-white"><IconCheck size={16} duo={false} strokeWidth={2.5} title="✓" /></span> : null}
                </div>
                <p data-rline="" className={`mt-1.5 min-h-[2.4em] text-xs italic leading-snug text-[#ffb3d6] ${revealing ? "opacity-0" : ""}`}>{fx.rankReveal[c.rank][idx % 2]}</p>
                <p className="truncate font-semibold">{c.name}</p>
                <p className="text-xs text-zinc-400">{copy.age(c.age)} · {copy.origins[c.origin]} · {copy.potential} <span className="text-zinc-200">{c.potential}</span></p>
                <p className="text-xs font-semibold text-amber-200">{c.cost === 0 ? copy.free : formatWon(c.cost, locale)}</p>
                <TraitChips traits={traitsOf(c)} copy={copy} className="my-1.5" />
                <AttrBars attrs={c.attrs} copy={copy} />
                {high ? (
                  <>
                    <span data-glow="" aria-hidden="true"
                      className={`pointer-events-none absolute -inset-1 rounded-[1.25rem] ${revealing ? "opacity-0" : "opacity-70"} ${c.rank === "SS" ? "bg-gradient-to-br from-[#ff2e88]/40 via-transparent to-amber-300/40 ring-2 ring-[#ff7ab8]" : "bg-amber-300/10 ring-2 ring-amber-300/80"}`} />
                    {revealing ? [["left-1", "top-8"], ["right-1", "top-1/3"], ["left-3", "bottom-1/3"], ["right-3", "top-3"]].map(([a, b], k) => (
                      <span key={k} data-spark="" aria-hidden="true" className={`pointer-events-none absolute ${a} ${b} text-amber-200 opacity-0`}><IconSparkle size={22} duo={false} /></span>
                    )) : null}
                  </>
                ) : null}
                {revealing ? (
                  <>
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                      <span data-sheen="" className="ms-sheen absolute inset-y-0 left-0 w-2/3 opacity-0" />
                    </span>
                    {high ? <span data-burst="" aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-1/3 z-20 aspect-square w-[140%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 ${c.rank === "SS" ? "ms-burst-rainbow" : "ms-burst"}`} /> : null}
                    <CardBack rank={c.rank} />
                  </>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:justify-end">
          {revealing ? (
            <button type="button" data-testid="audition-skip-reveal" onClick={skipReveal} className="flex items-center justify-center gap-2 rounded-full border border-white/20 bg-black/60 px-5 py-2.5 text-sm text-zinc-100 hover:bg-white/10">
              <IconSkip size={16} duo={false} />{getFxUiCopy(locale).skipReveal}
            </button>
          ) : null}
          {onLeave ? <button type="button" data-testid="audition-leave" onClick={onLeave} className="rounded-full border border-white/20 bg-black/60 px-5 py-2.5 text-sm text-zinc-200">{copy.leave}</button> : null}
          <button type="button" data-testid="audition-hire" disabled={!canHire} onClick={() => { play("hire", { coversMoney: true }); onHire(picked); }}
            className="rounded-full bg-violet-600 px-8 py-2.5 font-semibold enabled:hover:bg-violet-500 disabled:opacity-50">
            {first ? copy.hire : copy.hireCost(formatWon(total, locale))}
          </button>
        </div>
      </div>
    </section>
  );
}
