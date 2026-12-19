import { useId } from "react";

import { sparklePath } from "../icons";

/**
 * "Trainee of the month" seal: a gold rosette (drawn here) next to the title in HTML, with a slow
 * shine passing over it. `size` "sm" fits a ranking row; "md" sits on the stage card and the verdict.
 */
export default function MonthSeal({ title, size = "sm", className = "", testId }: { title: string; size?: "sm" | "md"; className?: string; testId?: string }) {
  const id = useId().replace(/:/g, "");
  const sm = size === "sm";
  return (
    <span data-testid={testId} title={title}
      className={`relative inline-flex shrink-0 items-center gap-1 overflow-hidden whitespace-nowrap rounded-full border border-amber-300/70 bg-gradient-to-r from-[#3a2606] via-[#5a3a0a] to-[#3a2606] font-bold uppercase tracking-wider text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.45)] ${sm ? "py-0.5 pl-0.5 pr-2 text-[0.6rem]" : "py-1 pl-1 pr-3 text-xs"} ${className}`}>
      <svg viewBox="-20 -20 40 40" aria-hidden="true" className={sm ? "h-4 w-4" : "h-6 w-6"}>
        <defs>
          <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff3c4" />
            <stop offset="50%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        {Array.from({ length: 12 }, (_, k) => (
          <circle key={k} r="4.2" cx="0" cy="-14" fill={`url(#g-${id})`} transform={`rotate(${k * 30})`} />
        ))}
        <circle r="14" fill={`url(#g-${id})`} stroke="#7c2d12" strokeOpacity="0.5" strokeWidth="0.8" />
        <circle r="10.5" fill="none" stroke="#fff7d6" strokeOpacity="0.7" strokeWidth="0.8" />
        <path d={sparklePath(0, 0, 8, 0.24)} fill="#ff7ab8" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.6" />
      </svg>
      <span className="relative">{title}</span>
      <span aria-hidden="true" className="ms-holo pointer-events-none absolute inset-y-0 left-0 w-1/2" />
    </span>
  );
}
