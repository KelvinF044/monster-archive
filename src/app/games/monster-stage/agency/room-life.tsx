import type { CSSProperties, ReactNode } from "react";

import { paneWeather, WeatherPane } from "./season";

/**
 * What moves inside each room, placed over the painted background in the picture's own coordinates
 * (0..100 % of the art), so it stays on the lamp, the mirror or the mixer at any size.
 */
export type RoomKey = "rest" | "studio" | "dorm" | "practice" | "rap" | "vocal" | "office" | "lobby" | "cafe";

/** Pictures wider than the room are cut at the sides; the others are cut above and below. */
const WIDE: RoomKey[] = ["rest", "dorm"];

/** Panes that look outside (for snow and rain) and the shaft of light that comes in from them. */
const PANES: Partial<Record<RoomKey, string>> = {
  rest: "75% 15%, 100% -8%, 100% 40%, 91% 48%, 86% 58%, 75% 60%",
  office: "66% 12%, 100% -12%, 100% 92%, 66% 58%",
  lobby: "16.5% 6%, 31% 22%, 31% 71%, 16.5% 83%",
};
const SHAFTS: Partial<Record<RoomKey, { poly: string; dir: number }>> = {
  rest: { poly: "76% 22%, 100% 0%, 100% 74%, 62% 100%, 18% 100%", dir: 250 },
  office: { poly: "66% 14%, 100% 0%, 100% 86%, 58% 100%, 14% 100%", dir: 245 },
  lobby: { poly: "17% 8%, 31% 24%, 86% 100%, 26% 100%, 17% 80%", dir: 120 },
  vocal: { poly: "18% 28%, 24% 32%, 66% 100%, 20% 100%, 18% 80%", dir: 125 },
};

/** The picture of a room before its works. Only the café has one of its own: the others are the same room in the dark. */
export const beforeWorks = (room: RoomKey) => (room === "cafe" ? "cafe-old" : room);

const url = (name: string) => `url(/games/monster-stage/rooms/${name}.webp)`;

/** The painted room, by day and by night, with everything that lives in it. */
export function RoomArt({ room, busy, locked, month }: { room: RoomKey; busy: boolean; locked: boolean; month: number }) {
  const wide = WIDE.includes(room);
  const box: CSSProperties = { aspectRatio: wide ? "960 / 548" : "960 / 624", ...(wide ? { height: "100%" } : { width: "100%" }) };
  if (locked) {
    // Closed rooms do not move: one grey picture, and a flat night tint.
    return (
      <>
        <div className="absolute inset-0 bg-cover bg-center grayscale" style={{ backgroundImage: url(beforeWorks(room)) }} />
        <div className="absolute inset-0 bg-[#070a26]/45 opacity-0" data-sky="night" />
      </>
    );
  }
  const shaft = SHAFTS[room];
  const pane = PANES[room];
  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={box} aria-hidden="true">
      <div className="absolute inset-0 bg-cover" style={{ backgroundImage: url(room === "rest" ? "rest-day" : room) }} />
      <div className="absolute inset-0 bg-cover opacity-0" data-sky="night" style={{ backgroundImage: url(`${room}-night`) }} />
      {pane && paneWeather(month) ? <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `polygon(${pane})` }}><WeatherPane month={month} /></div> : null}
      {shaft ? (
        <>
          <div data-sky="sun" className="absolute inset-0" style={{ clipPath: `polygon(${shaft.poly})`, background: `linear-gradient(${shaft.dir}deg, rgba(255,246,214,0.5), rgba(255,240,200,0.12) 62%, transparent 85%)` }} />
          <div data-sky="dusk" className="absolute inset-0 opacity-0" style={{ clipPath: `polygon(${shaft.poly})`, background: `linear-gradient(${shaft.dir}deg, rgba(255,138,76,0.62), rgba(255,110,120,0.22) 62%, transparent 88%)` }} />
        </>
      ) : null}
      <div data-sky="dusk" className="absolute inset-0 bg-gradient-to-t from-[#ff7ab8]/10 to-[#ff8a4c]/20 opacity-0" />
      <RoomLoops room={room} busy={busy} />
    </div>
  );
}

const at = (x: number, y: number, w: number, h = w, extra: CSSProperties = {}): CSSProperties => ({ left: `${x - w / 2}%`, top: `${y - h / 2}%`, width: `${w}%`, height: `${h}%`, ...extra });
/** Round things keep round: the art is wider than tall. */
const dot = (x: number, y: number, w: number, color: string, extra: CSSProperties = {}): CSSProperties => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, background: `radial-gradient(circle, ${color}, transparent 70%)`, ...extra });
const DOT = "absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full";

