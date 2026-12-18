"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

import { DUR, EASE } from "../motion-tokens";

/** Short notices in the corner (job finished, bills paid...). They rise in and the rest slide to make room. */
export default function Toasts({ toasts }: { toasts: { id: number; text: string }[] }) {
  return (
    <div data-testid="toasts" className="pointer-events-none fixed bottom-20 right-3 z-30 flex flex-col items-end gap-2 lg:bottom-14" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <m.p key={t.id} layout data-testid="toast"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.panel, ease: EASE.out } }}
            exit={{ opacity: 0, transition: { duration: DUR.exit, ease: EASE.in } }}
            className="max-w-sm rounded-xl border border-white/10 bg-black/85 px-4 py-2 text-xs text-zinc-100 shadow-lg">{t.text}</m.p>
        ))}
      </AnimatePresence>
    </div>
  );
}
