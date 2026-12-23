"use client";

import { useIsPresent } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { DUR, EASE } from "../motion-tokens";

const overlayV = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: DUR.ui, ease: EASE.out } },
  exit: { opacity: 0, transition: { duration: DUR.exit, ease: EASE.in } },
};
const cardV = {
  hidden: { opacity: 0, scale: 0.96, y: 10 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: DUR.panel, ease: EASE.out } },
  exit: { opacity: 0, scale: 0.97, y: 6, transition: { duration: DUR.exit, ease: EASE.in } },
};

/**
 * One animated window shell: the dark overlay fades, the card rises from 0.96 and leaves faster.
 * Two ways to close with the exit animation:
 *  - inside `<AnimatePresence>`: unmount it and the `exit` variants play;
 *  - on its own: pass `onClose` and call the `close()` given to the children; `onClose` runs after the exit.
 */
export default function ModalFrame({ children, onClose, onBackdrop, label, testId, role = "dialog", z = "z-40", cardClass = "", overlayClass = "", data }: {
  children: ReactNode | ((close: () => void) => ReactNode);
  /** Runs after the exit animation, when the window closes by itself (`close()`). */
  onClose?: () => void;
  /** Tapping the dark area closes (calls close()). */
  onBackdrop?: boolean;
  label: string;
  testId: string;
  role?: "dialog" | "alertdialog";
  z?: string;
  cardClass?: string;
  overlayClass?: string;
  data?: Record<string, string | undefined>;
}) {
  const present = useIsPresent();
  const [closing, setClosing] = useState(false);
  const finished = useRef(false);
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onClose?.();
  }, [onClose]);
  const close = useCallback(() => setClosing(true), []);

  // Escape closes windows that close themselves (Save, Settings, Confirm).
  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setClosing(true); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Safety net: if the animation never reports back, close anyway.
  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(finish, 700);
    return () => window.clearTimeout(timer);
  }, [closing, finish]);

  // Popups of the agency stay below the top bar, which keeps working (language, sound, save): in a low window a tall one
  // had its close button under the bar. Settings, save and confirm (z-[1xx]) cover everything.
  const below = z.startsWith("z-[") ? "" : "pt-[3.6rem]";
  const dataAttrs = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  return (
    <m.div variants={overlayV} initial="hidden" animate={closing ? "exit" : "show"} exit="exit"
      onAnimationComplete={() => { if (closing) finish(); }}
      role={role} aria-modal="true" aria-label={label} data-testid={testId} data-ms-m="" data-leaving={present && !closing ? undefined : ""} {...dataAttrs}
      onClick={onBackdrop ? close : undefined}
      className={`fixed inset-0 flex items-center justify-center bg-black/75 p-3 ${below} ${z} ${present && !closing ? "" : "pointer-events-none"} ${overlayClass}`}>
      <m.div variants={cardV} onClick={onBackdrop ? (e) => e.stopPropagation() : undefined} className={cardClass}>
        {typeof children === "function" ? children(close) : children}
      </m.div>
    </m.div>
  );
}
