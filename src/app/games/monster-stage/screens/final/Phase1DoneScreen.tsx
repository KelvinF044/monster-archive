import * as m from "motion/react-m";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { ANY_LIGHT, Fans, Lightstick } from "../../agency/fans";
import { getP5Copy } from "../../content/p5-copy";
import { getFeedbackCopy } from "../../content/feedback-copy";
import { formatDate } from "../../copy";
import { dateOf, type GameState } from "../../engine";
import { POSITIONS, debutOf } from "../../final";
import { POSTER_H, POSTER_W, renderPoster } from "../../final-card";
import Confetti from "../../fx/Confetti";
import CountUp from "../../fx/CountUp";
import { IconCalendar, IconClipboard, IconDownload, IconFlame, IconHeart } from "../../icons";
import type { Memory, MemoryId } from "../../memories";
import MemoryPhoto from "../../memories/MemoryPhoto";
import { SPRING } from "../../motion-tokens";
import { fanTones, hypeOf, hypeStep, roadOf } from "../../road";
import { harmonyOf } from "../../routine";
import { useSfx } from "../../sfx/useSfx";
import { shareOrDownload } from "../../share-card";
import { getP5ExtraCopy } from "../../sheets/p5-extra-copy";
import { Bust } from "../scene/body";
import Place from "../scene/Place";
import { POSITION_LOOK } from "./seven";

/** The photos that tell the year best come first; the strip shows them in the order they happened. */
const BEST: MemoryId[] = ["ourSeven", "finalNight", "firstThree", "showcase", "songOut", "blossoms", "fair", "fullHouse", "newYear", "radio", "christmas", "fandom", "recording", "firstStreet", "firstEval", "birthday", "opening"];
const STRIP = 9;
function filmOf(all: Memory[]) {
  const rank = (id: MemoryId) => { const i = BEST.indexOf(id); return i < 0 ? BEST.length : i; };
  return [...all].sort((a, b) => rank(a.id) - rank(b.id)).slice(0, STRIP).sort((a, b) => a.day - b.day);
}

/**
 * End of Fase 1 (package P5): the debut poster comes down on the stage with the fans under it, then the seven by name,
 * the numbers of the year and a film strip with photos of the album. The poster is the very picture that is saved.
 */
