import { AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { getMeetingCopy } from "../../content/meeting-copy";
import { IconMic, IconSkip } from "../../icons";
import { meetingOf } from "../../meeting";
import { useSfx } from "../../sfx/useSfx";
import { BodyArt } from "../scene/body";
import Talk from "../scene/Talk";
import { getMeetingExtra } from "./extra-copy";
import { MAIN, SIDE, Door, Group, type PartProps } from "./room";
import Room from "./room";
import { SongArt } from "./art";

/**
 * The curtain is still closed and the fans are in their seats: Han Seol says a few words, the curtain opens over the seven and
 * the song can begin. `onPlay`: to the Stage; `onAuto`: the seven sing by themselves.
 */
export default function Arrive({ game, locale, onPlay, onAuto }: Omit<PartProps, "setGame"> & { onPlay: () => void; onAuto: () => void }) {
  const c = getMeetingCopy(locale).day, x = getMeetingExtra(locale), { play } = useSfx(), plan = meetingOf(game)!.plan;
  const [at, setAt] = useState(0), [ready, setReady] = useState(-1), [open, setOpen] = useState(false), line = c.arrive[at], last = at === c.arrive.length - 1, whole = ready === at;
  const begin = () => { play("reveal"); setOpen(true); };
  const next = () => { if (open) return; if (!whole) setReady(at); else if (!last) { play("click"); setAt(at + 1); } else begin(); };
  const act = useRef(next);
  useEffect(() => { act.current = next; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const on = (document.activeElement as HTMLElement | null)?.closest("button"); if (e.key === "ArrowRight" || (!on && (e.key === "Enter" || e.key === " "))) { e.preventDefault(); act.current(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const mentor = line[0] === "mentor";
  return (
    <Room game={game} locale={locale} part={open ? "song" : "arrive"} light={open ? "party" : "wait"} curtain={open ? 1 : 0} stage={open ? <Group game={game} expression="excited" /> : null}
      over={open ? null : (<>
        {/* Han Seol in front of the curtain, with the light of the hall on her. */}
        <AnimatePresence>{mentor ? <span aria-hidden="true" className="ms-rise pointer-events-none absolute bottom-[10rem] left-1/2 z-[6] block h-0 w-0 lg:bottom-[12rem] lg:left-[72%]" style={{ "--h": "min(4.6rem,8.5dvh)" } as React.CSSProperties}><span className="absolute left-0 block lg:[--h:min(6.4rem,14.5dvh)]" style={{ top: "calc(var(--h) * -3.6)" }}><BodyArt body={{ key: "mentor", name: "Han Seol", art: "mentor", tag: "#8a4b00" }} /></span></span> : null}</AnimatePresence>
        <button type="button" data-testid="meeting-next" aria-label={c.next} onClick={next} className="absolute inset-0 z-10 h-full w-full cursor-pointer outline-none focus-visible:shadow-[inset_0_0_0_4px_#ffe27a]" />
        <p className="sr-only" aria-live="polite">{(mentor ? "Han Seol: " : "") + line[1]}</p>
      </>)}
      dock={open ? (
        <Door title={plan.song === "single" ? c.parts.song.name : getMeetingCopy(locale).plan.songs[plan.song].name} text={c.parts.song.text} art={<SongArt song={plan.song} className="h-16 lg:h-28" />}>
          <button type="button" data-testid="meeting-song-auto" onClick={onAuto} className={SIDE}>{c.auto}</button>
          <button type="button" autoFocus data-testid="meeting-song-play" onClick={onPlay} className={MAIN}><IconMic size={22} duo={false} />{c.play}</button>
        </Door>
      ) : (
        <div className="space-y-3 lg:space-y-4">
          <div className="pointer-events-none"><Talk key="arrive" voice={mentor ? { name: "Han Seol", tag: "#8a4b00" } : null} narrator={!mentor} text={line[1]} whole={whole} onDone={() => setReady(at)} at={at} total={c.arrive.length} next={last ? "" : c.next} /></div>
          <button type="button" data-testid="meeting-begin" onClick={begin} className={`w-full ${last && whole ? MAIN : SIDE} ${last && whole ? "" : "!bg-[#1b0f33]/90 !text-white"}`}>{last && whole ? null : <IconSkip size={18} duo={false} />}{c.begin}</button>
        </div>
      )}
      data={{ "data-line": at }} state={x.of(at + 1, c.arrive.length)} />
  );
}
