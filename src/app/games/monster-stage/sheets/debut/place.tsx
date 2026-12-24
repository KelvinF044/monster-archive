import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { theSeven, type Concept } from "../../debut";
import type { GameState } from "../../engine";
import { expressionOf, type Expression } from "../../expressions";
import { faceOf } from "../../face";
import { sparklePath } from "../../icons";
import { portraitSrc } from "../../portrait";
import { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import Person from "../road/person";

/** The room of the debut and the seven inside it: shared by the wall, the chooser and the single. */

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Windows of the city that switch on and off: right and top, in percent of the 476 px of the picture that never stretch. */
const WINDOWS = [[92, 27, 5, 4], [73, 34, 4, 3], [96, 46, 4, 4], [73, 51, 3, 3], [84, 58, 4, 4], [58, 38, 2, 2], [91, 70, 4, 4], [66, 21, 2, 2], [79, 26, 2, 2]];

/**
 * The room. `concept`: its light and its things (the whole room changes when it changes). `dim`: classes of the shade over
 * everything, for the screens where the text is on top.
 */
export function Place({ concept = null, dim = "", decor = "full", red = false, children }: { concept?: Concept | null; dim?: string; decor?: "full" | "edges"; /** The light of the studio while they record. */ red?: boolean; children?: ReactNode }) {
  const look = concept ? CONCEPT_LOOK[concept] : null;
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#5b3f86]">
      <div className="ms-debut-room">
        <i className="ms-debut-photo absolute inset-0" />
        {/* The two lamps breathe, each at its own time. */}
        {[0, 1].map((i) => <i key={i} className="ms-softlight absolute top-[20%] block aspect-square w-[24%] -translate-x-1/2 rounded-full mix-blend-soft-light" style={{ left: `var(--lamp${i})`, background: `radial-gradient(circle, ${look?.lamp ?? "#fff0b0"}, transparent 68%)`, animationDelay: `${-i * 1.7}s`, animationDuration: `${3.4 + i}s` }} />)}
        <span className="absolute inset-y-0 right-0 block w-[var(--city)]">{WINDOWS.map(([x, y, w, h], i) => <i key={i} className="ms-winlight absolute block bg-[#fff0a8]" style={{ left: `${x}%`, top: `${y}%`, width: `${w * 0.55}%`, height: `${h * 0.7}%`, animationDelay: `${-(i * 5.3) % 17}s` }} />)}</span>
      </div>
      <i className="ms-debut-floor absolute inset-x-0 bottom-0 block" />
      <AnimatePresence initial={false}>
        {concept && look ? (
          <m.div key={concept} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.5 } }} exit={{ opacity: 0, transition: { duration: 0.5 } }} className="absolute inset-0">
            <i className="absolute inset-0 opacity-60 mix-blend-color" style={{ background: look.wall }} />
            <i className="absolute inset-0 mix-blend-soft-light" style={{ background: `radial-gradient(90% 80% at 50% 30%, ${look.lamp}, transparent 60%), linear-gradient(transparent 40%, ${look.ink})` }} />
            <Things concept={concept} edges={decor === "edges"} />
          </m.div>
        ) : null}
      </AnimatePresence>
      {red ? <i className="ms-reclight absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,rgba(255,40,70,0.55),rgba(120,0,40,0.25)_60%,transparent)]" style={{ animationDuration: "3.4s" }} /> : null}
      {/* Dust in the light. */}
      {range(12).map((i) => <i key={i} className="ms-mote absolute block rounded-full bg-[#fff3c9]" style={{ left: `${22 + ((i * 61.8) % 56)}%`, top: `${22 + ((i * 37.7) % 46)}%`, width: `${2 + (i % 3)}px`, height: `${2 + (i % 3)}px`, animationDelay: `${-i * 1.3}s` }} />)}
      <i className={`absolute inset-0 ${dim}`} />
      {children}
    </div>
  );
}