export default function Phase1DoneScreen({ game, setGame, locale, reset, openFeedback }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; reset: () => void; openFeedback?: () => void }) {
  const c = getP5Copy(locale), x = getP5ExtraCopy(locale), d = c.done, debut = debutOf(game), road = roadOf(game), { play } = useSfx();
  const [poster, setPoster] = useState<{ blob: Blob; url: string } | "failed" | null>(null), [share, setShare] = useState<"idle" | "busy" | "done" | "failed">("idle"), [tries, setTries] = useState(0);
  const done = useRef(false);
  const group = road.groupName ?? game.agencyName, tones = fanTones(game) ?? ANY_LIGHT, date = debut ? formatDate(dateOf(debut.date), locale) : "", film = filmOf(game.memories ?? []);

  // Painted once for each language: the save does not change on this screen.
  const paint = useRef(() => renderPoster({ presents: "", group: "", title: "", caption: "", debut: "", date: "", footer: "", tones, cast: [] }));
  useEffect(() => {
    paint.current = () => renderPoster({
      presents: d.poster.presents(game.agencyName), group, title: d.poster.title, caption: d.poster.caption, debut: x.done.debut, date, fandom: road.fandom?.name, footer: x.done.footer, tones,
      cast: (debut?.cast ?? []).map((p) => ({ name: p.name, face: p.face, position: p.position, label: x.lineup.short[p.position], tone: POSITION_LOOK[p.position].tone })),
    });
  });
  useEffect(() => {
    let gone = false, url = "";
    paint.current().then((blob) => { if (gone) return; url = URL.createObjectURL(blob); setPoster({ blob, url }); }).catch(() => { if (!gone) setPoster("failed"); });
    return () => { gone = true; if (url) URL.revokeObjectURL(url); };
  }, [locale, tries]);
  const ready = poster && poster !== "failed" ? poster : null;

  const send = async () => {
    if (share === "busy") return;
    play("click"); setShare("busy");
    try {
      const how = await shareOrDownload(ready?.blob ?? await paint.current(), locale, { name: "monster-stage-debut.png", text: x.done.shareText(group) });
      if (!ready) setTries((n) => n + 1);
      setShare(how === "cancelled" ? "idle" : "done");
    } catch { setShare("failed"); }
  };
  const keep = () => { if (done.current) return; done.current = true; play("click"); setGame({ ...game, step: "hub" }); };

  const n = d.numbers;
  return (
    <section data-testid="phase1-done" className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#120c24] text-white supports-[overflow:clip]:overflow-clip">
      <Place id="showcase" air={["night", "fireworks"]} />
      <i aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_30%,transparent,rgba(12,5,30,0.84))]" />
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {[0, 1, 2, 3].map((i) => <i key={i} className="ms-beam absolute -top-[6%] h-[120%] w-[24%] origin-top [clip-path:polygon(45%_0,55%_0,100%_100%,0_100%)]" style={{ left: `${2 + i * 25}%`, background: `linear-gradient(${tones[i % 3]}55, transparent 80%)`, animationDelay: `${-i * 2.3}s` }} />)}
        <Fans step={Math.max(3, hypeStep(game))} tones={tones} name={road.groupName} size="clamp(2.4rem, 5vw, 5.4rem)" />
        <i className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,rgba(12,4,30,0.92),transparent)] lg:h-28" />
      </div>
      <Confetti delay={1} originY={40} />

      <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6 pt-4 lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-14 lg:overflow-hidden lg:px-16 lg:pb-2 lg:pt-6 short:gap-10 short:overflow-y-auto short:px-12 short:pb-1 short:pt-3">
        <div className="lg:contents">
          <header className="text-center lg:hidden"><Title title={d.title} text={d.text} /></header>
          {/* The poster, taped to the light. */}
          <m.figure initial={{ y: "-60vh", rotate: -14, scale: 1.12 }} animate={{ y: 0, rotate: -1.6, scale: 1, transition: { ...SPRING.modal, delay: 0.25 } }} className="relative mx-auto mt-8 w-[min(84vw,24rem)] lg:mt-0 lg:w-auto">
            <span className="relative block overflow-hidden rounded-md border-[0.45rem] border-[#fffaf2] bg-[#2a1450] shadow-[0_1.4rem_3.4rem_rgba(0,0,0,0.75),0_0_4rem_rgba(255,120,190,0.35)] lg:h-[min(76vh,58vw)] short:h-[min(68vh,58vw)]" style={{ aspectRatio: `${POSTER_W} / ${POSTER_H}` }}>
              {ready ? (
                // eslint-disable-next-line @next/next/no-img-element -- painted here, a local blob
                <img data-testid="done-poster" src={ready.url} width={POSTER_W} height={POSTER_H} draggable={false} className="ms-fade h-full w-full"
                  alt={`${x.done.poster}: ${group}. ${d.debut(date)}. ${(debut?.cast ?? []).map((p) => `${p.name}, ${c.positions[p.position].name}`).join("; ")}.`} />
              ) : <span className="grid h-full w-full place-items-center p-6 text-center text-lg font-bold" style={{ background: `linear-gradient(#1a0b33, ${tones[0]}66)` }}>{poster === "failed" ? <button type="button" onClick={() => { setPoster(null); setTries((v) => v + 1); }} className="min-h-12 rounded-full bg-white px-6 text-base font-extrabold text-[#26123d]">{x.done.failed}</button> : x.done.saving}</span>}
              {ready ? <m.i aria-hidden="true" initial={{ x: "-130%" }} animate={{ x: "130%", transition: { duration: 1.5, delay: 1.1, ease: "easeInOut" } }} className="ms-sheen absolute inset-0" /> : null}
            </span>
            {["-left-3 -top-3 -rotate-[38deg]", "-right-3 -top-3 rotate-[38deg]"].map((s) => <i key={s} aria-hidden="true" className={`absolute h-6 w-20 bg-[#ffe9a8]/85 shadow lg:h-8 lg:w-28 ${s}`} />)}
          </m.figure>
        </div>

        <div className="mx-auto mt-6 w-full max-w-[34rem] lg:mx-0 lg:mt-0 lg:min-w-0 lg:max-w-none">
          <header className="max-lg:hidden"><Title title={d.title} text={d.text} /></header>
          <ul aria-label={x.done.member} className="flex flex-wrap justify-center gap-1.5 lg:mt-5 lg:flex-nowrap lg:gap-2.5 short:mt-2">
            {POSITIONS.map((p, i) => { const who = debut?.cast.find((q) => q.position === p), look = POSITION_LOOK[p]; return who ? (
              <m.li key={p} title={who.name} initial={{ opacity: 0, y: 30, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { ...SPRING.pop, delay: 0.9 + i * 0.08 } }} className="flex w-[calc(25%-0.3rem)] min-w-0 flex-col overflow-hidden rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf2] text-center text-[#26123d] shadow-[0_3px_0_#160c28] lg:w-auto lg:flex-1">
                <Bust body={{ key: who.id, name: who.name, face: who.face, tag: look.tone }} expression={i % 2 ? "excited" : "happy"} half={23} y={46} className="h-[4.9rem] w-full lg:h-[7.4rem] short:h-[4.6rem]" />
                <span className="flex items-center justify-center gap-1 px-0.5 py-0.5 text-[0.68rem] font-extrabold leading-tight text-white lg:text-[0.95rem]" style={{ background: look.tone }}><look.Icon size="1.1em" duo={false} className="shrink-0 max-lg:hidden" />{x.lineup.short[p]}</span>
                <b className="line-clamp-2 grid flex-1 place-items-center break-words px-1 py-1 text-[0.72rem] leading-tight lg:text-[0.95rem]">{who.name}</b>
              </m.li>
            ) : null; })}
          </ul>

          <h2 className="mt-5 font-display text-xl font-normal tracking-wide text-[#ffe27a] [text-shadow:0_2px_4px_#000] lg:mt-6 lg:text-[1.7rem] short:mt-2.5 short:text-[1.25rem]">{x.done.year}</h2>
          <ul className="mt-1.5 grid grid-cols-6 gap-2 lg:grid-cols-5 lg:gap-3">
            <Stat i={0} label={n.days} icon={<IconCalendar size="100%" />}><CountUp value={game.day + 1} delay={1.3} duration={1.2} /></Stat>
            <Stat i={1} label={n.evals} icon={<IconClipboard size="100%" />}><CountUp value={(game.evals?.length ?? 0)} delay={1.4} duration={0.8} /></Stat>
            <Stat i={2} label={n.fans} icon={<Lightstick tones={tones} className="mx-auto h-full w-auto" />}><CountUp value={game.fans} delay={1.5} duration={1.3} /></Stat>
            <Stat i={3} label={n.hype} icon={<IconFlame size="100%" />}><CountUp value={Math.round(hypeOf(game))} delay={1.6} duration={1} /></Stat>
            <Stat i={4} label={n.harmony} icon={<IconHeart size="100%" />}><CountUp value={Math.round(harmonyOf(game))} delay={1.7} duration={1} /></Stat>
          </ul>

          {film.length ? (
            <>
              <h2 id="done-film" className="mt-5 font-display text-xl font-normal tracking-wide text-[#ffe27a] [text-shadow:0_2px_4px_#000] lg:mt-6 lg:text-[1.7rem] short:mt-2.5 short:text-[1.25rem]">{x.done.film}</h2>
              <Film label="done-film">{film.map((f) => <li key={f.id} className="w-[7.6rem] shrink-0 snap-start lg:w-[10rem] short:w-[7.2rem]"><MemoryPhoto memory={f} locale={locale} /></li>)}</Film>
            </>
          ) : null}
          {/* On phones the bar keeps only the two buttons; the rest closes the page. */}
          <div className="mt-6 rounded-2xl border-[3px] border-[#160c28] bg-[#1b0f33]/92 p-3 text-center lg:hidden">
            <p className="text-sm font-semibold leading-snug text-[#ffd9ea]">{d.keepHint} {d.next}</p>
            <div className="mt-1 flex flex-wrap justify-center gap-x-3">
              {openFeedback ? <button type="button" data-testid="phase1-done-feedback-phone" onClick={openFeedback} className="min-h-11 px-3 text-sm font-bold text-[#ffe27a] underline underline-offset-4">{getFeedbackCopy(locale).open}</button> : null}
              <button type="button" onClick={reset} className="min-h-11 px-3 text-sm font-bold underline underline-offset-4">{d.newGame}</button>
            </div>
          </div>
        </div>
      </div>

      <footer className="relative z-10 shrink-0 border-t-2 border-white/15 bg-[#160a2c]/92 px-4 pb-[max(0.7rem,env(safe-area-inset-bottom))] pt-2.5 lg:flex lg:items-center lg:gap-6 lg:px-16 lg:py-3.5 short:px-12 short:py-2">
        <p className="hidden min-w-0 flex-1 text-[1.05rem] font-semibold leading-snug text-[#ffd9ea] lg:block">{d.keepHint} {d.next}</p>
        <div className="flex gap-2 lg:gap-3">
          <button type="button" data-testid="phase1-done-share" aria-busy={share === "busy"} onClick={() => void send()} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#ffe27a] px-3 text-sm font-extrabold leading-tight text-[#26123d] shadow-[0_3px_0_#160c28] hover:bg-[#fff0b0] lg:min-h-14 lg:flex-none lg:px-7 lg:text-lg"><IconDownload size="1.3em" duo={false} className="shrink-0" />{share === "busy" ? x.done.saving : share === "done" ? x.done.saved : share === "failed" ? x.done.failed : d.share}</button>
          <button type="button" data-testid="phase1-done-keep" onClick={keep} className="min-h-12 flex-[1.25] rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-3 text-sm font-extrabold leading-tight shadow-[0_3px_0_#160c28] hover:bg-[#f02a86] lg:min-h-14 lg:flex-none lg:px-9 lg:text-lg">{d.keep}</button>
          {openFeedback ? <button type="button" data-testid="phase1-done-feedback" onClick={openFeedback} className="hidden min-h-14 rounded-full border-2 border-white/60 px-5 text-base font-bold hover:bg-white/10 lg:block">{getFeedbackCopy(locale).open}</button> : null}
          <button type="button" data-testid="phase1-done-new" onClick={reset} className="hidden min-h-14 px-3 text-base font-bold text-[#ffd9ea] underline underline-offset-4 hover:text-white lg:block">{d.newGame}</button>
        </div>
      </footer>
      <span role="status" className="sr-only">{share === "done" ? x.done.saved : share === "failed" ? x.done.failed : ""}</span>
    </section>
  );
}

