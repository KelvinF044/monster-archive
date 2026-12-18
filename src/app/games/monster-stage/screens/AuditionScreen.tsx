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
import { GSAP_EASE } from "../motion-tokens";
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
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  // Cards start face down; the reveal runs once per lineup (GSAP) and can be skipped.
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const revealing = revealedFor !== lineup;
  const skipReveal = () => { tlRef.current?.progress(1); };

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !lineup) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion shows the result straight away
    if (prefersReducedMotion()) { setRevealedFor(lineup); return; }
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(el.querySelectorAll("[data-card], [data-cover], [data-badge], [data-rline], [data-glow]"), { clearProps: "all" });
          setRevealedFor(lineup);
        },
      });
      tlRef.current = tl;
      cards.forEach((card, i) => {
        const at = 0.3 + i * 0.5;
        const cover = card.querySelector("[data-cover]");
        const badge = card.querySelector("[data-badge]");
        const line = card.querySelector("[data-rline]");
        const glow = card.querySelector("[data-glow]");
        const sparks = card.querySelectorAll("[data-spark]");
        const high = card.dataset.rank === "S" || card.dataset.rank === "SS";
        tl.add(() => { card.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, at - 0.1)
          .add(() => { sound.current("reveal"); }, at)
          .to(card, { rotationY: 90, transformPerspective: 1800, duration: 0.16, ease: "power2.in" }, at)
          .set(cover, { display: "none" }, at + 0.16)
          .fromTo(card, { rotationY: -90 }, { rotationY: 0, transformPerspective: 1800, duration: 0.34, ease: "back.out(1.3)" }, at + 0.16)
          .fromTo(badge, { scale: 2.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: GSAP_EASE.stamp }, at + 0.4)
          .fromTo(line, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: GSAP_EASE.out }, at + 0.55);
        if (high) {
          tl.add(() => { sound.current("rankHigh"); }, at + 0.45)
            .fromTo(glow, { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: GSAP_EASE.reveal }, at + 0.4)
            .to(glow, { autoAlpha: 0.7, duration: 0.6, ease: "sine.inOut" }, at + 0.9)
            .fromTo(sparks, { scale: 0, rotation: -40, autoAlpha: 1 }, { scale: 1, rotation: 0, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "power2.out" }, at + 0.45);
        }
      });
    }, el);
    return () => { ctx.revert(); tlRef.current = null; };
  }, [lineup]);

  // The candidates walk in: one reveal sound per new lineup.
  useEffect(() => {
    if (lineup) play("reveal");
  }, [lineup, play]);

  const toggle = (c: Candidate) => {
    if (revealing) skipReveal();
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

        <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-3 overflow-y-auto overscroll-contain sm:grid-cols-2 lg:auto-rows-fr lg:content-stretch lg:grid-cols-5 lg:overflow-hidden">
          {game.candidates.map((c, idx) => {
            const on = picked.includes(c.id);
            const high = c.rank === "S" || c.rank === "SS";
            return (
              // A div (not a <button>): iOS Safari did not paint the picture inside a button card.
              <div key={c.id} data-card="" data-rank={c.rank} data-testid="audition-candidate" data-candidate-id={c.id} role="button" tabIndex={0} onClick={() => toggle(c)} aria-pressed={on}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(c); } }}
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
                  <span data-cover="" aria-hidden="true" className="absolute inset-0 z-10 grid place-items-center rounded-2xl border border-violet-300/40 bg-gradient-to-br from-[#2a1650] via-[#1a1038] to-[#3b1342]">
                    <span className="text-violet-200/70"><IconSparkle size={56} /></span>
                  </span>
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
