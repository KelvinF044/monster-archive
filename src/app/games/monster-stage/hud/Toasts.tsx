"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

import { DUR, EASE } from "../motion-tokens";

/** Max notices on screen at once. */
const MAX_VISIBLE = 2;

/**
 * Short notices (job finished, bills paid...). At most 2 are shown, stacked in the flow (never on top of each other),
 * newest at the bottom. On phones they sit above the tab bar (64 px + safe area) across the width; on computers in the corner.
 */
export default function Toasts({ toasts }: { toasts: { id: number; text: string }[] }) {
  const shown = toasts.slice(0, MAX_VISIBLE).reverse();
  return (
    <div data-testid="toasts" className="pointer-events-none fixed inset-x-3 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.5rem)] z-30 flex flex-col items-stretch gap-2 lg:inset-x-auto lg:bottom-14 lg:right-3 lg:items-end" aria-live="polite">
      <AnimatePresence initial={false}>
        {shown.map((t) => (
          <m.p key={t.id} layout data-testid="toast"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.panel, ease: EASE.out } }}
            exit={{ opacity: 0, transition: { duration: DUR.exit, ease: EASE.in } }}
            className="rounded-xl border border-white/15 bg-[#0e0a19] px-4 py-2.5 text-sm text-zinc-100 shadow-lg lg:max-w-sm">{t.text}</m.p>
        ))}
      </AnimatePresence>
    </div>
  );
}
