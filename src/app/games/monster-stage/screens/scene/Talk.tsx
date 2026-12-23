import { useEffect, useState } from "react";

import { prefersReducedMotion } from "../../fx/reduced";

const PER_LETTER = 24;

/** A line written letter by letter. The whole line is always in the page, so the box never changes size. */
export function Typed({ text, whole, onDone }: { text: string; whole: boolean; onDone: () => void }) {
  const [n, setN] = useState(() => (prefersReducedMotion() ? text.length : 0));
  useEffect(() => {
    if (whole) return;
    if (prefersReducedMotion()) { const id = window.setTimeout(onDone, 0); return () => window.clearTimeout(id); }
    const from = performance.now();
    const id = window.setInterval(() => {
      const at = Math.min(text.length, Math.floor((performance.now() - from) / PER_LETTER));
      setN(at);
      if (at >= text.length) { window.clearInterval(id); onDone(); }
    }, PER_LETTER);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one clock for each line: the parent gives a key
  }, [text, whole]);
  const at = whole ? text.length : n;
  return <>{text.slice(0, at)}<span className="opacity-0">{text.slice(at)}</span></>;
}

export type Voice = { name: string; tag: string } | null;

/** The box of a line: a plate with the name hanging from it. Says nothing by itself to a screen reader (Player does). */
export default function Talk({ voice, narrator, text, whole, onDone, at, total, next }: {
  voice: Voice; narrator: boolean; text: string; whole: boolean; onDone: () => void; at: number; total: number; next: string;
}) {
  return (
    <div aria-hidden="true" className="ms-rise relative mx-auto w-full max-w-[66rem]">
      {voice ? <span key={voice.name} className="ms-fade absolute -top-5 left-4 z-10 -rotate-1 rounded-xl border-[3px] border-[#160c28] px-3.5 py-1 font-display text-lg font-normal leading-tight tracking-wide text-white shadow-[0_3px_0_#160c28] lg:-top-7 lg:left-8 lg:px-5 lg:py-1.5 lg:text-[1.7rem]" style={{ background: voice.tag }}>{voice.name}</span> : null}
      <div className={`relative overflow-hidden rounded-[1.4rem] border-[3px] border-[#160c28] shadow-[0_6px_0_#160c28,0_18px_40px_rgba(5,0,20,0.6)] lg:rounded-[2rem] lg:border-4 ${narrator ? "bg-[linear-gradient(#2b1a4cf5,#1b0f33fa)]" : "bg-[linear-gradient(#fffaf2,#ffeef4)]"}`}>
        <i className={`absolute inset-x-0 top-0 h-1.5 lg:h-2 ${narrator ? "bg-[linear-gradient(90deg,#7c5cff,#ff5fa2)]" : ""}`} style={narrator || !voice ? undefined : { background: voice.tag }} />
        <p className={`min-h-[7.4rem] px-5 pb-8 pt-6 text-[1.08rem] font-semibold leading-snug lg:min-h-[9rem] lg:px-10 lg:pb-9 lg:pt-9 lg:text-[1.72rem] ${narrator ? "italic text-[#f1e8ff]" : "text-[#26123d]"}`}><Typed key={text} text={text} whole={whole} onDone={onDone} /></p>
        <span className={`absolute bottom-2 left-5 flex gap-1 lg:bottom-3 lg:left-10 lg:gap-1.5`}>{Array.from({ length: total }, (_, i) => <i key={i} className={`h-1.5 rounded-full transition-[width] lg:h-2 ${i === at ? "w-5 bg-[#ff2e88] lg:w-8" : i < at ? `w-1.5 lg:w-2 ${narrator ? "bg-white/60" : "bg-[#26123d]/45"}` : `w-1.5 lg:w-2 ${narrator ? "bg-white/20" : "bg-[#26123d]/15"}`}`} />)}</span>
        <span className={`absolute bottom-1.5 right-4 flex items-center gap-1.5 text-xs font-extrabold transition-opacity lg:bottom-2.5 lg:right-8 lg:text-lg ${whole ? "" : "opacity-0"} ${narrator ? "text-[#ffc6de]" : "text-[#b3125f]"}`}>{next}<svg viewBox="0 0 20 16" className="ms-nextdot w-4 lg:w-6"><path d="M2 3h16L10 14Z" fill="currentColor" stroke="#160c28" strokeWidth="2" strokeLinejoin="round" /></svg></span>
      </div>
    </div>
  );
}
