"use client";

import { useEffect, useLayoutEffect, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import type { getCopy } from "./copy";
import Portrait from "./portrait";
import { getTutorialCopy, type TutStepId } from "./tutorial-copy";

type Copy = ReturnType<typeof getCopy>;

/**
 * Guided first-play tutorial (Etapa R2: 7 steps, texts in tutorial-copy.ts): Han Seol explains one
 * thing at a time with a speech bubble next to a highlighted part of the screen. Some steps wait
 * for the player to do the thing (learn by doing). Everything else is a one-time hint (HintId)
 * shown the first time the player meets it. Elements are found by their data-tut attribute.
 */

export type { TutStepId };

export type TutContext = { tab: string; selected: string | null; speed: number; teacherHired: boolean };

type Step = { id: TutStepId; target?: string; tab?: string; done?: (c: TutContext) => boolean };

export const TUT_STEPS: Step[] = [
  { id: "welcome" },
  { id: "resources", target: "resources" },
  { id: "pick", target: "trainee-list", tab: "trainees", done: (c) => c.selected !== null },
  { id: "activities", target: "activities", tab: "trainees" },
  { id: "staff", target: "staff", tab: "agency", done: (c) => c.teacherHired },
  { id: "jobs", target: "panel", tab: "jobs" },
  { id: "speed", target: "speed", done: (c) => c.speed > 0 },
];

type Box = { x: number; y: number; w: number; h: number };

/** Finds the first visible element with this data-tut value and keeps its box up to date. */
function useTargetBox(target: string | undefined) {
  const [box, setBox] = useState<Box | null>(null);
  useLayoutEffect(() => {
    if (!target) return;
    const measure = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-tut="${target}"]`));
      const el = els.find((e) => e.getClientRects().length > 0 && e.offsetWidth > 0);
      if (!el) { setBox(null); return; }
      const r = el.getBoundingClientRect();
      const pad = 6;
      setBox((old) => {
        const next = { x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 };
        return old && old.x === next.x && old.y === next.y && old.w === next.w && old.h === next.h ? old : next;
      });
    };
    // The part that is talked about may be further down its panel (small phones): bring it into view first.
    const reveal = () => {
      const el = Array.from(document.querySelectorAll<HTMLElement>(`[data-tut="${target}"]`)).find((e) => e.offsetWidth > 0);
      let box = el?.parentElement ?? null;
      while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
      if (!el || !box || box === document.documentElement || box === document.body) return;
      const view = box.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      // Only the panel moves (scrollIntoView would also push the whole screen up).
      if (r.top < view.top || r.bottom > view.bottom) box.scrollTop += r.top - view.top - (r.height > view.height - 24 ? 12 : (view.height - r.height) / 2);
    };
    const first = window.setTimeout(() => { reveal(); measure(); }, 60);
    measure();
    const timer = window.setInterval(measure, 250);
    window.addEventListener("resize", measure);
    return () => { window.clearTimeout(first); window.clearInterval(timer); window.removeEventListener("resize", measure); };
  }, [target]);
  return target ? box : null;
}

export function TutorialOverlay({ step, copy, locale, ctx, onNext, onSkip, setTab }: {
  step: number; copy: Copy; locale: Locale; ctx: TutContext; onNext: () => void; onSkip: () => void; setTab: (t: string) => void;
}) {
  const s = TUT_STEPS[step];
  const box = useTargetBox(s?.target);
  const waiting = Boolean(s?.done);

  // Open the tab this step talks about.
  useEffect(() => { if (s?.tab && ctx.tab !== s.tab) setTab(s.tab); }, [s?.tab]); // eslint-disable-line react-hooks/exhaustive-deps

  // Steps that wait for an action move on by themselves once it's done.
  const isDone = s?.done?.(ctx) ?? false;
  useEffect(() => { if (isDone) onNext(); }, [isDone]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!s) return null;
  const text = getTutorialCopy(locale).steps[s.id];
  const vw = typeof window === "undefined" ? 1280 : window.innerWidth;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const bubbleW = Math.min(380, vw - 24);

  // Bubble next to the highlight: below it if there is room, else above, else beside it.
  let style: React.CSSProperties;
  if (!box) {
    style = { left: (vw - bubbleW) / 2, top: vh * 0.3 };
  } else {
    const left = Math.max(12, Math.min(vw - bubbleW - 12, box.x + box.w / 2 - bubbleW / 2));
    if (box.y + box.h + 200 < vh) style = { left, top: box.y + box.h + 12 };
    else if (box.y > 220) style = { left, bottom: vh - box.y + 12 };
    else {
      const side = box.x + box.w + bubbleW + 24 < vw ? box.x + box.w + 12 : Math.max(12, box.x - bubbleW - 12);
      style = { left: side, top: Math.max(12, Math.min(vh - 240, box.y + 12)) };
    }
  }

  const dim = "rgba(5,3,12,0.72)";
  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" role="dialog" aria-modal="false" aria-label={copy.tut.firstTime} data-testid="tutorial-overlay" data-step={step} data-step-id={s.id} data-waiting={waiting ? "true" : undefined}>
      {box ? (
        <>
          {/* Four blockers around the hole: the highlighted part stays clickable, the rest doesn't. */}
          <div className="pointer-events-auto absolute left-0 right-0 top-0" style={{ height: Math.max(0, box.y), background: dim }} />
          <div className="pointer-events-auto absolute left-0 right-0 bottom-0" style={{ top: box.y + box.h, background: dim }} />
          <div className="pointer-events-auto absolute left-0" style={{ top: box.y, height: box.h, width: Math.max(0, box.x), background: dim }} />
          <div className="pointer-events-auto absolute right-0" style={{ top: box.y, height: box.h, left: box.x + box.w, background: dim }} />
          <div className="ms-tut-ring pointer-events-none absolute rounded-xl border-2 border-[#ff7ab8]"
            style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />
          {!waiting ? <div className="pointer-events-auto absolute" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} /> : null}
        </>
      ) : <div className="pointer-events-auto absolute inset-0" style={{ background: dim }} />}

      <div className="pointer-events-auto absolute flex gap-3 rounded-2xl border border-white/15 bg-[#160f26]/95 p-3 shadow-2xl backdrop-blur" style={{ ...style, width: bubbleW }}>
        <Portrait look="mentor" className="h-14 w-14 shrink-0 rounded-full bg-violet-500/20" title="Han Seol" />
        <div className="min-w-0 flex-1">
          <p className="text-[0.65rem] font-bold uppercase tracking-widest text-[#ff7ab8]">Han Seol · {step + 1}/{TUT_STEPS.length}</p>
          <p className="mt-1 text-sm leading-relaxed text-zinc-100">{text}</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button type="button" data-testid="tutorial-skip" onClick={onSkip} className="text-xs text-zinc-400 underline-offset-2 hover:text-zinc-200 hover:underline">{copy.tut.skip}</button>
            {waiting ? (
              <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs text-amber-200">👆 {copy.tut.doIt}</span>
            ) : (
              <button type="button" data-testid="tutorial-next" onClick={onNext} autoFocus className="rounded-full bg-violet-600 px-4 py-1.5 text-sm font-semibold hover:bg-violet-500">
                {step === 0 ? copy.tut.start : copy.tut.next} ▸
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A small "first time" note on top of a popup the player has never seen before. */
export function FirstTimeHint({ text, copy, onClose, id }: { text: string; copy: Copy; onClose: () => void; id?: string }) {
  return (
    // On a phone the clock of the debut is where the hint usually goes.
    <div className={`pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-3 ${id === "debutNight" ? "top-[42%] lg:top-14" : "top-14"}`} role="note" data-testid="help-hint" data-hint={id}>
      <div className="pointer-events-auto flex max-w-xl items-start gap-3 rounded-2xl border border-[#ff7ab8]/40 bg-[#160f26]/95 p-3 shadow-2xl backdrop-blur">
        <Portrait look="mentor" className="h-10 w-10 shrink-0 rounded-full bg-violet-500/20" title="Han Seol" />
        <div className="min-w-0 flex-1">
          <p className="text-[0.65rem] font-bold uppercase tracking-widest text-[#ff7ab8]">💡 {copy.tut.firstTime}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-zinc-100">{text}</p>
        </div>
        <button type="button" data-testid="help-hint-close" onClick={onClose} className="shrink-0 rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold hover:bg-violet-500">{copy.tut.gotIt}</button>
      </div>
    </div>
  );
}
