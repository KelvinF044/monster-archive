import type { CSSProperties } from "react";

/**
 * The people who wait for the group (package P4): dark figures seen from behind with a thin line of light, raised
 * lightsticks and cardboard signs. One unit = the width of a person (`size`), so the same crowd stands on the
 * sidewalk of the building, on the road, in the naming window and on release night. Only the sticks and the two
 * rows move, with transform.
 */
export type Tones = readonly [string, string, string];
/** Before the fan club has a colour of its own, everybody brings a different light. */
export const ANY_LIGHT: Tones = ["#ff8fc0", "#ffe9a8", "#c9b6ff"];

export const HAIR: string[] = [
  // bob, long, ponytail, buns, cap, waves
  "M18 38C13 20 17 8 30 8s17 12 12 30c-7 4-17 4-24 0Z",
  "M16 62C13 34 13 8 30 8s17 26 14 54c-4-3-7 2-12-1-5 4-12-2-16 1Z",
  "M19 23C19 12 23 8 30 8s11 4 11 15-4 15-11 15-11-5-11-15ZM33 9c12-8 20 2 17 15-2 8 2 13-2 19-5-6-9-12-8-20Z",
  "M19 24C19 13 23 9 30 9s11 4 11 15-4 14-11 14-11-4-11-14ZM14 10a6 6 0 1 1 12 0 6 6 0 0 1-12 0ZM34 10a6 6 0 1 1 12 0 6 6 0 0 1-12 0Z",
  "M19 24C19 12 23 8 30 8s11 4 11 16c0 9-4 14-11 14s-11-5-11-14ZM17 19C18 5 42 5 43 19c6 0 9 2 10 4-12 1-24 0-36-4Z",
  "M15 50c-6-4 2-9-1-16C10 18 17 8 30 8s20 10 16 26c-3 7 5 12-1 16-4-4-9 2-15-1-6 3-11-3-15 1Z",
];

export function Body({ kind, dark, rim }: { kind: number; dark: string; rim: string }) {
  return (
    <svg viewBox="0 0 60 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      <path d="M6 100C6 62 14 46 25 43V35h10v8c11 3 19 19 19 57Z" fill={dark} stroke={rim} strokeWidth="1.700" strokeOpacity="0.75" />
      <path d={HAIR[kind % HAIR.length]} fill={dark} stroke={rim} strokeWidth="1.700" strokeOpacity="0.95" />
    </svg>
  );
}

/** Our star with two little horns, inside every lightstick. */
export const HORN_STAR = "M0-8.500 2.300-3.200 8-2.700 3.700 1.100 5 6.900 0 3.900-5 6.900-3.700 1.100-8-2.700-2.300-3.200ZM-3.300-6C-3.800-9.300-6-11-8-11.200-8-8.400-7-6-5.600-4.300ZM3.300-6C3.800-9.300 6-11 8-11.200 8-8.400 7-6 5.600-4.300Z";

/** A raised arm. The pivot is the shoulder, at the bottom. */
export function Arm({ tone, dark, rim }: { tone: string; dark: string; rim: string }) {
  return (
    <svg viewBox="0 0 40 110" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      <circle cx="20" cy="16" r="30" fill={tone} opacity="0.2" /><circle cx="20" cy="16" r="19" fill={tone} opacity="0.32" />
      <path d="M12 110C11 84 15 74 16 56h8c1 18 5 28 4 54Z" fill={dark} stroke={rim} strokeWidth="1.600" strokeOpacity="0.7" />
      <rect x="17" y="26" width="6" height="30" rx="2.500" fill="#140c26" stroke={tone} strokeWidth="1.200" />
      <circle cx="20" cy="16" r="11.500" fill={tone} stroke="#fff" strokeWidth="1.600" /><path d={HORN_STAR} transform="translate(20 17) scale(0.85)" fill="#fff" />
    </svg>
  );
}

/** Cardboard, tape and a heart (or the name, when there is one and it fits). */
export function Sign({ tone, text, dark, turn }: { tone: string; text?: string; dark: string; turn: number }) {
  return (
    <svg viewBox="0 0 90 110" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      <path d="M22 110 30 48M68 110 60 48" stroke={dark} strokeWidth="11" strokeLinecap="round" />
      <g transform={`rotate(${turn} 45 28)`}>
        <rect x="2" y="4" width="86" height="48" rx="4" fill="#fff7ea" stroke="#2a1636" strokeWidth="2.500" /><rect x="6" y="8" width="78" height="40" rx="2" fill="none" stroke={tone} strokeWidth="2.500" strokeDasharray="5 4" />
        {text ? <text x="45" y="35" textAnchor="middle" fontSize={Math.min(20, 118 / Math.max(5, text.length))} fontWeight="900" fill="#2a1636" fontFamily="system-ui, sans-serif">{text}</text>
          : <path d="M45 42C26 30 23 20 27 15c5-6 14-4 18 4 4-8 13-10 18-4 4 5 1 15-18 27Z" fill={tone} stroke="#2a1636" strokeWidth="2.200" />}
      </g>
    </svg>
  );
}

