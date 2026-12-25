import type { CSSProperties, ReactNode } from "react";

import { ANY_LIGHT, Arm, HAIR, Sign, type Tones } from "../../agency/fans";
import type { Concept } from "../../debut";
import type { GameState } from "../../engine";
import { roadOf } from "../../road";
import type { Hall } from "../../meeting";
import { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import { Glow, INK, range, roll } from "../debut/night-parts";

/**
 * The hall of the fan club meeting: the painting hangs from the ceiling and the audience is drawn under it, seat by seat, so it
 * can be as full as the forecast says. The same place in the planner, during the afternoon and in the result.
 */

/** How the camera sees each hall: a small one is close to the stage. */
const EYE: Record<Hall, { zoom: number; drop: number }> = { small: { zoom: 1.34, drop: -0.13 }, medium: { zoom: 1.14, drop: -0.07 }, large: { zoom: 1, drop: -0.03 } };
/** Seats in each row, from the back to us. */
const ROWS: Record<Hall, Record<"wide" | "half" | "phone", number[]>> = {
  small: { wide: [15, 12, 9], half: [9, 7, 5], phone: [6, 5, 4] }, medium: { wide: [21, 17, 14, 11], half: [13, 11, 9, 7], phone: [9, 7, 6, 5] }, large: { wide: [30, 25, 20, 16, 12], half: [19, 16, 13, 10, 8], phone: [13, 11, 9, 7, 5] },
};
const WEAR = ["#8f7bd8", "#d86a9c", "#4f97cf", "#d8964a", "#5bb394", "#c4aee6", "#e9dccb", "#5a4a9a"], TINT = ["#2a1c3a", "#442836", "#5e3828", "#1f2040", "#80502e", "#33203c"];
/** Somebody seen from behind, in the clothes of a Saturday. */
const Back = ({ k }: { k: number }) => <svg viewBox="0 0 60 100" className="absolute inset-0 h-full w-full overflow-visible" stroke={INK} strokeWidth="3" strokeLinejoin="round"><path d="M4 100C4 62 13 47 25 44V35h10v9c12 3 21 18 21 56Z" fill={WEAR[Math.floor(roll(k, 11) * WEAR.length)]} /><path d={HAIR[k % HAIR.length]} fill={TINT[Math.floor(roll(k, 12) * TINT.length)]} /></svg>;

export type Hold = "sticks" | "cards" | "calm";
/**
 * The seats, from the back row to the one in front of us. `full` 0..1: who came sits down one by one; an empty chair keeps
 * the card that was waiting for somebody.
 */
export function Audience({ hall, full, tones = ANY_LIGHT, view, hold = "sticks", name, className = "", style }: { style?: CSSProperties; hall: Hall; full: number; tones?: Tones; view: "wide" | "half" | "phone"; hold?: Hold; name?: string; className?: string }) {
  const rows = ROWS[hall][view], seats = rows.flatMap((n, r) => range(n).map((i) => ({ r, i, k: roll(r * 31 + i, 4) - r * 0.12 }))), came = Math.round(Math.min(1, full) * seats.length);
  const inside = new Set([...seats].sort((a, b) => a.k - b.k).slice(0, came).map((s) => `${s.r}-${s.i}`));
  return (
    <span aria-hidden="true" data-testid="meeting-audience" data-full={full.toFixed(2)} style={style} className={`pointer-events-none absolute inset-x-0 bottom-0 block [clip-path:inset(-70%_0_0_0)] [container-type:size] ${className}`}>
      {rows.map((n, r) => {
        const last = rows.length - 1, k = last ? r / last : 1, w = 104 / (n - 0.4), y = 66 - 74 * k;
        return (
          <span key={r} className="absolute inset-x-0 block" style={{ bottom: `${y}cqh`, height: 0, fontSize: `min(${w.toFixed(2)}cqw, ${(34 + 22 * k).toFixed(1)}cqh)`, zIndex: r + 1 }}>
            {range(n).map((i) => {
              const here = inside.has(`${r}-${i}`), s = r * 31 + i, tone = tones[s % 3], x = ((i + (r % 2 ? 0.5 : 0) + 0.2) * 100) / (n - 0.1) - 2 + (roll(s, 1) - 0.5) * 1.2, arm = hold !== "calm" && roll(s, 2) < (hold === "sticks" ? 0.6 : 0.2), card = hold === "cards" && !arm && roll(s, 3) < 0.45, side = roll(s, 5) < 0.5;
              return (
                <i key={i} className="absolute bottom-0 block" style={{ left: `${x.toFixed(1)}%`, width: "1em", height: "1.5em", marginLeft: "-0.5em" }}>
                  <i className="ms-seated absolute inset-x-0 bottom-[0.18em] block h-[1.42em]" data-in={here} style={{ transitionDelay: `${(roll(s, 6) * 0.45).toFixed(2)}s`, width: "0.86em", left: "0.07em" }}>
                    <i className={`absolute inset-0 block ${here && hold !== "calm" ? "ms-hop" : ""}`} style={{ animationDelay: `${-roll(s, 7) * 3}s` }}>
                      {card ? <i className="ms-stick absolute bottom-[0.66em] left-[-0.18em] block h-[1.45em] w-[1.2em]" style={{ "--a": "3deg", animationDelay: `${-roll(s, 8)}s`, animationDuration: "2.2s" } as CSSProperties}><Sign tone={tone} dark={INK} text={s % 4 === 1 ? name : undefined} turn={side ? 4 : -4} /></i> : null}
                      <Back k={s * 5 + r} />
                      {arm ? <i className="ms-stick absolute bottom-[0.6em] block h-[1.16em] w-[0.43em]" style={{ left: side ? "-0.1em" : "0.5em", "--a": `${8 + roll(s, 7) * 7}deg`, animationDelay: `${-roll(s, 8) * 1.1}s` } as CSSProperties}><Arm tone={tone} dark={INK} rim={tone} /></i> : null}
                    </i>
                  </i>
                  <svg viewBox="0 0 100 74" className="absolute inset-x-[-1%] bottom-[-0.12em] block w-[102%] overflow-visible" strokeLinejoin="round">
                    {here ? null : <path d="M30 22L36 -8H66L72 22Z" fill="#fff6e4" stroke={INK} strokeWidth="4" />}
                    <path d="M6 78V26C6 12 14 10 28 12 42 16 58 16 72 12 86 10 94 12 94 26V78Z" fill="#e7bf92" stroke={INK} strokeWidth="5" /><path d="M14 78V31C14 21 20 20 30 22 44 25 56 25 70 22 80 20 86 21 86 31V78Z" fill={here ? "#2a2350" : "#332b5e"} />
                  </svg>
                </i>
              );
            })}
          </span>
        );
      })}
      <i className="absolute inset-x-0 bottom-0 z-[9] block h-1/3 bg-[linear-gradient(transparent,rgba(16,6,40,0.62))]" />
    </span>
  );
}

export type Light = "warm" | "party" | "spot" | "wait";
const SHADE: Record<Light, string> = { warm: "linear-gradient(rgba(40,12,70,0.12),transparent 40%)", party: "linear-gradient(rgba(38,8,84,0.42),rgba(60,10,90,0.12) 55%)", spot: "linear-gradient(rgba(14,6,44,0.78),rgba(20,8,56,0.66))", wait: "linear-gradient(rgba(26,8,60,0.35),rgba(30,8,60,0.25))" };

/** The lights of the seats go down with the ones of the hall. */
const DIM: Record<Light, number> = { warm: 0.92, party: 0.72, spot: 0.42, wait: 0.62 };

/**
 * `band`: how much of the height belongs to the seats. `screen`: what is on the big screen of the stage, `children`: who stands
 * on the stage, behind the audience.
 */
export default function HallScene({ hall, full, concept, tones, name, view, light = "warm", hold, band = 40, tall = 100, x = 0.5, eye, screen, children, className = "" }: {
  hall: Hall; full: number; concept: Concept | null; tones?: Tones; name?: string; view: "wide" | "half" | "phone"; light?: Light; hold?: Hold; band?: number; tall?: number; x?: number; eye?: { zoom: number; drop: number }; screen?: ReactNode; children?: ReactNode; className?: string;
}) {
  const { zoom, drop } = eye ?? EYE[hall], look = concept ? CONCEPT_LOOK[concept] : null, lights = tones ?? ANY_LIGHT;
  return (
    <div aria-hidden="true" data-light={light} className={`absolute inset-0 overflow-hidden bg-[#2a1848] [container-type:size] ${className}`}>
      <div className="ms-hall" style={{ "--fx": x, "--zoom": zoom, "--drop": drop, "--tall": tall } as CSSProperties}>
        {look ? <i className="absolute inset-0 opacity-45 mix-blend-color transition-[background] duration-500" style={{ background: look.wall }} /> : null}
        {/* The big screen, always on: what is coming is drawn on it. */}
        <span className="absolute left-[24.5%] top-[24.6%] block h-[28.6%] w-[51.4%] overflow-hidden [container-type:size]" style={{ background: `linear-gradient(${look?.lamp ?? "#ffe9fb"}, ${look?.pale ?? "#fff"} 70%)` }}><i className="absolute inset-0 opacity-30" style={{ backgroundImage: `radial-gradient(${look?.hot ?? "#ff5fa2"} 26%, transparent 28%)`, backgroundSize: "5cqh 5cqh", maskImage: "linear-gradient(120deg,#000,transparent 45%)" }} />{screen}</span>
        <i className="absolute left-[24.5%] top-[24.6%] block h-[28.6%] w-[51.4%] shadow-[inset_0_0_0_0.18cqw_#160c28]" />
        <Glow x={672} y={300} r={520} c="rgba(255,226,250,0.5)" />
        {/* Small lamps along the garland of hearts. */}
        {range(16).map((i) => <Glow key={i} x={150 + i * 70} y={i % 5 === 2 ? 104 : 70 + ((i * 23) % 40)} r={20} c="#fff2c0" cls="ms-twinkle" d={roll(i, 2) * 3.4} />)}
        {range(7).map((i) => { const left = i % 2 === 0; return <svg key={i} viewBox="0 0 60 130" className="ms-float absolute w-[5.5%] overflow-visible" style={{ left: `${left ? 13 + i * 1.6 : 78 + i * 1.2}%`, top: `${30 + ((i * 17) % 22)}%`, animationDelay: `${-i * 0.8}s` }}><path d="M30 68q-10 26 2 60" fill="none" stroke={INK} strokeWidth="2.500" /><path d="M30 4C50 4 58 22 54 38 50 56 38 66 30 68 22 66 10 56 6 38 2 22 10 4 30 4Z" fill={lights[i % 3]} stroke={INK} strokeWidth="4" /><path d="M16 26C18 18 22 14 28 13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></svg>; })}
      </div>
      {/* The floor between the stage and the seats, where the painting ends on a tall window. */}
      <i className="absolute inset-x-0 bottom-0 block bg-[linear-gradient(transparent,#2a1848_26%,#1b0f38)]" style={{ height: `${band + 6}%` }} />
      <i className="absolute inset-0 block transition-[background] duration-700" style={{ background: SHADE[light] }} />
      {light === "party" ? <span className="absolute inset-x-0 top-0 block h-[72%] mix-blend-screen">{range(5).map((i) => <i key={i} className="ms-showbeam absolute top-[-4%] block h-full w-[22%]" style={{ left: `${i * 20 - 1}%`, "--tilt": `${(2 - i) * 8}deg`, animationDelay: `${-i * 1.3}s`, background: `linear-gradient(${lights[i % 3]}bb, transparent 88%)`, clipPath: "polygon(44% 0, 56% 0, 100% 100%, 0 100%)" } as CSSProperties} />)}</span> : null}
      {children}
      <Audience hall={hall} full={full} tones={lights} view={view} hold={hold ?? (light === "spot" ? "calm" : "sticks")} name={name} className="z-[3]" style={{ height: `${band}%`, filter: `brightness(${DIM[light]})`, transition: "filter 0.7s" }} />
    </div>
  );
}

/** The name of the fan club, when it has one: written on the cards. */
export const clubOf = (game: GameState) => roadOf(game).fandom?.name ?? roadOf(game).groupName ?? undefined;

/** Two halves of velvet. `open` 0..1: how far each half went to its side. */
export function Curtain({ open, tint = "#a3125a", fast = false }: { open: number; tint?: string; fast?: boolean }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] block overflow-hidden">
      {[0, 1].map((k) => (
        <i key={k} className="absolute inset-y-[-3%] block w-[54%]" style={{ [k ? "right" : "left"]: "-2%", transform: `translateX(${(k ? 1 : -1) * open * 88}%) scaleX(${1 - open * 0.35})`, transformOrigin: k ? "100% 0" : "0 0", transition: fast ? "none" : "transform 1.7s cubic-bezier(0.65, 0, 0.35, 1)" }}>
          <i className="ms-drape absolute inset-0 block border-b-[5px] border-[#160c28]" style={{ animationDelay: `${-k * 2.3}s`, background: `linear-gradient(rgba(255,255,255,0.12), transparent 22%, rgba(10,0,30,0.5)), repeating-linear-gradient(90deg, rgba(16,0,34,0.55) 0 0.5rem, transparent 1.6rem 2.6rem, rgba(255,220,240,0.24) 3.1rem 3.4rem, transparent 4rem 4.6rem, rgba(16,0,34,0.55) 5.2rem), ${tint}`, boxShadow: `inset ${k ? 6 : -6}px 0 0 ${INK}` }}>
            <i className="absolute inset-x-0 bottom-0 block h-5 border-t-[4px] border-[#160c28] bg-[repeating-linear-gradient(90deg,#ffe27a_0_0.4rem,#d99a2a_0.4rem_0.7rem)] lg:h-8" />
          </i>
        </i>
      ))}
      <i className="absolute inset-x-0 top-0 block h-[8%] border-b-[4px] border-[#160c28]" style={{ background: `linear-gradient(rgba(10,0,30,0.45), transparent), repeating-linear-gradient(90deg, rgba(16,0,34,0.5) 0 0.4rem, transparent 1.2rem 2.4rem), ${tint}` }} />
    </span>
  );
}
