import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { Fans } from "../../agency/fans";
import { sceneEchoKey } from "../../content/fan-echoes";
import { getP5Copy } from "../../content/p5-copy";
import { sceneText } from "../../content/scene-text";
import { SCENES } from "../../content/scenes";
import { formatDate } from "../../copy";
import { dateOf, type GameState } from "../../engine";
import { debutOf } from "../../final";
import { IconSkip } from "../../icons";
import { EASE, SPRING } from "../../motion-tokens";
import { sceneVersion, type SceneNow } from "../../plot";
import { trophies } from "../../promo";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import Broadcast, { PhoneSet, TvSet } from "../../sheets/news/Broadcast";
import { getP5ExtraCopy } from "../../sheets/p5-extra-copy";
import { rollOf } from "./body";
import Changed from "./Changed";
import Choices, { Chosen } from "./Choices";
import Company, { type Standing } from "./Company";
import Echo from "./Echo";
import { sceneGains } from "./gains";
import Place, { Weather } from "./Place";
import { Across, KitchenTable } from "./props";
import { airOf, bgOf, cast, inLine, isFinalNight, onScreen } from "./stage";
import Talk from "./Talk";

type Part = "title" | "lines" | "choose" | "after" | "echo" | "changed";
export type Replay = { choice?: 0 | 1; version?: number };

/**
 * One scene of the story, from the title card to "what changed". It never touches the game: `onEnd` says what was
 * chosen, once. With `replay` (the diary) the answer is the one already given and nothing changes at the end.
 */