const Title = ({ title, text }: { title: string; text: string }) => (
  <>
    <h1 className="font-display text-[2.1rem] font-normal leading-none tracking-wide [text-shadow:0_3px_0_#160c28,0_4px_14px_#000] lg:text-[3.6rem] short:text-[2.4rem]">{title}</h1>
    <p className="mx-auto mt-1.5 max-w-[24rem] text-[0.95rem] font-semibold leading-snug [text-shadow:0_1px_4px_#000] lg:mx-0 lg:mt-2.5 lg:max-w-none lg:text-[1.35rem] short:mt-1 short:text-[1.1rem]">{text}</p>
  </>
);

const Stat = ({ i, label, icon, children }: { i: number; label: string; icon: ReactNode; children: ReactNode }) => (
  <m.li initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 1.2 + i * 0.09 } }} className={`flex min-w-0 flex-col items-center rounded-2xl border-[3px] border-[#160c28] bg-[#1b0f33]/92 px-1 py-1.5 text-center shadow-[0_3px_0_#160c28] lg:col-span-1 lg:py-2 short:flex-row short:justify-center short:gap-x-2 short:py-1.5 ${i < 3 ? "col-span-2" : "col-span-3"}`}>
    <span aria-hidden="true" className="grid h-6 w-6 place-items-center text-[#ffb3d6] lg:h-8 lg:w-8 short:h-6 short:w-6 short:shrink-0">{icon}</span>
    <b className="font-display text-[1.6rem] font-normal leading-tight tabular-nums lg:text-[2.2rem] short:text-[1.6rem]">{children}</b>
    <span className="text-[0.74rem] font-bold leading-tight text-[#ffd9ea] lg:text-[0.95rem]">{label}</span>
  </m.li>
);

/** A strip of film with the holes on both sides. It slides with a finger, the wheel or the arrow keys. */
const HOLES = "bg-[repeating-linear-gradient(90deg,transparent_0_0.55rem,#fff7e8_0.55rem_1.15rem,transparent_1.15rem_1.7rem)]";
const Film = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="relative mt-1.5 overflow-hidden rounded-xl border-[3px] border-[#160c28] bg-[#0b0616] shadow-[0_3px_0_#160c28]">
    <i aria-hidden="true" className={`block h-2 opacity-80 [margin-block:0.3rem] ${HOLES}`} />
    <ul tabIndex={0} aria-labelledby={label} data-testid="done-film" className="relative flex snap-x items-center gap-2.5 overflow-x-auto px-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</ul>
    <i aria-hidden="true" className={`block h-2 opacity-80 [margin-block:0.3rem] ${HOLES}`} />
  </div>
);
