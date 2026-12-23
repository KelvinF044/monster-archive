"use client";

import { useIsPresent } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { formatWon } from "../copy";
import { IconClose, IconMoney } from "../icons";
import { DUR, EASE } from "../motion-tokens";
import Portrait from "../portrait";
import { getSheetCopy } from "./sheet-copy";
import type { SpokenLine } from "./scene-lines";

const FOCUSABLE = "button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])";

/** One window over the agency, as big as the screen: a place, not a box. Escape closes it and the focus stays inside. */
export default function SheetFrame({ id, label, onClose, className = "", style, children }: {
  id: string; label: string; onClose: () => void; className?: string; style?: CSSProperties; children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const present = useIsPresent();
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    // Going from one window to the next: the focus belongs to the new one.
    return () => { if (!document.querySelector(".ms-sheet")) before?.focus?.({ preventScroll: true }); };
  }, []);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  // On the page and not on the window: a button that disappears (hired, dismissed) takes the focus away with it.
  useEffect(() => {
    if (!present) return;
    const onKey = (e: KeyboardEvent) => {
      const root = ref.current;
      if (!root) return;
      if (e.key === "Escape") { e.stopPropagation(); close.current(); return; }
      if (e.key !== "Tab") return;
      const list = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!list.length) return;
      const first = list[0], last = list[list.length - 1], at = document.activeElement, outside = !root.contains(at);
      if (e.shiftKey && (outside || at === first || at === root)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (outside || at === last)) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [present]);
  return (
    <m.section ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} data-testid={`sheet-${id}`} data-ms-m="" style={style}
      initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: DUR.ui, ease: EASE.out } }} exit={{ opacity: 0, transition: { duration: DUR.exit, ease: EASE.in } }}
      // Clip, not hidden: a focused button must never slide the window over its oversized background.
      className={`ms-sheet fixed inset-0 z-40 flex flex-col overflow-hidden supports-[overflow:clip]:overflow-clip bg-[#0b0716] text-zinc-100 outline-none ${present ? "" : "pointer-events-none"} ${className}`}>
      {children}
    </m.section>
  );
}

/** Title over the place, with the way out always in the same corner. */
export function SheetHead({ title, hint, onClose, children, className = "" }: { title: string; hint?: ReactNode; onClose: () => void; children?: ReactNode; className?: string }) {
  return (
    <header className={`relative z-20 flex shrink-0 items-start gap-3 px-3 pt-3 lg:px-6 lg:pt-5 ${className}`}>
      <div className="min-w-0 flex-1">
        <h2 className="font-display font-normal text-2xl leading-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)] lg:text-4xl">{title}</h2>
        {hint ? <p className="max-w-[44rem] text-xs leading-snug text-zinc-200 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] lg:mt-1 lg:text-sm">{hint}</p> : null}
      </div>
      {children}
      <CloseButton onClose={onClose} />
    </header>
  );
}

/** The cash of the agency, in the windows that spend it (they cover the top bar). */
export function CashChip({ money, className = "" }: { money: number; className?: string }) {
  const { locale } = useLanguage();
  return (
    <span data-testid="sheet-cash" title={getSheetCopy(locale).cash} className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-black/65 px-3 text-sm font-bold tabular-nums text-[#ffe9a3] lg:h-11 lg:px-4 lg:text-lg ${className}`}>
      <IconMoney size={20} /><span className="sr-only">{getSheetCopy(locale).cash}: </span>{formatWon(money, locale)}
    </span>
  );
}

export function CloseButton({ onClose, className = "" }: { onClose: () => void; className?: string }) {
  const { locale } = useLanguage();
  return (
    <button type="button" data-testid="sheet-close" onClick={onClose} aria-label={getSheetCopy(locale).close}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/25 bg-black/60 text-white transition-colors hover:bg-black/85 lg:h-12 lg:w-12 ${className}`}>
      <IconClose size={20} />
    </button>
  );
}

/** Han Seol in a corner, with what she thinks. */
export function MentorSays({ children, tone = "plain", className = "" }: { children: ReactNode; tone?: "plain" | "warn"; className?: string }) {
  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <Portrait look="mentor" className="h-11 w-11 shrink-0 rounded-full border-2 border-white/70 bg-violet-300" title="Han Seol" />
      <div className={`relative min-w-0 flex-1 rounded-2xl rounded-bl-sm px-3 py-2 text-[0.8rem] font-medium leading-snug shadow-lg ${tone === "warn" ? "bg-amber-200 text-amber-950" : "bg-white text-violet-950"}`}>{children}</div>
    </div>
  );
}

/** One line of a tiny scene: who says it, and a tap for the next. */
export function LineBox({ line, step, total, onNext, nextLabel, testId, className = "" }: {
  line: SpokenLine; step: number; total: number; onNext: () => void; nextLabel: string; testId: string; className?: string;
}) {
  const narrator = line.who === "narrator";
  return (
    <button type="button" data-testid={testId} onClick={onNext} className={`ms-linebox group relative block w-full rounded-2xl border border-white/20 bg-[#0d0817]/90 px-4 pb-3 pt-3.5 text-left shadow-2xl hover:border-white/50 lg:px-6 lg:py-5 ${className}`}>
      {narrator ? null : <span className="absolute -top-3.5 left-4 rounded-full bg-[#ff2e88] px-3 py-0.5 text-sm font-bold text-white shadow-lg">{line.name}</span>}
      <span key={step} className={`ms-fade block min-h-[2.9em] text-[0.95rem] leading-snug lg:text-lg ${narrator ? "italic text-zinc-200" : "text-white"}`}>{line.text}</span>
      <span className="mt-1.5 flex items-center justify-between gap-2">
        <span aria-hidden="true" className="flex gap-1">{Array.from({ length: total }, (_, i) => <i key={i} className={`h-1.5 rounded-full ${i === step ? "w-4 bg-[#ff7ab8]" : "w-1.5 bg-white/30"}`} />)}</span>
        <span className="text-sm font-semibold text-[#ffb3d4]">{nextLabel} ▸</span>
      </span>
    </button>
  );
}
