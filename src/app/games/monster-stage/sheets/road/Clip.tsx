"use client";

import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getRoadCopy } from "../../content/road-copy";
import type { Attr } from "../../engine";
import type { Expression } from "../../expressions";
import { shortName } from "../../phone";
import type { IntroVideo } from "../../road";
import type { Take } from "../../road/filming";
import IdeaSet, { IDEA_INK } from "./IdeaSet";
import Person from "./person";

/** Seconds of each of the three moments of a clip, one for each line she says: 7.2 s in all. */
export const BEAT_MS = 2400;
/** How she moves in each idea (classes of the living agency in game.css). */
const MOVE: Record<Attr, string> = { vocal: "ms-live-sing", dance: "ms-live-dance", rap: "ms-live-rap", visual: "", charisma: "", variety: "ms-live-fun" };
/** Faces of the story of each idea; the one of her take wins when it went well. */
const FACES: Record<Attr, [Expression, Expression, Expression]> = {
  vocal: ["normal", "happy", "excited"], dance: ["sad", "normal", "excited"], rap: ["normal", "happy", "excited"], visual: ["normal", "normal", "excited"], charisma: ["normal", "normal", "excited"], variety: ["happy", "excited", "happy"],
};
const faceAt = (format: Attr, takes: Take[], i: number): Expression => (takes[i] && takes[i].mark !== "miss" ? takes[i].expression : takes[i]?.expression ?? FACES[format][i]);

/**
 * Her introduction video, made by code from her idea: three moments with their own framing, what she says under her,
 * and something of the idea happening (the door, the lamp, the shopping list, the minute, the countdown, the tour).
 */
export default function Clip({ video: v, locale, playing, onBeat, onEnd, className = "" }: {
  video: Pick<IntroVideo, "who" | "format" | "takes">; locale: Locale; playing: boolean; onBeat?: (beat: number) => void; onEnd?: () => void; className?: string;
}) {
  const [beat, setBeat] = useState(0);
  const says = getRoadCopy(locale).videos[v.format].says, given = shortName(v.who.name);
  const told = useRef({ onBeat, onEnd });
  useEffect(() => { told.current = { onBeat, onEnd }; });
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      if (beat < 2) { setBeat(beat + 1); told.current.onBeat?.(beat + 1); } else told.current.onEnd?.();
    }, BEAT_MS);
    return () => window.clearTimeout(id);
  }, [playing, beat]);
  const face = faceAt(v.format, v.takes, beat);
  return (
    <span data-testid="clip" data-beat={beat} className={`absolute inset-0 block overflow-hidden bg-[#120b20] [container-type:size] ${playing ? "" : "ms-paused"} ${className}`}>
      <span key={beat} className={`absolute inset-0 block ${["ms-cam-in", "ms-cam-side", "ms-cam-close"][beat]}`}>
        <IdeaSet format={v.format} beat={beat} />
        {v.format === "charisma" ? <Countdown beat={beat} /> : null}
        <Person face={v.who.face} expression={face} y={v.format === "dance" ? 40 : 44} half="min(15.500cqh, 20cqw)" move={v.format === "charisma" && beat === 2 ? "ms-live-fun" : v.format === "dance" && beat === 0 ? "ms-live-idle" : MOVE[v.format] || "ms-live-idle"} />
      </span>
      <Happening key={`h${beat}`} format={v.format} beat={beat} />
      {playing ? <span key={`s${beat}`} aria-live="off" className="ms-rise absolute inset-x-[5%] bottom-[7%] block text-center"><span className="inline-block max-w-full rounded-[0.5em] bg-black/75 px-[0.7em] py-[0.35em] font-bold leading-snug text-white" style={{ fontSize: "clamp(0.8rem, 4.4cqmin, 1.5rem)" }}>{says[beat].replaceAll("{n}", given)}</span></span> : null}
      <i aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(75%_75%_at_50%_45%,transparent_60%,rgba(10,4,24,0.5))]" />
    </span>
  );
}

