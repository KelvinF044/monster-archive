import * as m from "motion/react-m";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { useSleep } from "../../agency/sky";
import type { Rank } from "../../engine";
import CountUp from "../../fx/CountUp";
import { prefersReducedMotion } from "../../fx/reduced";
import { SPRING } from "../../motion-tokens";
import Portrait from "../../portrait";
import { getDebutExtra } from "./extra-copy";

/** Pieces that the screens of the night of the debut share: the painted place, the box with a grade, confetti and Han Seol. */
export const INK = "#160c28";
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Always the same drawing: no dice of the game here. */
export const roll = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 217.3) * 43758.5453; return v - Math.floor(v); };

/** The night takes the whole window: nothing of the agency is needed until it is over. */
export function NightFrame({ part, testId = "debut-night", label, className = "", children, ...rest }: { part?: string; testId?: string; label: string; className?: string; children: ReactNode; [data: `data-${string}`]: string | number | undefined }) {
  const box = useRef<HTMLElement>(null);
  useSleep(box);
  // Whoever plays with the keyboard or a reader starts from the new half of the night.
  useEffect(() => { box.current?.focus({ preventScroll: true }); }, [part]);
  return <section ref={box} tabIndex={-1} aria-label={label} data-testid={testId} data-part={part} {...rest} className={`ms-night fixed inset-0 z-40 overflow-hidden bg-[#0c0720] text-white outline-none supports-[overflow:clip]:overflow-clip ${className}`}>{children}</section>;
}

export type PlaceName = "midnight" | "backstage" | "offstage" | "phone" | "dressing" | "signing" | "noctyra" | "show-votes" | "show-plays" | "show-live" | "show-grand";
/**
 * One painting that always covers the box, looking at (`x`, `y`), in parts of the picture. What is inside is measured on the
 * painting itself (1344 x 768), so it stays in its place in any window.
 */
export function Painting({ name, x = 0.5, y = 0.5, zoom = 1, flip = false, className = "", children }: { name: PlaceName; x?: number; y?: number; zoom?: number; /** Seen in a mirror (`x` counts from the other side, and so do the things inside). */ flip?: boolean; className?: string; children?: ReactNode }) {
  return <div aria-hidden="true" className={`ms-paint ${flip ? "-scale-x-100" : ""} ${className}`} data-place={name} style={{ "--fx": x, "--fy": y, "--zoom": zoom } as CSSProperties}>{children}</div>;
}
/** A glow on a painting, in its own pixels. */
export const Glow = ({ x, y, r, c, a = 0.8, cls = "ms-softlight", d = 0 }: { x: number; y: number; r: number; c: string; a?: number; cls?: string; d?: number }) => (
  <i className="absolute" style={{ left: `${(x / 13.44).toFixed(2)}%`, top: `${(y / 7.68).toFixed(2)}%`, width: `${((r * 2) / 13.44).toFixed(2)}%`, aspectRatio: "1", translate: "-50% -50%", opacity: a }}><i className={`absolute inset-0 rounded-full ${cls}`} style={{ background: `radial-gradient(closest-side, ${c}, transparent)`, animationDelay: `${-d}s` }} /></i>
);

/** Snow in front of everything. The box around it is the size container. */
export const Snow = ({ n = 30, className = "" }: { n?: number; className?: string }) => (
  <span aria-hidden="true" className={`pointer-events-none absolute inset-0 block overflow-hidden [container-type:size] ${className}`}>
    {range(n).map((i) => <i key={i} className="ms-descend absolute top-[-4%] block rounded-full bg-white" style={{ left: `${(i * 61.8) % 100}%`, width: `${2.5 + (i % 4) * 1.5}px`, height: `${2.5 + (i % 4) * 1.5}px`, opacity: 0.5 + (i % 4) * 0.14, "--drift": `${((i * 37) % 90) - 30}px`, animationDuration: `${8 + ((i * 7) % 8)}s`, animationDelay: `${-((i * 3.7) % 16)}s` } as CSSProperties} />)}
  </span>
);

/** A heart that is really full. */
export const Heart = ({ size = 18 }: { size?: number }) => <svg viewBox="-12 -12 24 24" width={size} height={size} aria-hidden="true"><path d="M0 9.500C-14 0 -10 -9.500 -4.500 -8.500 -2 -8 -0.500 -6 0 -4.500 0.500 -6 2 -8 4.500 -8.500 10 -9.500 14 0 0 9.500Z" fill="#ff3f8e" stroke={INK} strokeWidth="1.800" strokeLinejoin="round" /><path d="M-6.500 -3.500q0.500-2.200 2.600-2.400" fill="none" stroke="#fff" strokeWidth="1.600" strokeLinecap="round" /></svg>;
/** Han Seol, with what she thinks. */
export const Mentor = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`flex items-end gap-2 lg:gap-3 ${className}`}>
    <Portrait look="mentor" className="h-12 w-12 shrink-0 max-[359px]:hidden rounded-full border-[3px] border-white bg-violet-300 lg:h-[4.2rem] lg:w-[4.2rem]" title="Han Seol" />
    <p className="ms-bubble mb-1 min-w-0 flex-1 rounded-2xl rounded-bl-sm border-2 border-[#160c28] bg-white px-3 py-1.5 text-sm font-medium leading-snug text-[#2a1636] shadow-[0_0.5rem_1.2rem_rgba(6,0,20,0.45)] lg:px-4 lg:py-2 lg:text-lg"><b className="block text-xs font-extrabold text-[#8a2560] lg:text-sm">Han Seol</b>{children}</p>
  </div>
);