export default function Player({ game, now, locale, replay, onEnd }: { game: GameState; now: SceneNow; locale: Locale; replay?: Replay; onEnd: (choice?: 0 | 1, version?: number) => void }) {
  const c = getP5Copy(locale), x = getP5ExtraCopy(locale), sfx = useSfx();
  const [part, setPart] = useState<Part>("title"), [step, setStep] = useState(0), [ready, setReady] = useState("");
  const [picked, setPicked] = useState<{ choice?: 0 | 1; version: number }>({ version: 0 });
  const over = useRef(false), box = useRef<HTMLElement>(null);
  const text = sceneText(game, now, locale);
  const debut = debutOf(game), seven = inLine(now.id) ? debut?.cast ?? null : null;
  const roll = rollOf(game, now, text.guest);
  // Nobody stayed in reserve: Han Seol does not talk about them (condition of finalPassed).
  const opening = text.lines.map((line, i) => ({ line, bg: bgOf(now, i) })).filter((_, i) => !(now.id.startsWith("finalPassed") && seven && i === 1 && text.lines.length > 4 && !game.trainees.some((t) => !seven.some((p) => p.id === t.id))));
  const { choice, version } = picked, inAfter = part === "after" || part === "echo" || part === "changed", echo = sceneEchoKey(now.id, choice);
  const lines = inAfter && choice !== undefined ? text.choices![choice].after[version] ?? text.choices![choice].after[0] : opening.map((o) => o.line);
  const at = part === "title" ? 0 : Math.min(step, lines.length - 1), line = lines[at];
  const bg = inAfter && choice !== undefined ? bgOf(now, 0, choice) : opening[at].bg;
  const air = airOf(now.id, bg), final = isFinalNight(now.id), key = `${inAfter ? "after" : "lines"}:${at}`, whole = ready === key;
  const talking = part === "lines" || part === "after";
  const theme = talking ? onScreen(now.id, line, bg) : null, Set = (bg === "phone" && !seven) || (now.id === "morningAfter" && bg === "studio") ? PhoneSet : TvSet;
  const result = replay || part !== "changed" ? null : sceneGains(game, now, choice, SCENES[now.id].outcome, locale);

  const people: Standing[] = (() => {
    const list = cast(now, replay ? { ...roll, crew: [] } : roll, lines, at, inAfter ? choice : undefined, Boolean(theme));
    if (!seven) return part === "choose" ? list.map((p) => ({ ...p, lit: true, speaks: false })) : list;
    // The seven in line, Han Seol in front of them.
    const speaker = line[0] === "t" ? now.t?.id : line[0] === "o" && !now.id.startsWith("finalPassed") ? now.o?.id : null, mentor = roll.of("mentor")!;
    const row = seven.map((p, i): Standing => ({ body: roll.trainee(p.id) ?? { key: p.id, name: p.name, face: p.face, tag: "#d81b78" }, row: "back", speaks: p.id === speaker, lit: !theme, expression: p.id === speaker ? "excited" : (["excited", "happy", "excited", "happy", now.id.startsWith("finalPassed") ? "sad" : "happy", "excited", "happy"] as const)[i % 7] }));
    return line[0] === "mentor" ? [...row, { body: mentor, row: "front", speaks: true, lit: true, expression: "normal" }] : row;
  })();
  const dated = Boolean(seven && debut && part === "lines" && bg === "hall" && lines.slice(0, at + 1).some((l) => l[1].includes(dateText(debut.date, locale))));

  const go = (to: Part, first = 0) => { setPart(to); setStep(first); };
  const end = () => { if (over.current) return; over.current = true; onEnd(choice, version); };
  const settle = () => (replay || (choice === undefined && !text.outcome) ? end() : (sfx.play("reveal"), go("changed")));
  // Some choices reach people: the scene goes to where they are before it ends.
  const heard = () => (echo ? go("echo", lines.length - 1) : settle());
  const next = () => {
    if (part === "echo") return;
    if (part === "title") { sfx.play("click"); return go("lines"); }
    if (part === "changed") return end();
    if (part === "choose") { if (replay) go("after"); return; }
    if (!whole) return setReady(key);
    if (step + 1 < lines.length) return setStep(step + 1);
    if (part === "after" || !text.choices) return heard();
    if (replay) setPicked({ choice: replay.choice, version: replay.version ?? 0 });
    go("choose", lines.length - 1);
  };
  const pick = (k: 0 | 1) => {
    if (part !== "choose" || replay) return;
    sfx.play("stamp");
    setPicked({ choice: k, version: sceneVersion(game, now.id, k, text.choices![k].after.length) });
    go("after");
  };
  const skip = () => {
    if (replay || part === "after" || !text.choices) return replay ? end() : settle();
    go("choose", lines.length - 1);
  };

  const act = useRef({ next, pick });
  useEffect(() => { act.current = { next, pick }; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const on = document.activeElement as HTMLElement | null, inside = !on || on === document.body || box.current?.contains(on) || on.contains(box.current);
      if (!inside) return;
      if (e.key === "1" || e.key === "2") return act.current.pick(e.key === "1" ? 0 : 1);
      if (e.key === "ArrowRight" || ((e.key === "Enter" || e.key === " ") && !on?.closest("button, a, input"))) { e.preventDefault(); act.current.next(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const voice = line[0] === "narrator" ? null : line[0] === "news" ? { name: bg === "phone" ? x.scene.onPhone : x.scene.onTv, tag: "#1b4fd1" } : (() => { const b = roll.of(line[0]); return b ? { name: b.name, tag: b.tag } : null; })();
  const said = (voice ? `${voice.name}: ` : "") + line[1];

  return (
    <section ref={box} data-testid="p1-scene" data-scene={now.id} data-part={part} aria-label={text.title} className="relative min-h-0 flex-1 overflow-hidden bg-[#120c24] text-white supports-[overflow:clip]:overflow-clip">
      <AnimatePresence initial={false}>
        <m.div key={bg} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.9, ease: EASE.inOut } }} exit={{ opacity: 0, transition: { duration: 0.9, delay: 0.2 } }} className="absolute inset-0"><Place id={bg} air={air} /></m.div>
      </AnimatePresence>

      {/* The people end behind the box of the line, never in the air. */}
      <div className={`absolute inset-x-0 top-0 transition-[bottom] duration-500 ${part === "choose" ? "bottom-[4rem] sm:bottom-[12rem]" : "bottom-[5rem] lg:bottom-[5.5rem]"}`}>
        {part === "title" ? null : <Company people={people} line={Boolean(seven)} solid={!final} dark={air.includes("night") || bg === "stairs"} marks={part === "after" || part === "lines"} />}
      </div>
      {final && bg === "hall" ? <div aria-hidden="true" className={`absolute inset-x-0 ${seven ? "bottom-[12rem]" : "bottom-[9rem]"} z-[4] h-[12%] lg:bottom-[9.5rem] lg:h-[17%]`}><Fans step={4} tones={fanTones(game)} size="clamp(2.2rem,7dvh,4.6rem)" dark="#1a0c30" className="absolute inset-0" /><i className="absolute inset-x-0 top-full block h-[60vh] -translate-y-3 bg-[linear-gradient(#1a0c30,#0c0520)]" /></div> : null}
      {now.id === "firstWin" && part !== "title" ? <KitchenTable show={trophies(game).at(-1)?.show ?? "votes"} /> : null}
      <AnimatePresence>
        {now.id === "corridor" && bg === "corridor" && talking && !inAfter && !lines.slice(0, at + 1).some((l) => l[0] === "guest") ? <Across key="noctyra" /> : null}
      </AnimatePresence>
      {/* The official photo: the flash of the camera when everybody shouts. */}
      {seven && !final && bg === "agency" && part === "lines" && at === lines.length - 1 ? <i key="flash" aria-hidden="true" className="ms-shutter pointer-events-none absolute inset-0 z-[7] block bg-white" /> : null}
      {part !== "title" ? <Weather id={bg} air={air} /> : null}
      <i aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-[linear-gradient(transparent,rgba(12,5,30,0.55)_45%,rgba(10,4,26,0.94)_82%)]" />

      <AnimatePresence>
        {theme ? (
          <m.div key={theme} aria-hidden="true" initial={{ opacity: 0, y: -60, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.modal }} exit={{ opacity: 0, y: -40, transition: { duration: 0.3 } }}
            className={`pointer-events-none absolute inset-x-0 top-[max(4.5rem,9%)] z-[6] mx-auto ${seven ? "w-[min(60%,calc(28dvh*1.4))]" : "w-[min(78%,calc(38dvh*1.4))] sm:w-[calc(40dvh*1.4)]"}`}>
            <i className="ms-tv absolute inset-[-35%] rounded-full bg-[radial-gradient(closest-side,rgba(150,190,255,0.5),transparent)]" />
            <Set><Broadcast theme={theme} className="ms-turnon" /></Set>
          </m.div>
        ) : null}
        {dated ? (
          <m.div key="date" aria-hidden="true" initial={{ opacity: 0, scale: 2.4, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: -3, transition: { ...SPRING.pop, delay: 0.25 } }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-x-3 top-[max(4.6rem,8%)] z-[6] text-center">
            <span className="inline-block rounded-2xl border-[4px] border-[#160c28] bg-[linear-gradient(#fff3b8,#ffd23d)] px-5 py-2 text-[#2a0f3a] shadow-[0_6px_0_#160c28,0_0_5rem_rgba(255,210,90,0.65)] lg:rounded-[2rem] lg:border-[6px] lg:px-12 lg:py-4">
              <span className="block text-sm font-black uppercase tracking-[0.3em] text-[#a3125a] lg:text-2xl">{x.done.debut}</span>
              <b className="block font-display text-[clamp(1.9rem,8.2vw,6rem)] font-normal leading-none tracking-wide">{dateText(debut!.date, locale)}</b>
            </span>
          </m.div>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">{part === "title" ? text.title : talking ? said : ""}</p>

      {/* The whole screen is the button: a tap finishes the line, the next one goes on. */}
      {part === "title" || talking ? <button type="button" data-testid="p1-next" onClick={next} aria-label={part === "title" ? x.scene.begin : c.scene.next} className="absolute inset-0 z-10 h-full w-full cursor-pointer outline-none focus-visible:shadow-[inset_0_0_0_4px_#ffe27a]" /> : null}

      <AnimatePresence>
        {part === "title" ? <Title key="title" day={now.day} title={text.title} begin={x.scene.begin} locale={locale} /> : null}
      </AnimatePresence>

      {part !== "title" ? (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-2 lg:inset-x-7 lg:top-6">
          <h1 className="ms-fade min-w-0 rounded-xl border-[3px] border-[#160c28] bg-[#1b0f33]/90 px-3 py-1.5 leading-tight shadow-[0_3px_0_#160c28] lg:px-5 lg:py-2.5"><span className="block text-[0.7rem] font-extrabold uppercase tracking-wider text-[#ffc6de] lg:text-base">{formatDate(dateOf(now.day), locale)}</span><span className="font-display text-lg font-normal tracking-wide lg:text-3xl">{text.title}</span></h1>
          {part === "choose" || part === "echo" || part === "changed" ? null : <button type="button" data-testid="p1-skip" onClick={skip} className="pointer-events-auto flex h-11 shrink-0 items-center gap-1.5 rounded-full border-[3px] border-[#160c28] bg-[#1b0f33]/90 px-4 text-sm font-extrabold shadow-[0_3px_0_#160c28] hover:bg-[#3a2266] lg:h-14 lg:px-6 lg:text-xl"><IconSkip size="1.2em" duo={false} />{replay ? c.scene.close : c.scene.skip}</button>}
        </div>
      ) : null}

      {talking ? (
        <div className="pointer-events-none absolute inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 lg:inset-x-8 lg:bottom-9">
          <Talk key={inAfter ? "after" : "lines"} voice={voice} narrator={line[0] === "narrator"} text={line[1]} whole={whole} onDone={() => setReady(key)} at={at} total={lines.length} next={c.scene.next} />
        </div>
      ) : null}

      {part === "echo" && echo ? <Echo game={game} echo={echo} locale={locale} onDone={settle} /> : null}

      {part === "choose" ? (
        <div className="absolute inset-0 z-[15] flex flex-col overflow-y-auto bg-[linear-gradient(rgba(12,5,30,0.1),rgba(12,5,30,0.72)_50%)] px-3 pb-5 pt-20 lg:px-8 lg:pb-10 lg:pt-28">
          <div className="mt-auto" role="group" aria-label={c.scene.choose}>
            {replay ? <><Chosen now={now} choice={choice!} label={text.choices![choice!].label} hint={text.choices![choice!].hint} locale={locale} /><Go onClick={next} label={c.scene.next} /></> : (
              <>
                <h2 className="ms-rise mb-3 text-center font-display text-[2rem] font-normal leading-none tracking-wide [text-shadow:0_3px_0_#160c28,0_0_1.5rem_#160c28] lg:mb-7 lg:text-[3.6rem]">{c.scene.choose}</h2>
                <Choices game={game} now={now} text={text} roll={roll} locale={locale} onPick={pick} />
              </>
            )}
          </div>
        </div>
      ) : null}

      {part === "changed" && result ? (
        <div className="absolute inset-0 z-[15] flex flex-col justify-end bg-[linear-gradient(rgba(12,5,30,0.15),rgba(12,5,30,0.7)_60%)] pb-5 pt-20 lg:pb-12 lg:pt-28">
          <div className="relative min-h-0 overflow-y-auto px-3 pb-2 pt-8 lg:px-8 lg:pt-12"><Changed before={game} after={result.after} gains={result.gains} hint={choice === undefined ? text.outcome : text.choices![choice].hint} chosen={choice === undefined ? undefined : text.choices![choice].label} locale={locale} /></div>
          <Go onClick={next} label={c.scene.next} />
        </div>
      ) : null}
    </section>
  );
}

const dateText = (day: number, locale: Locale) => dateOf(day).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const Go = ({ onClick, label }: { onClick: () => void; label: string }) => (
  <div className="mt-3 flex shrink-0 justify-center lg:mt-6"><button type="button" autoFocus data-testid="p1-next" onClick={onClick} className="min-h-12 rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-9 text-lg font-extrabold text-white shadow-[0_4px_0_#160c28] outline-offset-4 hover:bg-[#f02a86] focus-visible:outline-4 focus-visible:outline-[#ffe27a] active:translate-y-1 active:shadow-none lg:min-h-16 lg:px-14 lg:text-2xl">{label}</button></div>
);

/** The page of the calendar with the day, over the place. */
function Title({ day, title, begin, locale }: { day: number; title: string; begin: string; locale: Locale }) {
  const d = dateOf(day), say = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(locale, { ...o, timeZone: "UTC" });
  return (
    <m.div exit={{ opacity: 0, transition: { duration: 0.45 } }} className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-[radial-gradient(circle_at_50%_45%,rgba(20,8,48,0.2),rgba(14,5,34,0.86))] p-6 text-center">
      <div>
        <m.div aria-hidden="true" initial={{ opacity: 0, y: -90, rotate: -16 }} animate={{ opacity: 1, y: 0, rotate: -4, transition: { ...SPRING.modal, delay: 0.15 } }} className="mx-auto w-[9.5rem] overflow-hidden rounded-2xl border-[4px] border-[#160c28] bg-[#fffaf2] text-[#26123d] shadow-[0_7px_0_#160c28,0_20px_50px_rgba(5,0,20,0.6)] lg:w-[15rem] lg:rounded-[1.7rem] lg:border-[5px]">
          <span className="relative block border-b-[4px] border-[#160c28] bg-[#e01b5a] pb-1.5 pt-3 text-sm font-black uppercase tracking-[0.18em] text-white lg:pt-5 lg:text-xl">{say({ month: "long" })}{[0, 1].map((i) => <i key={i} className={`absolute top-1 h-2 w-2 rounded-full bg-[#160c28] lg:h-3 lg:w-3 ${i ? "right-[24%]" : "left-[24%]"}`} />)}</span>
          <b className="block pt-1 font-display text-[5.6rem] font-normal leading-[0.95] lg:text-[9rem]">{d.getUTCDate()}</b>
          <span className="block pb-2 text-xs font-extrabold text-[#6b5480] lg:pb-3 lg:text-lg">{say({ weekday: "long" })} · {d.getUTCFullYear()}</span>
        </m.div>
        <m.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.5, ease: EASE.out } }} className="mx-auto mt-6 max-w-[18ch] font-display text-[clamp(2.7rem,12vw,7rem)] font-normal leading-[1.02] tracking-wide [text-shadow:0_4px_0_#160c28,0_0_3rem_rgba(255,95,162,0.55)] lg:mt-9">{title}</m.h1>
        <m.span aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.8 } }} className="mt-6 inline-block rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-8 py-2.5 text-lg font-extrabold shadow-[0_4px_0_#160c28] lg:mt-9 lg:px-12 lg:py-3.5 lg:text-2xl">{begin}</m.span>
      </div>
    </m.div>
  );
}