/** Ten seconds without smiling, behind her. */
const Countdown = ({ beat }: { beat: number }) => (
  <span aria-hidden="true">{(beat === 0 ? [1, 2, 3] : beat === 1 ? [4, 6, 8] : [9]).map((n, i) => <b key={n} className="ms-tick absolute left-[calc(50cqw-min(42cqh,48cqw))] top-[8%] font-display text-[min(56cqh,48cqw)] font-normal leading-none text-[#ff8a7a] opacity-0" style={{ animationDelay: `${i * 0.75}s`, animationDuration: beat === 2 ? "2.400s" : "0.750s" }}>{n}</b>)}</span>
);

/** What happens around her while she talks. */
function Happening({ format, beat }: { format: Attr; beat: number }) {
  const big = "pointer-events-none absolute font-display leading-none";
  if (format === "visual") return (
    <span aria-hidden="true" className={`${big} right-[6%] top-[6%] rounded-md bg-black/70 px-[0.5em] py-[0.25em] text-[clamp(1rem,7cqmin,2.600rem)] tabular-nums text-white`}>00:{["12", "41", "58"][beat]}</span>
  );
  if (format === "rap") return (
    <svg aria-hidden="true" viewBox="0 0 120 170" className="ms-swing absolute right-[5%] top-[-3%] h-[54%]"><path d="M6 -20H114V150L102 160 90 150 78 160 66 150 54 160 42 150 30 160 18 150 6 160Z" fill="#fffaf0" stroke="#2a1636" strokeWidth="4" />
      {["#ff9a4a", "#4fc98a", "#5fb8ff", "#ffc83d", "#ff5f7a"].map((c, i) => <g key={c}><circle cx="24" cy={26 + i * 25} r="8" fill={c} stroke="#2a1636" strokeWidth="3" /><path d={`M42 ${26 + i * 25}h${[54, 40, 48, 58, 34][i]}`} stroke="#b9a7cf" strokeWidth="6" strokeLinecap="round" />{i < beat * 2 + 1 && i < 4 ? <path d={`M38 ${26 + i * 25}h64`} stroke="#ff2e88" strokeWidth="5" strokeLinecap="round" /> : null}</g>)}</svg>
  );
  if (format === "dance" && beat > 0) return <span aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className="ms-echo absolute left-1/2 top-[84%] h-[22%] w-[70%] rounded-[50%] border-[max(2px,0.7cqh)] border-[#ff8fc0]" style={{ animationDelay: `${-i * 0.6}s`, animationDuration: "1.900s" }} />)}</span>;
  if (format === "vocal" && beat === 2) return <svg aria-hidden="true" viewBox="0 0 120 80" className="ms-boom absolute left-[4%] top-[14%] w-[26%] min-w-20"><path d="M60 4L72 20 96 8 92 30 118 36 96 50 106 72 78 62 62 78 50 62 20 74 28 52 2 44 26 32 18 10 46 20Z" fill="#ffe27a" stroke="#2a1636" strokeWidth="4" strokeLinejoin="round" /><path d="M60 22V48M60 58v1" stroke="#c2226f" strokeWidth="9" strokeLinecap="round" fill="none" /></svg>;
  return null;
}

/** The picture of a video in a list: her set, her face of the chosen take. Never moves. */
export function VideoCover({ video: v, className = "", play = true }: { video: Pick<IntroVideo, "who" | "format" | "takes" | "cover">; className?: string; play?: boolean }) {
  return (
    <span className={`relative block overflow-hidden bg-[#120b20] [container-type:size] ${className}`} style={{ boxShadow: `inset 0 0 0 0.2rem ${IDEA_INK[v.format]}` }}>
      <IdeaSet format={v.format} live={false} />
      <Person face={v.who.face} expression={v.takes[v.cover]?.expression ?? "happy"} y={46} half="min(17cqh, 24cqw)" />
      {play ? <span aria-hidden="true" className="absolute left-1/2 top-[78%] grid h-[clamp(1.200rem,24cqmin,3rem)] w-[clamp(1.200rem,24cqmin,3rem)] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/70 text-white"><svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="currentColor"><path d="M7 4l13 8-13 8Z" /></svg></span> : null}
    </span>
  );
}
