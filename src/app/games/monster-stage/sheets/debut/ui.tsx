import type { ReactNode } from "react";

/** Small pieces that the screens of the debut room share. */
export const PINK = "flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-[#e01b74] px-6 text-lg font-extrabold leading-tight text-white shadow-[0_0.5rem_1.6rem_rgba(255,46,136,0.5)] transition-transform enabled:hover:-translate-y-0.5 enabled:hover:bg-[#f0338a] disabled:bg-[#4b3a60] disabled:text-[#cbbfda] disabled:shadow-none lg:px-8 lg:text-xl";
export const GHOST = "flex min-h-14 shrink-0 items-center justify-center rounded-full border-2 border-white/60 bg-black/55 px-5 text-base font-bold text-white hover:bg-black/80 lg:text-lg";

export const Arrow = ({ back = false, className = "h-5 w-5" }: { back?: boolean; className?: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round"><path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></svg>;
export const PlayIcon = ({ on, className = "h-7 w-7" }: { on: boolean; className?: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">{on ? <path d="M6 5h4v14H6ZM14 5h4v14h-4Z" /> : <path d="M7 4l13 8-13 8Z" />}</svg>;

/** The record inside the sleeve. */
export const Disc = ({ color, on = true, className = "" }: { color: string; on?: boolean; className?: string }) => (
  <span aria-hidden="true" className={`absolute block aspect-square rounded-full border-[3px] border-[#0c0618] bg-[repeating-radial-gradient(circle,#1c1328_0_3px,#33264a_3px_7px)] ${on ? "ms-spinslow" : ""} ${className}`}><i className="absolute inset-[34%] rounded-full border-2 border-[#0c0618]" style={{ background: color }} /><i className="absolute inset-x-[47%] top-[4%] block h-[28%] rounded-full bg-white/25" /></span>
);

/** A gauge that fills like a level meter: number, word and bar, never the colour alone. */
export function Gauge({ value, label, children, testId, className = "" }: { value: number; label: string; children?: ReactNode; testId?: string; className?: string }) {
  const color = value >= 80 ? "#5fe0a0" : value >= 55 ? "#ffd84a" : "#ff9a6b";
  return (
    <span data-testid={testId} data-value={value} className={`block ${className}`}>
      <span className="flex items-baseline justify-between gap-2 text-sm font-bold text-white lg:text-base"><span className="min-w-0">{label}</span><b className="font-display text-2xl font-normal leading-none tabular-nums lg:text-3xl" style={{ color }}>{value}%</b></span>
      <span aria-hidden="true" className="mt-1.5 block h-3 overflow-hidden rounded-full border-2 border-[#0c0618] bg-[#0c0618] lg:h-4"><i className="block h-full w-full origin-left rounded-full transition-transform duration-500" style={{ background: `repeating-linear-gradient(90deg, ${color} 0 0.55rem, rgba(12,6,24,0.55) 0.55rem 0.7rem)`, transform: `scaleX(${Math.max(0.02, Math.min(1, value / 100))})` }} /></span>
      {children}
    </span>
  );
}
