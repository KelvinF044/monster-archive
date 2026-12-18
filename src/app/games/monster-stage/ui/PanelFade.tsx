"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

import { DUR, EASE } from "../motion-tokens";

/** Wraps a management panel: it fades in with an 8 px rise each time its tab opens. */
export default function PanelFade({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div className={className} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DUR.panel, ease: EASE.out }}>
      {children}
    </m.div>
  );
}