const FAIRY: [number, number][] = [[30.5, 16], [33, 22.5], [37.5, 25], [42, 26.2], [47, 26.8], [52, 26.2], [57, 25], [62, 22.5], [66, 18], [70, 10.5], [74, 4.5]];
/** EQ bars of the rap room: how tall each one gets, and its own time. */
const EQ = [0.55, 0.8, 1, 0.7, 0.9, 0.6, 0.95, 0.75, 1, 0.65, 0.85, 0.5];

function RoomLoops({ room, busy }: { room: RoomKey; busy: boolean }): ReactNode {
  switch (room) {
    case "rest":
      return (
        <>
          {[0, 1].map((g) => (
            <span key={g} className={`ms-twinkle absolute inset-0 ${g ? "[animation-delay:-1.7s]" : ""}`}>
              {FAIRY.filter((_, i) => i % 2 === g).map(([x, y]) => <i key={x} className={DOT} style={dot(x, y, 4.6, "rgba(255,226,150,0.95) 12%, rgba(255,190,90,0.4) 34%")} />)}
            </span>
          ))}
          {/* The television: slow changes of colour, like a film. */}
          <i className="ms-tv absolute rounded-[1px] bg-gradient-to-tr from-[#5ad1ff]/50 via-[#b394ff]/25 to-[#ff9fd0]/50" style={at(51, 47.6, 15.4, 15.6)} />
          <i className={`ms-lamp ${DOT}`} style={dot(65.5, 52, 21, "rgba(255,214,140,0.6)")} />
        </>
      );
    case "practice":
      return (
        <>
          {/* A glint crosses the mirror wall. */}
          <span className="absolute inset-0 overflow-hidden" style={{ clipPath: "polygon(12% 18%, 77% 18%, 77% 76%, 12% 76%)" }}>
            <i className="ms-glint absolute inset-y-0 left-0 w-[34%] bg-[linear-gradient(100deg,transparent_12%,rgba(255,255,255,0.5)_38%,rgba(255,255,255,0.12)_46%,rgba(214,250,255,0.6)_54%,transparent_80%)]" />
          </span>
          {busy ? (
            <>
              <i className="ms-pool absolute rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,122,184,0.6),transparent)]" style={at(32, 90, 40, 22)} />
              <i className="ms-pool absolute rounded-[50%] bg-[radial-gradient(closest-side,rgba(90,209,255,0.55),transparent)] [animation-delay:-0.97s]" style={at(68, 90, 40, 22)} />
              <Wave x={79} y={16} size={11} color="#ff7ab8" />
              <Wave x={71} y={34} size={8} color="#5ad1ff" />
            </>
          ) : null}
        </>
      );
    case "rap":
      return (
        <>
          <span className={`absolute flex items-end gap-[1.2%] ${busy ? "opacity-90" : "opacity-45"}`} style={{ left: "3%", bottom: "20%", width: "60%", height: "34%" }}>
            {EQ.map((h, i) => (
              <span key={i} className="flex h-full flex-1 items-end" style={{ transform: `scaleY(${h * (busy ? 1 : 0.45)})`, transformOrigin: "bottom" }}>
                <i className="ms-eq h-full w-full rounded-t-[1px] bg-gradient-to-t from-[#ff3d95] via-[#b394ff]/90 to-[#5ff3ff]" style={{ animationDuration: `${(busy ? 4.4 : 8.5) * (0.92 + ((i * 7) % 5) * 0.13)}s`, animationDelay: `${-((i * 5) % 7) * 0.93}s` }} />
              </span>
            ))}
          </span>
          {/* The record turns: a sheen that goes round, flattened like the disc. */}
          <span className="absolute overflow-hidden rounded-[50%]" style={at(88.4, 71.6, 19.5, 11)}>
            <i className={`ms-vinyl absolute left-0 top-1/2 aspect-square w-full bg-[conic-gradient(transparent_0_8%,rgba(255,255,255,0.5)_14%,transparent_20%_58%,rgba(255,255,255,0.35)_64%,transparent_70%)] ${busy ? "" : "[animation-duration:18s]"}`} />
          </span>
          {busy ? <><Wave x={81.6} y={35} size={9} color="#c8ff6a" /><Wave x={82} y={54} size={9} color="#c8ff6a" late /></> : null}
          <i className={`ms-lamp ${DOT}`} style={dot(93, 15, 24, "rgba(255,206,110,0.55)")} />
        </>
      );
    case "vocal":
      return (
        <>
          {(busy ? [0, 1, 2] : [0]).map((i) => (
            <span key={i} className="ms-note absolute text-[#5b2fd6]" style={{ left: `${40 + i * 9}%`, top: "50%", width: "5.5%", animationDelay: `${-i * 1.5}s`, animationDuration: busy ? "4.5s" : "7s" }}>
              <svg viewBox="0 0 16 20" aria-hidden="true" className="block w-full">
                {i % 2 ? <path d="M5 16.2V4l9-2.4v12M5 7.6l9-2.4" fill="none" stroke="currentColor" strokeWidth="1.8" /> : <path d="M9 15.6V2c.6 3 4.6 3.4 4.4 7.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
                <ellipse cx={i % 2 ? 3.4 : 7} cy="16.4" rx="3" ry="2.3" fill="currentColor" />
                {i % 2 ? <ellipse cx="12.4" cy="13.8" rx="3" ry="2.3" fill="currentColor" /> : null}
              </svg>
            </span>
          ))}
          {busy ? <><Wave x={64.5} y={47.5} size={8} color="#7c3aed" /><Wave x={64.5} y={47.5} size={8} color="#ff3d95" late /></> : null}
        </>
      );
    case "office":
      return (
        <>
          <i className={`ms-lamp ${DOT}`} style={dot(34.2, 48, 17, "rgba(255,210,130,0.75)")} />
          <i className="ms-tv absolute rounded-[1px] bg-[#bfe3ff]/45" style={at(45.4, 53, 7.6, 9)} />
          <span data-sky="sun" className="absolute inset-0">
            {[[52, 60], [40, 74], [60, 80], [30, 86]].map(([x, y], i) => <i key={x} className={`ms-mote ${DOT} bg-white/90`} style={{ left: `${x}%`, top: `${y}%`, width: "0.9%", animationDelay: `${-i * 2.1}s` }} />)}
          </span>
        </>
      );
    case "lobby":
      return (
        <>
          {/* Lights of a car passing by the glass door. */}
          <span className="absolute inset-0 overflow-hidden" style={{ clipPath: `polygon(${PANES.lobby})` }}>
            <i className="ms-pass absolute inset-y-0 left-0 w-[12%] bg-[linear-gradient(95deg,transparent,rgba(255,244,205,0.85)_45%,transparent)]" />
          </span>
          {busy ? <i className={`ms-lamp ${DOT}`} style={dot(50, 26, 46, "rgba(255,222,160,0.35)")} /> : null}
        </>
      );
    case "cafe":
      return (
        <>
          {[0, 1, 2].map((i) => <i key={i} className="ms-steam absolute aspect-[2/3] w-[11%] rounded-full bg-[radial-gradient(closest-side,rgba(188,199,228,0.9),transparent)]" style={{ left: `${13 + i * 4}%`, top: "34%", animationDelay: `${-i * 1.3}s` }} />)}
          <i className="ms-lamp absolute bg-[radial-gradient(closest-side,rgba(255,250,190,0.5),transparent)]" style={at(52, 9, 70, 24)} />
        </>
      );
    case "studio":
      return (
        <>
          {[0, 1].map((g) => (
            <span key={g} className={`ms-twinkle absolute inset-0 ${g ? "[animation-delay:-1.7s]" : ""}`}>
              {[[6, 30], [9, 33], [12, 30], [5, 45], [8, 45], [11, 46], [7, 71], [10, 70]].filter((_, i) => i % 2 === g).map(([x, y]) => <i key={`${x}-${y}`} className={DOT} style={dot(x, y, 2.4, g ? "rgba(120,255,200,0.95) 20%" : "rgba(255,90,140,0.95) 20%")} />)}
            </span>
          ))}
          <i className="ms-tv absolute bg-[#8fd0ff]/45" style={at(29.4, 50, 11.4, 10.5)} />
          <i className="ms-tv absolute bg-[#c9a2ff]/45 [animation-delay:-2s]" style={at(42.4, 50, 11.4, 10.5)} />
        </>
      );
    case "dorm":
      return <i className={`ms-lamp ${DOT}`} style={dot(50, 8, 26, "rgba(255,226,160,0.4)")} />;
  }
}

/** Ring of sound from a loudspeaker or a microphone. */
function Wave({ x, y, size, color, late = false }: { x: number; y: number; size: number; color: string; late?: boolean }) {
  return (
    <span className={DOT} style={{ left: `${x}%`, top: `${y}%`, width: `${size}%` }}>
      <i className={`ms-wave block h-full w-full rounded-full border-[0.22cqw] ${late ? "[animation-delay:-0.95s]" : ""}`} style={{ borderColor: color }} />
    </span>
  );
}
