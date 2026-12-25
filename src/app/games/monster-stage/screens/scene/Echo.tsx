import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { echoText, getEchoCopy, type EchoPic } from "../../content/fan-echoes";
import type { GameState } from "../../engine";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconHeart, IconSkip } from "../../icons";
import { isDebuted } from "../../launch";
import { EASE, SPRING } from "../../motion-tokens";
import { roadOf } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import Talk from "./Talk";

/** Where the faces are in each picture (percent of the width), for tall screens. */
const FACE: Record<EchoPic, number> = { letter: 72, mailbox: 62, bus: 66, friends: 58, sofa: 58, bakery: 70, post: 72, poster: 52 };
const TAG = "#0f766e";
/** Time between two comments, in ms. */
const PACE = 750;

/**
 * What came back from the fans at the end of a scene: them, wherever they are, and then what they posted, with the comments coming in
 * one by one. A heart is the group liking a comment, and the fan answers. Nothing here changes the game: `onDone` just goes on.
 */
export default function Echo({ game, echo, n, locale, onDone }: { game: GameState; echo: string; /** Who wrote the letter. */ n?: string; locale: Locale; onDone: () => void }) {
  const c = getEchoCopy(locale), { play } = useSfx(), [text] = useState(() => echoText(locale, echo, n)), [calm] = useState(prefersReducedMotion);
  const [at, setAt] = useState(0), [whole, setWhole] = useState(-1), [come, setCome] = useState(calm ? 3 : 0), [liked, setLiked] = useState<number[]>([]);
  const shots = text?.shots ?? [], feed = at >= shots.length, shot = shots[Math.min(at, shots.length - 1)], group = roadOf(game).groupName ?? game.agencyName, over = useRef(false), box = useRef<HTMLDivElement>(null);

  const done = () => { if (over.current) return; over.current = true; onDone(); };
  const next = () => {
    if (feed) return;
    if (whole !== at) return setWhole(at);
    play(at + 1 === shots.length ? "reveal" : "click");
    setAt(at + 1);
  };
  useEffect(() => {
    if (!feed || come >= 3) return;
    const id = window.setTimeout(() => { setCome(come + 1); play("tick"); }, PACE);
    return () => window.clearTimeout(id);
  }, [feed, come, play]);
  const act = useRef(next);
  useEffect(() => { act.current = next; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight" && !e.repeat && !e.defaultPrevented) { e.preventDefault(); act.current(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  if (!text || !shot) return null;
  const likes = (part: number, extra = 0) => (Math.max(6, Math.round(game.fans * part)) + extra).toLocaleString(locale);

  return (
    <div ref={box} data-testid="fan-echo" data-echo={echo} data-part={feed ? "feed" : "shot"} className="absolute inset-0 z-30 overflow-hidden bg-[#160c28] text-white supports-[overflow:clip]:overflow-clip">
      <AnimatePresence initial={false}>
        <m.div key={shot.pic} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: calm ? 0 : 0.7, ease: EASE.inOut } }} exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.15 } }} className="absolute inset-0">
          <m.img src={`/games/monster-stage/fans/${shot.pic}.webp`} alt="" draggable={false} initial={calm ? false : { scale: 1.14 }} animate={{ scale: 1.03, transition: { duration: 9, ease: "easeOut" } }} style={{ objectPosition: `${FACE[shot.pic]}% ${shot.pic === "poster" ? 35 : 0}%`, transformOrigin: `${FACE[shot.pic]}% 0%` }} className={`absolute inset-x-0 top-0 w-full object-cover transition-[height] duration-500 ${feed ? "h-[46%] lg:h-full" : "h-full"}`} />
        </m.div>
      </AnimatePresence>
      <i aria-hidden="true" className={`pointer-events-none absolute inset-0 ${feed ? "bg-[linear-gradient(transparent_18%,#1b0f33_46%)] lg:bg-[linear-gradient(90deg,rgba(18,6,44,0.92),rgba(18,6,44,0.55)_46%,transparent_72%)]" : "bg-[linear-gradient(rgba(18,6,44,0.35),transparent_22%,transparent_55%,rgba(14,5,34,0.92)_92%)]"}`} />
      {[0, 1, 2].map((i) => <i key={i} aria-hidden="true" className="ms-floatup pointer-events-none absolute text-[1.4rem] text-[#ff5fa2] lg:text-[2.4rem]" style={{ right: `${8 + i * 9}%`, bottom: feed ? "62%" : "34%", animationDelay: `${i * 1.05}s` }}><IconHeart size="1em" duo={false} /></i>)}

      <p className="sr-only" aria-live="polite">{feed ? "" : `${text.when}. ${shot.who}: ${shot.line}`}</p>
      {feed ? null : <button key="next" type="button" autoFocus data-testid="p1-next" onClick={next} aria-label={c.next} className="absolute inset-0 z-10 h-full w-full cursor-pointer outline-none focus-visible:shadow-[inset_0_0_0_4px_#ffe27a]" />}

      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-2 lg:inset-x-7 lg:top-6">
        <p data-testid="echo-when" className="ms-fade min-w-0 rounded-xl border-[3px] border-[#160c28] bg-[#ffe27a] px-3 py-1.5 text-[0.88rem] font-extrabold leading-tight text-[#2a0f3a] shadow-[0_3px_0_#160c28] lg:px-5 lg:py-2.5 lg:text-xl">{text.when}</p>
        <button type="button" data-testid="echo-skip" onClick={done} className="pointer-events-auto flex h-11 shrink-0 items-center gap-1.5 rounded-full border-[3px] border-[#160c28] bg-[#1b0f33]/90 px-4 text-sm font-extrabold shadow-[0_3px_0_#160c28] hover:bg-[#3a2266] focus-visible:outline-[3px] focus-visible:outline-[#ffe27a] lg:h-14 lg:px-6 lg:text-lg"><IconSkip size={18} duo={false} />{c.skip}</button>
      </div>

      {feed ? (
        <m.section aria-label={c.feed} initial={calm ? false : { opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0, transition: SPRING.modal }} className="absolute inset-x-0 bottom-0 top-[25%] z-20 flex flex-col px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:bottom-0 lg:left-[4vw] lg:right-auto lg:top-[6.500rem] lg:w-[min(44rem,50vw)] lg:justify-center lg:px-0 lg:pb-8">
          <div className="min-h-0 overflow-y-auto overscroll-contain rounded-[1.4rem] border-[3px] border-[#160c28] bg-[#fff7fb] text-[#26123d] shadow-[0_6px_0_#160c28] lg:rounded-[2rem] lg:border-4">
            <article data-testid="echo-post" className="border-b-[3px] border-[#160c28] bg-white p-3 lg:border-b-4 lg:p-5">
              <header className="flex items-center gap-2.5 lg:gap-4"><Face name={text.post.by} /><b className="min-w-0 flex-1 truncate text-[0.95rem] font-extrabold lg:text-xl">{text.post.by}</b><span className="flex shrink-0 items-center gap-1 text-sm font-extrabold tabular-nums text-[#b3145f] lg:text-lg"><IconHeart size="1.1em" duo={false} />{likes(0.02)}<span className="sr-only"> {c.likes}</span></span></header>
              <p className="mt-2 text-[1.02rem] font-bold leading-snug lg:mt-3 lg:text-[1.45rem]">{text.post.text}</p>
              {isDebuted(game) ? <p className="mt-1.5 text-xs font-semibold text-[#6b4a63] lg:text-base">{c.wall}</p> : null}
            </article>
            <ul className="space-y-2 p-2.5 lg:space-y-3 lg:p-4">
              {text.comments.map((comment, i) => {
                const on = liked.includes(i);
                return (
                  <m.li key={comment.text} data-testid={`echo-comment-${i}`} data-liked={on} aria-hidden={i >= come || undefined} initial={false} animate={i < come ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }} transition={SPRING.modal} className="rounded-2xl border-2 border-[#160c28]/80 bg-[#f3eaff] px-3 py-2 lg:px-4 lg:py-3">
                    <div className="flex items-center gap-2 lg:gap-3">
                      <Face name={comment.by} small />
                      <p className="min-w-0 flex-1 text-[0.92rem] font-semibold leading-snug lg:text-[1.2rem]"><b className="block text-xs font-extrabold text-[#7a2a6a] lg:text-base">{comment.by}</b>{comment.text}</p>
                      <button type="button" data-testid={`echo-like-${i}`} disabled={i >= come} aria-pressed={on} aria-label={`${c.like} ${comment.by}`} onClick={() => { if (on) return; setLiked([...liked, i]); play("rankHigh"); }} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-[3px] border-[#160c28] shadow-[0_2px_0_#160c28] transition-transform hover:scale-110 focus-visible:outline-[3px] focus-visible:outline-[#e01b74] active:scale-95 lg:h-14 lg:w-14 ${on ? "bg-[#e01b74] text-white" : "bg-white text-[#c9a9c4]"}`}><IconHeart size={22} duo={false} /></button>
                    </div>
                    {on ? (
                      <m.div role="status" onAnimationComplete={() => box.current?.querySelector(`[data-testid="echo-back-${i}"]`)?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" })} initial={calm ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
                        <p className="mt-1.5 flex w-fit items-center gap-1 rounded-full bg-[#e01b74] px-2.5 py-0.5 text-xs font-extrabold text-white lg:text-base"><IconHeart size="1em" duo={false} />{c.liked(group)}</p>
                        <p data-testid={`echo-back-${i}`} className="mt-1 text-[0.92rem] font-extrabold leading-snug text-[#7a2a6a] lg:text-[1.2rem]">{comment.by}: {comment.back}</p>
                      </m.div>
                    ) : null}
                  </m.li>
                );
              })}
            </ul>
          </div>
          <div className="mt-2.5 flex shrink-0 items-center gap-3 lg:mt-5">
            <p className="min-w-0 flex-1 text-[0.82rem] font-semibold leading-snug text-[#f1e8ff] lg:text-lg">{c.hint}</p>
            <button type="button" autoFocus data-testid="p1-next" onClick={() => { play("click"); done(); }} className="min-h-12 shrink-0 rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-7 text-lg font-extrabold text-white shadow-[0_4px_0_#160c28] outline-offset-2 hover:bg-[#f02a86] focus-visible:outline-[3px] focus-visible:outline-white active:translate-y-0.5 lg:min-h-16 lg:px-12 lg:text-2xl">{c.next}</button>
          </div>
        </m.section>
      ) : (
        <div className="pointer-events-none absolute inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 lg:inset-x-8 lg:bottom-9">
          <Talk key={at} voice={{ name: shot.who, tag: TAG }} narrator={false} text={shot.line} whole={whole === at} onDone={() => setWhole(at)} at={at} total={shots.length + 1} next={c.next} />
        </div>
      )}
    </div>
  );
}

const COLORS = ["#ff9fc4", "#8fd3ff", "#ffe27a", "#b9f5c9", "#cbb6ff", "#ffc48a"];
/** The round picture of a nickname: a color and its first letter. Nobody real. */
const Face = ({ name, small = false }: { name: string; small?: boolean }) => (
  <span aria-hidden="true" style={{ background: COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length] }} className={`grid shrink-0 place-items-center rounded-full border-2 border-[#160c28] font-display font-normal uppercase text-[#26123d] ${small ? "h-8 w-8 text-base lg:h-11 lg:w-11 lg:text-xl" : "h-10 w-10 text-xl lg:h-14 lg:w-14 lg:text-3xl"}`}>{name[0]}</span>
);