/** A line that changes by itself every few seconds, slowly enough to be read. With reduced motion too: only the words change. */
export function useTurn(n: number, ms: number, from = 0) {
  const [at, setAt] = useState(from);
  useEffect(() => { if (n < 2) return; const id = window.setInterval(() => { if (!document.hidden) setAt((k) => k + 1); }, ms); return () => window.clearInterval(id); }, [n, ms]);
  return n ? at % n : 0;
}

const TONE: Record<Rank, string> = { SS: "#ffe27a", S: "#ffd23d", A: "#ff9fd0", B: "#9fd8ff", C: "#c4f0d3", D: "#e0d6ee" };
/** `of`: the most it can give. Without it, the piece is a sum with its sign (the stage), and the bars compare one with the other. */
export type GradePiece = { id: string; name: string; n: number; of?: number };
/**
 * A grade with everything it is made of. The letter lands, the points climb and each bar grows; with `calm` it is just there.
 * `narrow`: two columns, for the two grades side by side.
 */
export function GradeCard({ title, grade, score, pieces, tint, delay = 0, calm = false, columns = 2, testId, locale }: { title: string; grade: Rank; score: number; pieces: GradePiece[]; /** Two colours of the header. */ tint: [string, string]; delay?: number; calm?: boolean; columns?: 1 | 2; testId?: string; locale: Locale }) {
  const x = getDebutExtra(locale), most = Math.max(1, ...pieces.map((p) => Math.abs(p.n)));
  return (
    <section data-testid={testId} data-grade={grade} data-score={score} aria-label={`${title}: ${grade}, ${score}`} className="relative min-w-0 overflow-hidden rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf0] text-[#2a1636] shadow-[0_0.8rem_1.8rem_rgba(6,0,20,0.55)] lg:rounded-3xl lg:border-4">
      <header className="flex items-center gap-2.5 border-b-[3px] border-[#160c28] px-3 py-1 lg:gap-3.5 lg:border-b-4 lg:px-4 lg:py-1.5 short:py-0.5" style={{ background: `linear-gradient(100deg, ${tint[0]}, ${tint[1]})` }}>
        <m.b initial={calm ? false : { scale: 2.6, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: -5, transition: { ...SPRING.pop, delay: calm ? 0 : delay + 0.5 } }} className="font-display text-5xl font-normal leading-[1.05] [-webkit-text-stroke:0.28rem_#160c28] [paint-order:stroke_fill] lg:text-6xl lg:[-webkit-text-stroke-width:0.36rem] short:text-5xl" style={{ color: TONE[grade] }}>{grade}</m.b>
        <span className="min-w-0 flex-1 text-white [text-shadow:0_2px_6px_rgba(0,0,0,0.7)]"><b className="block text-sm font-extrabold leading-tight lg:text-lg short:text-base">{title}</b><b className="block font-display text-2xl font-normal leading-none tabular-nums lg:text-4xl short:text-3xl"><CountUp value={score} instant={calm} duration={1} delay={delay + 0.2} /></b></span>
      </header>
      <ul className={`grid gap-x-4 gap-y-1 px-3 py-2 lg:gap-y-2 lg:px-4 lg:py-3 short:gap-y-1 short:py-2 ${columns === 2 ? "grid-cols-2" : ""}`}>
        {pieces.map((p, i) => { const part = Math.max(0, Math.min(1, p.of ? p.n / p.of : Math.abs(p.n) / most)), color = p.of ? (part >= 0.8 ? "#23b26d" : part >= 0.5 ? "#f2a900" : "#8f6fe0") : p.n < 0 ? "repeating-linear-gradient(115deg, #8f6fe0 0 0.35rem, #cbb9f2 0.35rem 0.6rem)" : "#e0559a"; return (
          <li key={p.id} className="min-w-0"><span className="flex items-baseline justify-between gap-1.5 text-xs font-bold leading-tight lg:text-[0.95rem]"><span className="min-w-0 truncate">{p.name}</span><b className="shrink-0 font-extrabold tabular-nums">{p.of ? <>{p.n}<span className="font-semibold text-[#7a5f78]">/{p.of}</span></> : `${p.n < 0 ? "−" : "+"}${Math.abs(p.n)}`}<span className="sr-only"> {x.points}</span></b></span>
            <span aria-hidden="true" className="mt-0.5 block h-2.5 overflow-hidden rounded-full border-2 border-[#160c28] bg-[#e4d5ee] lg:h-3"><m.i initial={calm ? false : { scaleX: 0 }} animate={{ scaleX: part, transition: { duration: 0.6, delay: calm ? 0 : delay + 0.4 + i * 0.12, ease: "easeOut" } }} className="block h-full origin-left" style={{ background: color }} /></span></li>
        ); })}
      </ul>
    </section>
  );
}

