import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";

import { prefersReducedMotion } from "../../fx/reduced";
import { SPRING } from "../../motion-tokens";

const TURN_MS = 5200;

/** Speech bubble that goes around a list of [who, line]: people on the street, singers in the booth (package P4). */
export default function Said({ lines, start = 0, className = "", testId }: { lines: readonly (readonly [who: string, line: string])[]; start?: number; className?: string; testId?: string }) {
  const [turn, setTurn] = useState(start), [calm] = useState(prefersReducedMotion);
  useEffect(() => {
    if (calm) return;
    const id = window.setInterval(() => { if (!document.hidden) setTurn((n) => n + 1); }, TURN_MS);
    return () => window.clearInterval(id);
  }, [calm]);
  const said = lines[turn % lines.length];
  if (!said) return null;
  return (
    <div data-testid={testId} className={`pointer-events-none ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <m.p key={turn} initial={{ opacity: 0, y: 10, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.pop }} exit={{ opacity: 0, y: -6, transition: { duration: 0.16 } }}
          className="w-fit max-w-full rounded-2xl rounded-bl-sm border-2 border-[#160c28] bg-white px-3 py-1.5 text-left text-[0.8rem] leading-snug text-[#2a1636] shadow-[0_0.5rem_1.2rem_rgba(6,0,20,0.45)] lg:px-4 lg:py-2 lg:text-base">
          <b className="block text-[0.68rem] font-extrabold leading-tight text-[#8a2560] lg:text-sm">{said[0]}</b>{said[1]}
        </m.p>
      </AnimatePresence>
    </div>
  );
}