/** What each concept brings to the room. `edges`: only what hangs from the ceiling and the corners, so the wall stays free. */
function Things({ concept, edges }: { concept: Concept; edges: boolean }) {
  const p = CONCEPT_LOOK[concept];
  if (concept === "elegant") return (<>
    {/* Velvet at the sides, a chandelier and its small lights. */}
    {[0, 1].map((k) => <svg key={k} viewBox="0 0 120 400" preserveAspectRatio="none" className={`absolute top-0 h-[74%] w-[15%] min-w-24 lg:h-[88%] ${k ? "right-0 -scale-x-100" : "left-0"}`}><path d="M0 0H120C116 90 96 190 34 236 30 300 44 360 60 400H0Z" fill="#dbe6fb" stroke={p.ink} strokeWidth="4" vectorEffect="non-scaling-stroke" /><path d="M26 0C28 90 22 170 8 226M58 0C58 90 46 170 18 230M92 0C88 90 70 180 28 232M22 250C18 300 26 360 34 400" fill="none" stroke="#8fa6d4" strokeWidth="5" vectorEffect="non-scaling-stroke" /><path d="M4 226Q26 246 44 226L40 250Q22 262 6 250Z" fill={p.wall} stroke={p.ink} strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg>)}
    <svg viewBox="0 0 300 170" className="absolute left-1/2 top-0 w-[44%] -translate-x-1/2 lg:w-[23%]" strokeLinejoin="round"><path d="M150 0V46" stroke={p.ink} strokeWidth="6" /><path d="M150 46C70 46 34 80 34 104M150 46C230 46 266 80 266 104M150 46C112 60 98 84 98 116M150 46C188 60 202 84 202 116M150 46V124" fill="none" stroke={p.ink} strokeWidth="9" /><path d="M150 46C70 46 34 80 34 104M150 46C230 46 266 80 266 104M150 46C112 60 98 84 98 116M150 46C188 60 202 84 202 116M150 46V124" fill="none" stroke="#e8f0ff" strokeWidth="4" />
      {[[34, 104], [98, 116], [150, 124], [202, 116], [266, 104]].map(([x, y], i) => <g key={x}><circle cx={x} cy={y - 4} r="22" fill="#fff" opacity="0.28" className="ms-softlight" style={{ animationDelay: `${-i * 0.7}s` }} /><path d={`M${x} ${y - 16}c10 8 10 20 0 24 -10 -4 -10 -16 0 -24Z`} fill="#fffbe6" stroke={p.ink} strokeWidth="3" /><path d={`M${x} ${y + 12}l7 13 -7 14 -7 -14Z`} fill="#cfe0ff" stroke={p.ink} strokeWidth="2.500" /></g>)}</svg>
    {range(edges ? 8 : 14).map((i) => <svg key={i} viewBox="-12 -12 24 24" className="ms-twinkle absolute w-3 lg:w-4" style={{ left: `${(i * 61.8 + 9) % 98}%`, top: `${6 + ((i * 29) % 50)}%`, animationDelay: `${-i * 0.5}s` }}><path d={sparklePath(0, 0, 11, 0.2)} fill="#fff" /></svg>)}
  </>);
  if (concept === "rebel") return (<>
    {/* Tape, red tubes and embers. */}
    <i className="absolute -left-[4%] top-[9%] block h-6 w-[46%] -rotate-[14deg] border-y-[3px] border-[#0a0406] bg-[repeating-linear-gradient(115deg,#ff2638_0_1.6rem,#0a0406_1.6rem_3.2rem)] lg:h-8 lg:w-[27%]" /><i className="absolute -right-[4%] top-[7%] block h-6 w-[46%] rotate-[12deg] border-y-[3px] border-[#0a0406] bg-[repeating-linear-gradient(65deg,#ffe9e4_0_1.6rem,#0a0406_1.6rem_3.2rem)] lg:h-8 lg:w-[26%]" />
    {edges ? null : <svg viewBox="0 0 400 200" className="absolute left-1/2 top-[14%] w-[86%] -translate-x-1/2 lg:w-[44%]" fill="none" strokeLinecap="round" strokeLinejoin="round"><path className="ms-softlight" d="M30 150L120 40 150 110 200 20 250 110 280 40 370 150M60 176H340" stroke="#ff2638" strokeWidth="17" opacity="0.4" /><path d="M30 150L120 40 150 110 200 20 250 110 280 40 370 150M60 176H340" stroke="#fff" strokeWidth="5" /></svg>}
    {range(14).map((i) => <i key={i} className="ms-ember absolute bottom-[-4%] block rounded-full bg-[#ff7a3a]" style={{ left: `${(i * 61.8 + 5) % 100}%`, width: `${4 + (i % 4) * 2}px`, height: `${4 + (i % 4) * 2}px`, animationDelay: `${-i * 0.67}s`, animationDuration: `${5 + (i % 5)}s` }} />)}
  </>);
  if (concept === "colorful") return (<>
    {/* Paper flags, balloons and confetti. */}
    <svg viewBox="0 0 1000 170" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[17%] w-full" strokeLinejoin="round">{[[0, 20], [0, 62]].map(([, y], r) => <g key={r}><path d={`M-10 ${y - 14}Q250 ${y + 96} 500 ${y + 4}T1010 ${y - 14}`} fill="none" stroke={p.ink} strokeWidth="4" vectorEffect="non-scaling-stroke" />{range(16).map((i) => { const x = 14 + i * 64 + r * 26, u = x <= 500 ? x / 500 : (x - 500) / 500, base = x <= 500 ? y - 14 + (18) * u + 2 * u * (1 - u) * 101 : y + 4 - 18 * u - 2 * u * (1 - u) * 80; return <path key={i} d={`M${x - 22} ${base - 2}h44l-22 46Z`} fill={["#ff4fa3", "#ffcf2e", "#1fb0ff", "#22c99a", "#7b4dff"][(i + r * 2) % 5]} stroke={p.ink} strokeWidth="3" vectorEffect="non-scaling-stroke" />; })}</g>)}</svg>
    {([[3, 30, "#ff4fa3"], [8, 22, "#ffcf2e"], [-1, 44, "#1fb0ff"], [89, 26, "#22c99a"], [94, 38, "#ff4fa3"], [84, 18, "#7b4dff"]] as const).map(([x, y, c], i) => <svg key={i} viewBox="0 0 60 130" className="ms-float absolute w-10 lg:w-[4.4rem]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.8}s` }}><path d="M30 68q-10 26 2 60" fill="none" stroke={p.ink} strokeWidth="2.500" /><path d="M30 4C50 4 58 22 54 38 50 56 38 66 30 68 22 66 10 56 6 38 2 22 10 4 30 4Z" fill={c} stroke={p.ink} strokeWidth="4" /><path d="M16 20q3-8 11-9" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></svg>)}
    {range(18).map((i) => <i key={i} className="ms-descend absolute top-[-6%] block h-3 w-2" style={{ left: `${(i * 61.8 + 3) % 100}%`, background: ["#ff4fa3", "#ffcf2e", "#1fb0ff", "#22c99a", "#fff"][i % 5], "--drift": `${((i * 37) % 80) - 40}px`, animationDuration: `${7 + (i % 5)}s`, animationDelay: `${-i * 0.9}s` } as CSSProperties} />)}
  </>);
  if (concept === "retro") return (<>
    {/* The mirror ball and its dots of light going round the walls. */}
    <span className="ms-discodots absolute inset-0 block">{range(44).map((i) => <i key={i} className="absolute block rounded-[45%] bg-[#ffe3a6]" style={{ left: `${(i * 61.8) % 100}%`, top: `${(i * 23.6) % 74}%`, width: `${0.5 + (i % 4) * 0.22}rem`, height: `${0.4 + (i % 4) * 0.16}rem`, opacity: 0.25 + (i % 5) * 0.12 }} />)}</span>
    <svg viewBox="0 0 200 230" className="absolute left-1/2 top-0 w-[27%] -translate-x-1/2 lg:w-[11%]"><path d="M100 0V60" stroke={p.ink} strokeWidth="6" /><circle cx="100" cy="132" r="90" fill="#ffd27a" opacity="0.2" className="ms-softlight" /><circle cx="100" cy="132" r="70" fill="#ffe9c0" stroke={p.ink} strokeWidth="7" />
      {range(5).map((r) => range(7).map((k) => { const y = 82 + r * 21, half = Math.sqrt(Math.max(0, 66 * 66 - (y + 9 - 132) ** 2)), w = (half * 2) / 7; return <path key={`${r}-${k}`} className={(r * 3 + k) % 4 ? "" : "ms-twinkle"} style={{ animationDelay: `${-(r + k) * 0.37}s` }} d={`M${100 - half + k * w + 1} ${y}h${w - 2}v18h${-w + 2}Z`} fill={["#ffbe4a", "#fff8e2", "#e2571e", "#ffd98a", "#c98a4a"][(r * 2 + k * 3) % 5]} />; }))}</svg>
    {edges ? null : <span className="absolute left-1/2 top-[12%] block h-[62%] w-[170%] -translate-x-1/2 lg:w-[88%]">{[0, 1, 2, 3].map((i) => <i key={i} className="ms-beam absolute left-1/2 top-0 block h-full w-[26%] origin-top bg-[linear-gradient(rgba(255,214,120,0.5),transparent)] [clip-path:polygon(46%_0,54%_0,100%_100%,0_100%)]" style={{ marginLeft: "-13%", rotate: `${-54 + i * 36}deg`, animationDelay: `${-i * 2}s` }} />)}</span>}
  </>);
  return (<>
    {/* A low sky: the moon, stars on strings, clouds on the floor and bubbles. */}
    {edges ? null : <svg viewBox="0 0 200 200" className="ms-float absolute left-1/2 top-[7%] w-[62%] -translate-x-1/2 lg:w-[27%]"><circle cx="100" cy="100" r="96" fill="#fff" opacity="0.2" /><path d="M122 26A78 78 0 1 0 172 132 64 64 0 1 1 122 26Z" fill="#fff3c9" stroke={p.ink} strokeWidth="4" strokeLinejoin="round" /></svg>}
    {range(9).map((i) => <span key={i} className="absolute top-0 block" style={{ left: `${4 + i * 11.500}%`, height: `${11 + ((i * 7) % 5) * (edges ? 2.2 : 4.500)}%` }}><i className="mx-auto block h-full w-0.5 bg-white/70" /><svg viewBox="-12 -12 24 24" className="ms-twinkle -ml-3 w-7 lg:-ml-4 lg:w-9" style={{ animationDelay: `${-i * 0.6}s` }}><path d={sparklePath(0, 0, 11, 0.42)} fill={i % 2 ? "#fff3c9" : "#ffd3ee"} stroke={p.ink} strokeWidth="1.600" strokeLinejoin="round" /></svg></span>)}
    {([[-6, 62, 1, "#ffffff"], [70, 66, 1.2, "#ffd3ee"], [26, 72, 1.4, "#e6dcff"], [-14, 78, 1.6, "#e6dcff"], [76, 80, 1.5, "#ffffff"]] as const).map(([x, y, s, c], i) => <svg key={i} viewBox="-84 -44 160 70" className="ms-mist absolute w-[44%] lg:w-[24%]" style={{ left: `${x}%`, top: `${y}%`, scale: `${s}`, animationDelay: `${-i * 4}s` }}><path d="M-60 20C-78 20 -84 -4 -64 -10 -62 -34 -28 -40 -16 -22 -2 -40 34 -34 34 -10 58 -14 70 20 44 20Z" fill={c} opacity="0.9" /></svg>)}
    {range(11).map((i) => <i key={i} className="ms-ember absolute bottom-[-6%] block rounded-full border-2 border-white/90 bg-white/20" style={{ left: `${(i * 61.8 + 8) % 98}%`, width: `${0.7 + (i % 4) * 0.45}rem`, height: `${0.7 + (i % 4) * 0.45}rem`, animationDelay: `${-i * 1.1}s`, animationDuration: `${9 + (i % 4) * 1.500}s` }} />)}
  </>);
}

/* ---------- The seven ---------- */

/** Where they stand, in percent of the box: x, middle of the face, size. In the order of the positions (leader first), the center in the middle. */
export type Rows = [x: number, y: number, size: number][];
export const ROWS: Record<"wide" | "phone", Rows> = {
  wide: [[26, 52, 1], [38.500, 29, 0.86], [89, 32, 0.86], [11, 32, 0.86], [74, 52, 1], [50, 54, 1.08], [61.500, 29, 0.86]],
  phone: [[19, 48, 1], [36, 17, 0.9], [87, 21, 0.9], [13, 21, 0.9], [81, 48, 1], [50, 51, 1.08], [64, 17, 0.9]],
};
const FRONT = [0, 4, 5];

/** Pictures of the seven in the clothes of a concept, ready before they are shown. Never waits more than a moment. */
export const dressReady = (faces: number[], concept: Concept) => Promise.race([
  Promise.all(faces.map((face) => { const img = new Image(); img.src = portraitSrc({ skin: 0, hair: 0, hairStyle: 0, bangs: 0, eyes: 0, outfit: 0, accessory: 0, face }, true, concept); return img.decode().catch(() => undefined); })),
  new Promise((r) => { setTimeout(r, 1200); }),
]);

/**
 * The seven, four behind and three in front. When `concept` changes they change clothes one after the other. `singing`: who has
 * the voice now (the others look at the floor of the light). Everything is measured by the head, whatever the picture.
 */
export function Seven({ game, concept, rows = ROWS.wide, half = "min(13.5cqh, 5.4cqw)", expression, loose = false, className = "" }: { game: GameState; concept: Concept | null; rows?: Rows; half?: string; expression?: Expression; /** The four behind are tall enough to end behind the shoulders of the front row. "all": something else hides the feet of the picture. */ loose?: boolean | "all"; className?: string }) {
  const seven = theSeven(game);
  return (
    <div aria-hidden="true" data-testid="debut-seven" data-concept={concept ?? ""} className={`pointer-events-none absolute [container-type:size] ${className}`}>
      {seven.map((t, i) => ({ t, i })).sort((a, b) => Number(FRONT.includes(a.i)) - Number(FRONT.includes(b.i)) || a.i - b.i).map(({ t, i }) => {
        const [x, y, size] = rows[i], front = FRONT.includes(i), mood = expressionOf(t);
        return (
          <span key={t.id} className={`absolute inset-0 block ${front ? "" : "brightness-[0.86]"}`}>
            <AnimatePresence initial={false}>
              <m.span key={concept ?? "daily"} className="absolute inset-0 block" initial={{ opacity: 0, y: "2.500%" }} animate={{ opacity: 1, y: 0, transition: { duration: 0.32, delay: i * 0.05 } }} exit={{ opacity: 0, transition: { duration: 0.12, delay: 0.3 + i * 0.05 } }}>
                <Person face={faceOf(t.look)} outfit={concept ?? undefined} expression={expression ?? (mood === "normal" ? "happy" : mood)} loose={loose === "all" || (loose && !front)} x={x} y={y} half={`calc(${half} * ${size})`} move={i % 2 ? "ms-breathe" : "ms-live-idle"} style={loose && (!front || loose === "all") ? { maskImage: `linear-gradient(to top, transparent 2%, #000 ${front ? 20 : 24}%)` } : undefined} />
              </m.span>
            </AnimatePresence>
          </span>
        );
      })}
    </div>
  );
}

/** Wide window or phone: the same limit as `lg:`. */
export function useWide() {
  const [wide, setWide] = useState(() => typeof window === "undefined" || window.matchMedia("(min-width: 64rem)").matches);
  useEffect(() => { const q = window.matchMedia("(min-width: 64rem)"), on = () => setWide(q.matches); q.addEventListener("change", on); return () => q.removeEventListener("change", on); }, []);
  return wide;
}
