import * as m from "motion/react-m";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import { getRoadCopy, premiereComments } from "../content/road-copy";
import type { GameState } from "../engine";
import Confetti from "../fx/Confetti";
import { prefersReducedMotion } from "../fx/reduced";
import { SPRING } from "../motion-tokens";
import { shortName } from "../phone";
import { fanTones, roadOf, seePremiere } from "../road";
import { useSfx } from "../sfx/useSfx";
import type { Copy } from "../ui/shared";
import { getP4ExtraCopy } from "./p4-extra-copy";
import { ANY_LIGHT, Lightstick } from "../agency/fans";
import Clip, { BEAT_MS, VideoCover } from "./road/Clip";
import { bgUrl, IDEA_INK } from "./road/IdeaSet";
import SheetFrame, { SheetHead } from "./SheetFrame";

const CLIP_MS = BEAT_MS * 3;
/** Views go up slowly, then all at once. */
const climb = (t: number) => t * t * (1.7 - 0.7 * t);
const AVATAR = ["#ff7eb6", "#5fb8ff", "#ffc83d", "#7ee0b0", "#b79aff", "#ff9a6a"];

/** Her video goes online: it plays, the views climb, the comments come in, new fans arrive (package P4). */
export default function Premiere({ traineeId, game, setGame, locale }: { traineeId: string; game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale }) {
  const p = getP4Copy(locale).premiere, x = getP4ExtraCopy(locale), close = () => setGame(seePremiere(game, traineeId));
  const { play } = useSfx();
  const video = roadOf(game).videos.find((v) => v.who.id === traineeId);
  const [run, setRun] = useState(0), [beat, setBeat] = useState(0), [ended, setEnded] = useState(false);
  const [calm] = useState(prefersReducedMotion);
  // The first time everything arrives with the video; "watch again" only plays it.
  const seen = run > 0 ? 3 : ended ? 3 : beat, landed = run > 0 || ended;
  const bar = useRef<HTMLElement>(null), views = useRef<HTMLElement>(null), nf = new Intl.NumberFormat(locale), total = video?.out?.views ?? 0;
  const text = useRef((n: number) => String(n));
  useEffect(() => { text.current = (n) => p.views(nf.format(n)); });
  useEffect(() => {
    let id = 0, from = 0;
    const tick = (now: number) => {
      from ||= now;
      const t = Math.min(1, (now - from) / CLIP_MS);
      if (bar.current) bar.current.style.transform = `scaleX(${t})`;
      if (views.current && run === 0) views.current.textContent = text.current(calm ? total : Math.round(total * climb(t)));
      if (t < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [run, total, calm]);
  if (!video) return <SheetFrame id="premiere" label={p.title} onClose={close}><SheetHead title={p.title} onClose={close} /></SheetFrame>;

  const idea = getRoadCopy(locale).videos[video.format], given = shortName(video.who.name), tones = fanTones(game) ?? ANY_LIGHT;
  const first = [...video.who.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % x.premiere.fan.length;
  // Three of the six fit: the ones about the challenge when it was one, otherwise a different three for each trainee.
  const all = premiereComments(locale, video.format, video.fit === "weak"), comments = video.fit === "weak" || first % 2 === 0 ? all.slice(0, 3) : all.slice(3);
  const again = () => { setRun(run + 1); setBeat(0); setEnded(false); play("click"); };
  return (
    <SheetFrame id="premiere" label={`${p.title}: ${idea.title}`} onClose={close}>
      <City ink={IDEA_INK[video.format]} />
      <SheetHead title={p.title} hint={video.who.name} onClose={close} />
      <div className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-2 lg:flex lg:items-center lg:justify-center lg:gap-8 lg:overflow-hidden lg:px-10 lg:pb-8">
        <div className="lg:w-[min(62vw,112dvh)] lg:shrink-0">
          {/* The player: a screen of the city with her on it. */}
          <m.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0, transition: SPRING.modal }} className="relative overflow-hidden rounded-[1.1rem] border-4 border-white bg-black shadow-[0_0_4rem_rgba(255,110,180,0.55),0_1.4rem_3rem_rgba(0,0,0,0.6)] lg:rounded-[1.6rem] lg:border-[6px]">
            <div className="relative aspect-[4/3] lg:aspect-video">
              <Clip key={run} video={video} locale={locale} playing={!ended} onBeat={(b) => { setBeat(b); if (!run) play("tick"); }} onEnd={() => { setEnded(true); if (!run) play("evalGood"); }} />
              <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-[#e01b4a] px-3 py-1 text-xs font-extrabold text-white lg:left-5 lg:top-5 lg:px-4 lg:text-base"><i aria-hidden="true" className="ms-reclight h-2 w-2 rounded-full bg-white lg:h-2.5 lg:w-2.5" />{p.live}</span>
              {ended ? (
                <span className="ms-rise absolute inset-0 flex items-end justify-center bg-[linear-gradient(to_top,rgba(18,6,31,0.88),transparent_55%)] pb-5 lg:pb-8"><button type="button" data-testid="premiere-again" onClick={again} className="flex min-h-14 items-center gap-2.5 rounded-full border-2 border-white bg-black/75 px-6 text-lg font-extrabold text-white hover:bg-black"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500" /></svg>{p.again}</button></span>
              ) : null}
            </div>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-1.5 bg-white/30 lg:h-2"><i ref={bar} className="block h-full origin-left bg-[#ff4a9d]" style={{ transform: "scaleX(0)" }} /></span>
          </m.div>
          <div className="mt-2.5 grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 rounded-2xl bg-[#1b0a2c]/85 p-2.5 lg:mt-4 lg:gap-x-4 lg:p-4">
            <VideoCover video={video} play={false} className="h-11 w-11 rounded-full lg:row-span-2 lg:h-16 lg:w-16" />
            <h3 className="min-w-0 text-balance font-display text-xl font-normal leading-tight text-white lg:text-3xl">{idea.title}</h3>
            <b ref={views} data-testid="premiere-views" className="rounded-xl bg-white px-2.5 py-1 text-sm font-extrabold tabular-nums text-[#7a0f42] lg:px-4 lg:text-xl">{p.views(nf.format(run ? total : 0))}</b>
            <p className="col-span-3 text-sm leading-snug text-zinc-100 lg:col-span-2 lg:col-start-2 lg:text-lg">{idea.post.replaceAll("{n}", given)}</p>
          </div>
        </div>

        <div className="mt-3 lg:mt-0 lg:flex lg:max-h-full lg:w-[24rem] lg:flex-col lg:self-center xl:w-[27rem]">
          <h3 className="sr-only">{p.comments}</h3>
          <ul className="flex min-h-[12.6rem] flex-col justify-start gap-2 lg:min-h-[21rem] lg:gap-3.5">
            {comments.map((text, i) => seen > i || (i === 0 && seen === 0 && calm) ? (
              <m.li key={i} initial={{ opacity: 0, x: 46, scale: 0.86 }} animate={{ opacity: 1, x: 0, scale: 1, transition: { ...SPRING.pop, delay: run ? 0 : 0.35 } }} className="flex items-start gap-2.5 rounded-2xl rounded-tl-sm bg-white/95 p-2.5 text-[#2a1636] shadow-[0_0.6rem_1.4rem_rgba(10,0,30,0.45)] lg:gap-3 lg:p-4">
                <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full font-display text-lg text-[#2a1636] lg:h-11 lg:w-11 lg:text-xl" style={{ background: AVATAR[(first + i) % 6] }}>{x.premiere.fan[(first + i) % 6][0].toUpperCase()}</span>
                <span className="min-w-0"><span className="block text-xs font-bold text-[#8a2560] lg:text-sm">{x.premiere.fan[(first + i) % 6]} <span className="font-medium text-[#6b5878]">· {x.premiere.now}</span></span><span className="block text-[0.95rem] leading-snug lg:text-lg">{text}</span></span>
              </m.li>
            ) : null)}
          </ul>
          <div className="mt-2.5 flex min-h-[3.9rem] items-stretch gap-2.5 lg:mt-4 lg:min-h-[5.6rem]">
            {landed && video.out ? <><Gain tone="#ff9fcb" icon={<Lightstick tones={tones} className="h-full w-full" />}>{p.fans(video.out.fans)}</Gain><Gain tone="#ffe27a" delay={0.18} icon={<Megaphone />}>{p.hype(video.out.hype)}</Gain></> : <Hearts />}
          </div>
          <button type="button" data-testid="premiere-close" onClick={close} className={`mt-3 min-h-14 w-full rounded-full text-lg font-extrabold transition-colors duration-500 lg:mt-5 ${landed ? "bg-[#e01b74] text-white shadow-[0_0.5rem_1.6rem_rgba(255,46,136,0.55)] hover:bg-[#f0338a]" : "border-2 border-white/60 bg-black/45 text-white hover:bg-black/70"}`}>{p.close}</button>
        </div>
      </div>
      {ended && !run ? <Confetti light originY={55} /> : null}
    </SheetFrame>
  );
}

const Gain = ({ tone, icon, delay = 0, children }: { tone: string; icon: ReactNode; delay?: number; children: ReactNode }) => (
  <m.span initial={{ opacity: 0, y: 22, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { ...SPRING.pop, delay } }} className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border-[3px] bg-[#1b0a2c]/92 px-2.5 py-1.5 text-base font-extrabold leading-tight text-white lg:gap-3 lg:px-4 lg:text-xl" style={{ borderColor: tone }}>
    <span aria-hidden="true" className="h-11 w-8 shrink-0 lg:h-14 lg:w-10">{icon}</span>{children}
  </m.span>
);
const Megaphone = () => <svg viewBox="0 0 40 50" className="h-full w-full overflow-visible" strokeLinejoin="round" strokeLinecap="round"><path d="M4 22L28 10V40L4 30Z" fill="#ffe27a" stroke="#2a1636" strokeWidth="3" /><path d="M8 31l3 12h7l-3-10" fill="#ff7eb6" stroke="#2a1636" strokeWidth="3" /><path d="M34 17l6-4M35 25h7M34 33l6 4" stroke="#fff" strokeWidth="3.200" className="ms-reclight" /></svg>;
/** While it plays: hearts going up, so the place of the results is never empty. */
const Hearts = () => <span aria-hidden="true" className="relative block w-full">{Array.from({ length: 9 }, (_, i) => <svg key={i} viewBox="0 0 24 24" className="ms-floatup absolute bottom-0 w-6 lg:w-8" style={{ left: `${6 + i * 10.5}%`, animationDelay: `${-i * 0.71}s`, fill: AVATAR[i % 6] }}><path d="M12 21C4 15 2 10 4.500 6.500 7 3.500 11 5 12 8c1-3 5-4.500 7.500-1.500C22 10 20 15 12 21Z" stroke="#2a1636" strokeWidth="1.600" /></svg>)}</span>;

/** The city at night: every lit window is somebody watching. */
const City = ({ ink }: { ink: string }) => (
  <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
    <i className="absolute inset-0 scale-105 bg-cover bg-center" style={{ backgroundImage: bgUrl("city") }} />
    <i className="absolute inset-0 opacity-60 mix-blend-multiply" style={{ background: ink }} />
    <i className="absolute inset-0 bg-[linear-gradient(rgba(22,6,44,0.86),rgba(30,8,60,0.55)_45%,rgba(14,4,32,0.88))]" />
    {Array.from({ length: 34 }, (_, i) => <i key={i} className="ms-softlight absolute block h-[1.6vh] w-[1.1vh] rounded-[1px]" style={{ left: `${(i * 61.8) % 100}%`, top: `${44 + ((i * 37.7) % 50)}%`, background: AVATAR[i % 6], boxShadow: `0 0 0.7rem ${AVATAR[i % 6]}`, animationDelay: `${-(i * 0.83) % 6}s` }} />)}
    <i className="ms-beam absolute -top-[10%] left-[18%] h-[130%] w-[26vw] origin-top bg-[linear-gradient(rgba(255,190,225,0.3),transparent_80%)] [clip-path:polygon(46%_0,54%_0,100%_100%,0_100%)]" /><i className="ms-beam absolute -top-[10%] right-[12%] h-[130%] w-[26vw] origin-top bg-[linear-gradient(rgba(170,200,255,0.28),transparent_80%)] [animation-delay:-3s] [clip-path:polygon(46%_0,54%_0,100%_100%,0_100%)]" />
  </div>
);
