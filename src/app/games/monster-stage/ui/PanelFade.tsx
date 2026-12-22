"use client";

import * as m from "motion/react-m";
import { useLayoutEffect, useRef, type ReactNode } from "react";

import { DUR, EASE } from "../motion-tokens";

/** Wraps a management panel: it fades in with an 8 px rise each time its tab opens. */
export default function PanelFade({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // Every tab shares one scrolling box: a tab opens from its top, not from where the last one was left.
  useLayoutEffect(() => { if (ref.current?.parentElement) ref.current.parentElement.scrollTop = 0; }, []);
  return (
    <m.div ref={ref} className={className} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DUR.panel, ease: EASE.out }}>
      {children}
    </m.div>
  );
}