const roll = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Where people stand at each step of the hype, in percent of the width; `back` is the row farther from us. */
type Spot = { x: number; back: boolean; light: boolean; sign: boolean };
function spots(step: number): Spot[] {
  if (step <= 0) return [];
  if (step === 1) return [{ x: 14, back: false, light: false, sign: false }];
  const list: Spot[] = [], n = step === 2 ? 5 : step === 3 ? 13 : 24;
  for (let i = 0; i < n; i += 1) {
    const back = step > 2 && i % 2 === 1, from = step === 2 ? 7 : step === 3 ? 4 : 1, to = step === 2 ? 34 : step === 3 ? 82 : 99;
    list.push({ x: from + ((to - from) * (i + 0.5)) / n + (roll(i, 1) - 0.5) * 3, back, light: step > 2 ? roll(i, 2) < 0.68 : i % 2 === 0, sign: step > 2 ? i % 6 === 2 : i === 3 });
  }
  return list.sort((a, b) => Number(b.back) - Number(a.back));
}

/** `size`: width of one person, any CSS length. `name`: written on some of the signs. */
export function Fans({ step, tones = ANY_LIGHT, size, name, dark = "#170d2b", className = "", calm = false }: {
  step: number; tones?: Tones; size: string; name?: string; dark?: string; className?: string; calm?: boolean;
}) {
  return (
    <span aria-hidden="true" data-testid="fans" data-step={step} className={`pointer-events-none absolute inset-x-0 bottom-0 block ${className}`} style={{ fontSize: size, height: "1.67em" }}>
      {step <= 1 ? <i className="ms-walker absolute bottom-0 block" style={{ width: "1em", height: "1.67em" }}><i className="ms-steps absolute inset-0"><Body kind={4} dark={dark} rim={tones[2]} /></i></i> : null}
      {spots(step).map((s, i) => {
        const tone = tones[i % 3], side = roll(i, 3) < 0.5 ? -1 : 1, big = (s.back ? 0.86 : 1) * (0.94 + roll(i, 4) * 0.14);
        return (
          <i key={i} className={`absolute block ${calm ? "" : "ms-hop"}`} style={{ left: `${s.x}%`, bottom: s.back ? "0.34em" : `${-0.18 + roll(i, 5) * 0.12}em`, width: `${big}em`, height: `${big * 1.67}em`, marginLeft: `${-big / 2}em`, animationDelay: `${-roll(i, 6) * 1.6}s` } as CSSProperties}>
            {s.sign ? <i className="ms-stick absolute block" style={{ left: "-0.25em", bottom: "0.72em", width: "1.5em", height: "1.83em", "--a": "3deg" } as CSSProperties}><Sign tone={tone} dark={dark} text={i % 12 === 2 ? name : undefined} turn={side * 4} /></i> : null}
            <Body kind={i * 5 + step} dark={dark} rim={tone} />
            {s.light && !s.sign ? <i className="ms-stick absolute block" style={{ left: side < 0 ? "-0.14em" : "0.6em", bottom: "0.42em", width: "0.54em", height: "1.48em", "--a": `${9 + roll(i, 7) * 6}deg`, animationDelay: `${-roll(i, 8) * 0.5}s` } as CSSProperties}><Arm tone={tone} dark={dark} rim={tone} /></i> : null}
          </i>
        );
      })}
    </span>
  );
}

/** One lightstick, big: the window where its colour is chosen. */
export function Lightstick({ tones, className = "" }: { tones: Tones; className?: string }) {
  return (
    <svg viewBox="0 0 120 300" aria-hidden="true" className={`overflow-visible ${className}`}>
      <circle cx="60" cy="66" r="112" fill={tones[0]} opacity="0.16" /><circle cx="60" cy="66" r="82" fill={tones[0]} opacity="0.26" />
      <path d="M46 122h28l-4 150a10 10 0 0 1-20 0Z" fill="#221539" stroke="#2a1636" strokeWidth="5" strokeLinejoin="round" /><path d="M52 132l2 132" stroke="#8f7fc0" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <circle cx="60" cy="176" r="8" fill={tones[1]} stroke="#fff" strokeWidth="2.500" /><path d="M38 108h44l-5 20H43Z" fill={tones[1]} stroke="#2a1636" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="60" cy="62" r="50" fill={tones[0]} stroke="#2a1636" strokeWidth="5" /><circle cx="60" cy="62" r="45" fill={tones[1]} opacity="0.65" /><circle cx="60" cy="62" r="33" fill={tones[2]} opacity="0.75" />
      <path d={HORN_STAR} transform="translate(60 66) scale(3.200)" fill="#fff" stroke={tones[0]} strokeWidth="0.900" strokeLinejoin="round" /><path d="M24 48C28 32 38 22 50 20" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