/**
 * Paper in the air: one canvas, two cannons at the sides and then a slow rain from the ceiling. It stops by itself after `rain`
 * seconds, sleeps with the tab, and doesn't exist with reduced motion. Faces stay clear: it is thin, and it keeps falling.
 */
export function PaperRain({ colors, delay = 0, rain = 9, n = 90, className = "" }: { colors: string[]; delay?: number; rain?: number; n?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), [calm] = useState(prefersReducedMotion), paint = colors.join();
  useEffect(() => {
    const el = ref.current, x = el?.getContext("2d");
    if (!el || !x || calm) return;
    const phone = window.innerWidth < 640, k = Math.min(1.5, window.devicePixelRatio || 1), tones = paint.split(","), count = Math.round(phone ? n * 0.55 : n);
    let w = 0, h = 0, id = 0, last = 0, t = -delay;
    const fit = () => { w = el.clientWidth; h = el.clientHeight; el.width = w * k; el.height = h * k; };
    fit();
    const size = phone ? 0.85 : Math.min(1.5, h / 700), bits = range(count).map((i) => {
      const shot = i < count * 0.5, left = i % 2 === 0;
      return { from: shot ? 0 : (i / count - 0.5) * 2 * Math.max(1, rain - 4), on: false, x: shot ? (left ? -10 : w + 10) : roll(i, 1) * w, y: shot ? h * 0.72 : -20, vx: shot ? (left ? 1 : -1) * w * (0.25 + roll(i, 2) * 0.75) : (roll(i, 2) - 0.5) * 50, vy: shot ? -h * (0.8 + roll(i, 3) * 0.85) : 40 + roll(i, 3) * 60, a: roll(i, 4) * 6, spin: (roll(i, 5) - 0.5) * 9, z: (4 + roll(i, 6) * 5) * size, c: tones[i % tones.length], round: i % 7 === 0 };
    });
    const step = (now: number) => {
      id = requestAnimationFrame(step);
      const d = Math.min(0.04, (now - (last || now)) / 1000); last = now; t += d;
      if (t < 0) return;
      x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h);
      let alive = false;
      for (const b of bits) {
        if (t < b.from) { alive = true; continue; }
        if (b.y > h + 30) continue;
        alive = true;
        b.vy += (95 - b.vy) * Math.min(1, d * 1.5) + (b.vy < 0 ? 300 * d : 0); b.vx *= 1 - Math.min(1, d * 1.3); b.x += (b.vx + Math.sin(t * 2 + b.a) * 26) * d; b.y += b.vy * d; b.a += b.spin * d;
        const flat = Math.cos(b.a * 1.7);
        x.setTransform(k * Math.cos(b.a), k * Math.sin(b.a), -k * Math.sin(b.a) * flat, k * Math.cos(b.a) * flat, b.x * k, b.y * k);
        x.fillStyle = b.c;
        if (b.round) { x.beginPath(); x.arc(0, 0, b.z * 0.6, 0, 7); x.fill(); } else x.fillRect(-b.z / 2, -b.z * 0.8, b.z, b.z * 1.6);
      }
      if (!alive) { cancelAnimationFrame(id); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, el.width, el.height); }
    };
    id = requestAnimationFrame(step);
    window.addEventListener("resize", fit);
    return () => { cancelAnimationFrame(id); window.removeEventListener("resize", fit); };
  }, [paint, delay, rain, n, calm]);
  return calm ? null : <canvas ref={ref} aria-hidden="true" data-testid="confetti" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}

/** The button at the end of each half of the night. */
export const GO = "relative flex min-h-14 items-center justify-center gap-2.5 rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-6 text-lg font-extrabold leading-tight text-white shadow-[0_0.25rem_0_#160c28,0_0_1.8rem_rgba(255,46,136,0.55)] transition-transform hover:-translate-y-0.5 hover:bg-[#f0338a] disabled:bg-[#4b3a60] disabled:text-[#cbbfda] disabled:shadow-none lg:px-8 lg:text-xl";
export const SKIP = "flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-white/60 bg-black/65 px-4 text-sm font-bold text-white hover:bg-black/90 lg:px-5 lg:text-base";
/** Title over the picture. */
export const Head = ({ title, hint, children, className = "" }: { title: string; hint?: ReactNode; children?: ReactNode; className?: string }) => (
  <header className={`relative z-20 flex shrink-0 items-start gap-3 px-3 pt-3 lg:px-6 lg:pt-4 ${className}`}>
    <div className="min-w-0 flex-1"><h1 className="font-display text-2xl font-normal leading-tight [text-shadow:0_2px_0_#160c28,0_3px_10px_rgba(0,0,0,0.75)] lg:text-4xl">{title}</h1>{hint ? <p className="max-w-[46rem] text-sm font-semibold leading-snug text-[#f1e8ff] [text-shadow:0_1px_4px_#000] lg:mt-0.5 lg:text-lg short:text-base">{hint}</p> : null}</div>
    {children}
  </header>
);
