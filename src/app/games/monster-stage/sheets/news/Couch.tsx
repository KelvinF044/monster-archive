import * as m from "motion/react-m";
import type { CSSProperties, ReactNode } from "react";

import type { Expression } from "../../expressions";
import { SPRING } from "../../motion-tokens";
import { BodyArt, reachOf, type Body } from "../../screens/scene/body";

const INK = "#160c28";
export type Sitting = { body: Body; expression: Expression; speaks: boolean };

/**
 * The couch of the office, seen from the front (package P5): who watches, with a blanket on the knees and a bowl of
 * popcorn, and Han Seol leaning on the back of it when she has something to say. It fills its parent (a size container).
 */
export default function Couch({ people, mentor, light, children }: { people: Sitting[]; mentor: Sitting | null; light: string; children?: ReactNode }) {
  const n = people.length;
  return (
    <div className="absolute inset-0 [container-type:size]" style={{ "--h": "min(17.5cqh, 11.5cqw)" } as CSSProperties}>
      <span aria-hidden="true" className="absolute inset-x-[2%] bottom-0 block h-[66%]">
        <svg viewBox="0 0 600 260" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" strokeLinejoin="round">
          <path d="M64 260V74C64 34 92 14 132 14H290c8 0 10 6 10 6s2-6 10-6H468c40 0 68 20 68 60V260Z" fill="#8c4fd0" stroke={INK} strokeWidth="8" />
          <path d="M80 250V80c0-34 22-50 54-50H284c6 0 10 6 10 12V250Z" fill="#a267e6" /><path d="M306 250V42c0-6 4-12 10-12H466c32 0 54 16 54 50V250Z" fill="#a267e6" />
          <path d="M300 20V250" stroke={INK} strokeWidth="6" /><path d="M96 74c4-18 18-28 38-28H264M330 46H462" stroke="#c99bff" strokeWidth="8" strokeLinecap="round" fill="none" opacity="0.8" />
          <g fill={INK}>{[186, 414].map((x) => <circle key={x} cx={x} cy="104" r="6" />)}</g>
        </svg>
      </span>
      {mentor ? (
        <m.span key="mentor" initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0, transition: SPRING.modal }} className="absolute inset-0 z-[1] [clip-path:inset(-40%_0_61%_0)]">
          <Someone who={mentor} x={n === 1 ? 74 : 50} y={18} light={light} />
        </m.span>
      ) : null}
      {people.map((p, i) => <Someone key={p.body.key} who={p} x={n === 1 ? 42 : 29 + i * 42} y={44} light={light} front />)}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 z-[3] block h-[27%]">
        <svg viewBox="0 0 600 110" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" strokeLinejoin="round">
          {n ? <><path d="M92 120V52c30-26 66-32 104-28s72 8 104 0 70-6 104-2 74 6 104 32v66Z" fill="#ffd23d" stroke={INK} strokeWidth="7" /><path d="M96 62c70-30 130 0 206-14s140-14 204 10M94 92c80-20 140 4 208-6s140-10 206 4" stroke="#ff5f8f" strokeWidth="10" fill="none" /><path d="M170 26c-6 34-4 60 0 90M300 24c4 40 2 60 0 92M430 22c8 34 4 60 2 94" stroke="#fff6dd" strokeWidth="7" fill="none" /></>
            : <path d="M92 120V48H508V120Z" fill="#a267e6" stroke={INK} strokeWidth="7" />}
          <path d="M8 120V34C8 6 24-10 52-10S96 6 96 34v86ZM504 120V34c0-28 16-44 44-44s44 16 44 44v86Z" fill="#7a3fc0" stroke={INK} strokeWidth="8" /><path d="M24 34c0-18 10-28 28-28M520 34c0-18 10-28 28-28" stroke="#c99bff" strokeWidth="8" strokeLinecap="round" fill="none" />
        </svg>
        <svg viewBox="0 0 120 90" className="absolute bottom-[8%] left-1/2 h-[82%] lg:left-[37%] -translate-x-1/2 overflow-visible" strokeLinejoin="round"><g fill="#fff4d0" stroke={INK} strokeWidth="4">{[[30, 26], [46, 16], [62, 24], [76, 14], [90, 26], [54, 30], [80, 32]].map(([x, y], i) => <path key={i} d={`M${x} ${y}c-10 2-14-8-8-13 2-9 14-9 16-1 9 0 10 12 1 14-3 5-8 4-9 0Z`} />)}</g><path d="M18 34H102L92 86H28Z" fill="#fff" stroke={INK} strokeWidth="5" /><path d="M34 36l4 48h12l-2-48ZM62 36v48h12l4-48Z" fill="#ff4f7d" /><path d="M18 34H102L92 86H28Z" fill="none" stroke={INK} strokeWidth="5" /></svg>
      </span>
      {children}
    </div>
  );
}

function Someone({ who, x, y, light, front = false }: { who: Sitting; x: number; y: number; light: string; front?: boolean }) {
  return (
    <span className={`absolute block ${front ? "z-[2]" : ""}`} style={{ left: `${x}cqw`, top: `max(${y}cqh, calc(100cqh - var(--h) * ${reachOf(who.body).toFixed(2)}))` }}>
      <span key={who.speaks ? "on" : "off"} className={`block ${who.speaks ? "ms-stepup" : ""}`} style={{ transformOrigin: "0 200%" }}>
        <span className={who.speaks ? "" : "ms-breathe block"}>
          <BodyArt body={who.body} expression={who.expression} marks={who.expression !== "normal"} />
        </span>
      </span>
      {/* The light of the screen on her. */}
      <i className="ms-tv pointer-events-none absolute left-0 top-0 block aspect-square w-[calc(var(--h)*4)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30" style={{ background: `radial-gradient(closest-side, ${light}, transparent)`, mixBlendMode: "screen" }} />
    </span>
  );
}
