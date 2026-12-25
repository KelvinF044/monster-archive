import * as m from "motion/react-m";
import { useEffect, useId, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getMeetingCopy } from "../../content/meeting-copy";
import { formatWon } from "../../copy";
import { debutWork, theSeven } from "../../debut";
import { dateOf, type GameState } from "../../engine";
import { faceOf } from "../../face";
import Stamp from "../../fx/Stamp";
import { IconCheck, IconLock, IconMoney } from "../../icons";
import { bookBlock, bookMeeting, gameGift, hallForecast, hallGift, HALL_IDS, LETTERS, letterGift, letterSuits, MEETING_GAMES, MEETING_SONGS, meetingForecast, meetingOf, planMeeting, seeMeeting, songGift, songOpen, WRITER, writerFans, type MeetingPlan } from "../../meeting";
import { SPRING } from "../../motion-tokens";
import { shortName } from "../../phone";
import Portrait from "../../portrait";
import { fanTones } from "../../road";
import { GameArt, Gifts, HallMap, LetterArt, SongArt } from "../../screens/meeting/art";
import HallScene, { clubOf, Curtain } from "../../screens/meeting/hall";
import { useSfx } from "../../sfx/useSfx";
import { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import { useWide } from "../debut/place";
import Person from "../road/person";
import SheetFrame, { CashChip, SheetHead } from "../SheetFrame";
import type { Sheet } from "../Sheets";

/**
 * The programme of the fan club meeting. On one side the hall itself: it changes size, fills up with who is going to come and
 * shows on its screen what was chosen. On the other, the programme printed on paper, with what each choice gives and takes.
 */
export default function MeetingPlanner({ game, setGame, locale, onClose }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onClose: () => void; onOpen: (s: Sheet) => void }) {
  const copy = getMeetingCopy(locale), c = copy.plan, now = meetingOf(game), wide = useWide(), { play } = useSfx(), why = useId(), [stamped, setStamped] = useState(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it opens
  useEffect(() => { const seen = seeMeeting(game); if (seen !== game) setGame(seen); }, []);
  if (!now) return null;
  const { plan, booked } = now, seven = theSeven(game), writer = seven.find((t) => t.id === plan.writer) ?? seven[0], concept = debutWork(game).concept ?? "elegant", look = CONCEPT_LOOK[concept];
  const house = hallForecast(game, plan.hall), all = meetingForecast(game, plan), block = booked ? null : bookBlock(game), won = (n: number) => formatWon(n, locale), n = (x: number) => x.toLocaleString(locale), extra = writerFans(game, writer.id), least = extra > WRITER.fans, suits = letterSuits(game, plan.letter, writer.id);
  const set = (more: Partial<MeetingPlan>) => { const next = planMeeting(game, more); if (next === game) return; play("click"); setGame(next); };
  const book = () => { const next = bookMeeting(game); if (next === game) return; play("stamp"); setStamped(true); setGame(next); };
  const date = dateOf(now.date), day = c.date(date.toLocaleDateString(locale, { day: "numeric", month: "long", timeZone: "UTC" }));

  const scene = (
    <HallScene hall={plan.hall} full={house.full} concept={concept} tones={fanTones(game)} name={clubOf(game)} view={wide ? "half" : "phone"} band={wide ? 42 : 44} hold={booked ? "sticks" : "calm"} light={booked ? "party" : "warm"} tall={wide ? 92 : 100}
      screen={<span className="absolute inset-0 flex items-start justify-center gap-[3cqw] pr-[12cqw] pt-[7cqh]">{[<SongArt key={plan.song} song={plan.song} className="h-[52cqh]" />, <GameArt key={plan.game} game={plan.game} className="h-[52cqh]" />, <LetterArt key={plan.letter} letter={plan.letter} className="h-[52cqh]" />].map((art) => <m.span key={art.key} initial={{ scale: 0.2, rotate: -14, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1, transition: SPRING.pop }} className="block">{art}</m.span>)}</span>}>
      <span className="absolute inset-x-0 bottom-[26%] top-0 block [container-type:size]"><m.span key={writer.id} initial={{ opacity: 0, x: "18%" }} animate={{ opacity: 1, x: 0, transition: SPRING.modal }} className="absolute inset-0 block"><Person face={faceOf(writer.look)} outfit={concept} expression="happy" x={wide ? 86 : 85} y={wide ? 66 : 62} half={wide ? "min(13cqh,8cqw)" : "15cqh"} move="ms-breathe" /></m.span></span>
    </HallScene>
  );
  const ticket = (
    <div className="relative w-fit -rotate-2 rounded-xl border-[3px] border-[#160c28] bg-[#fffaf0] text-center text-[#2a1636] shadow-[0_0.25rem_0_#160c28,0_0.8rem_1.4rem_rgba(10,2,30,0.5)] lg:rounded-2xl">
      <span className="block rounded-t-[0.5rem] bg-[#e01b74] px-3 py-0.5 text-xs font-black uppercase tracking-widest text-white lg:rounded-t-xl lg:text-base">{date.toLocaleDateString(locale, { weekday: "long", timeZone: "UTC" })}</span>
      <b className="block font-display text-[2.4rem] font-normal leading-none lg:text-[4.2rem]">{date.getUTCDate()}</b><span className="block px-2 pb-1 text-xs font-extrabold lg:text-base">{date.toLocaleDateString(locale, { month: "long", timeZone: "UTC" })}</span>
    </div>
  );
  const attend = (
    <span className="flex max-w-full items-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#1b0f33]/90 px-3 py-1 text-[0.82rem] font-extrabold leading-tight text-white max-[359px]:px-2 max-[359px]:text-xs lg:px-5 lg:py-2 lg:text-lg">{c.people(n(house.people), n(house.seats))}{house.full >= 1 ? <span className="shrink-0 -rotate-3 rounded-md border-2 border-[#160c28] bg-[#ffe27a] px-1.5 text-[#3a2400]">{c.full}</span> : null}</span>
  );
  const forecast = (
    <section aria-label={c.forecast} data-testid="meeting-forecast" className="rounded-2xl border-[3px] border-[#160c28] bg-[#fff3c9] px-3 py-2.5 text-[#2a1636] lg:px-5 lg:py-3">
      <span className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 className="font-display text-xl font-normal leading-tight lg:text-[1.7rem]">{c.forecast}</h3><span className="text-[0.82rem] font-extrabold tabular-nums lg:text-lg">{c.income(won(all.income))} · {c.cost(won(all.cost))}</span></span>
      <Gifts gift={all} c={c.gifts} locale={locale} dark className="mt-1.5 lg:gap-1.5" />
      <p className="mt-1.5 text-xs font-semibold leading-snug text-[#5a4166] lg:text-[0.95rem]">{c.forecastHint}</p>
    </section>
  );
  const button = booked ? (
    <div data-testid="meeting-booked" role="status" className="flex items-center gap-3 max-[359px]:flex-col max-[359px]:gap-1.5 lg:gap-5"><span className="shrink-0 -rotate-3 rounded-xl border-[3px] border-[#160c28] bg-[#23b26d] px-3 py-1.5 font-display text-lg font-normal leading-tight text-white lg:px-5 lg:text-2xl">{c.booked}</span><p className="min-w-0 text-[0.84rem] font-semibold leading-snug text-white lg:text-lg">{c.bookedHint}</p></div>
  ) : (
    <>
      {wide || block ? <p id={why} role="status" className={`mb-1.5 text-center text-[0.82rem] font-semibold leading-snug lg:mb-0 lg:min-w-0 lg:flex-1 lg:text-left lg:text-[1.05rem] ${block ? "rounded-xl border-2 border-[#160c28] bg-[#ffd9a8] px-3 py-1.5 text-[#4a1f00]" : "text-white"}`}>{block === "money" ? c.poor : block === "song" ? c.noSong : c.deadline}</p> : null}
      <div className="flex items-center gap-2 lg:contents">{wide ? null : <CashChip money={game.money} />}<button type="button" data-testid="meeting-book" aria-describedby={why} disabled={block !== null} onClick={book} className="flex min-h-[3.25rem] min-w-0 flex-1 items-center justify-center gap-2 lg:flex-none lg:gap-2.5 rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-3 text-[1.02rem] font-extrabold max-[359px]:text-[0.92rem] leading-tight text-white shadow-[0_0.25rem_0_#160c28] transition-transform enabled:hover:-translate-y-0.5 enabled:hover:bg-[#f0338a] disabled:bg-[#d9cde6] disabled:text-[#5b4a6e] lg:w-auto lg:px-9 lg:text-[1.4rem]">{block ? <IconLock size={20} /> : wide ? <IconMoney size={24} /> : null}{c.book(won(house.cost))}</button></div>
    </>
  );
  const pick = { locked: Boolean(booked) };
  const programme = (
    <div className="space-y-3.5 p-3 lg:space-y-3 lg:px-5 lg:py-4">
      {wide || booked ? null : <p id={block ? undefined : why} className="text-[0.84rem] font-semibold leading-snug text-[#5a4166]">{c.deadline}</p>}
      {now.moved && !booked ? <p className="rounded-xl border-2 border-[#8a6fc0] bg-[#ece4fb] px-3 py-2 text-[0.84rem] font-semibold leading-snug text-[#3a2266] lg:text-lg">{c.moved}</p> : null}
      <Group title={c.hall} text={c.halls[plan.hall].text}>
        <span className="grid gap-2 sm:grid-cols-3 lg:gap-2.5">{HALL_IDS.map((h) => { const f = hallForecast(game, h); return <Pick key={h} id={`hall-${h}`} on={plan.hall === h} {...pick} onPick={() => set({ hall: h })} name={c.halls[h].name} label={`${c.halls[h].name}. ${c.people(n(f.people), n(f.seats))}. ${c.cost(won(f.cost))}`} art={<HallMap hall={h} full={f.full} className="w-full" />} foot={<><span className="flex flex-wrap gap-x-2 text-[0.82rem] font-extrabold leading-tight tabular-nums lg:text-base lg:leading-tight"><b>{n(f.people)}/{n(f.seats)}</b><b className="text-[#a3125a]">{won(f.cost)}</b></span><Gifts gift={hallGift(game, h)} c={c.gifts} locale={locale} className="mt-1" /></>} />; })}</span>
      </Group>
      <Group title={c.song} text={c.songs[plan.song].text} note={MEETING_SONGS.some((s) => !songOpen(game, s)) ? c.noSong : undefined}>
        <span className="grid gap-2 sm:grid-cols-3 lg:gap-2.5">{MEETING_SONGS.map((s) => <Pick key={s} id={`song-${s}`} on={plan.song === s} off={!songOpen(game, s)} {...pick} onPick={() => set({ song: s })} name={c.songs[s].name} art={<SongArt song={s} className="h-12 lg:h-14" />} foot={<Gifts gift={songGift(s)} c={c.gifts} locale={locale}/>} />)}</span>
      </Group>
      <Group title={c.game} text={c.games[plan.game].text}>
        <span className="grid gap-2 sm:grid-cols-2 lg:gap-2.5">{MEETING_GAMES.map((g) => <Pick key={g} id={`game-${g}`} on={plan.game === g} {...pick} onPick={() => set({ game: g })} name={c.games[g].name} art={<GameArt game={g} className="h-12 lg:h-14" />} foot={<Gifts gift={gameGift(g)} c={c.gifts} locale={locale}/>} />)}</span>
      </Group>
      <Group title={c.letter} text={c.letters[plan.letter].text}>
        <span className="grid gap-2 sm:grid-cols-3 lg:gap-2.5">{LETTERS.map((l) => <Pick key={l} id={`letter-${l}`} on={plan.letter === l} {...pick} onPick={() => set({ letter: l })} name={c.letters[l].name} art={<LetterArt letter={l} className="h-12 lg:h-14" />} foot={<Gifts gift={letterGift(l)} c={c.gifts} locale={locale}/>} />)}</span>
      </Group>
      <Group title={c.writer} text={least ? c.fewest(n(extra)) : suits ? c.suits : undefined}>
        <span className="grid grid-cols-4 gap-2 sm:grid-cols-7 lg:gap-2.5">{seven.map((t) => { const on = t.id === writer.id, fits = letterSuits(game, plan.letter, t.id), few = writerFans(game, t.id) > WRITER.fans; return (
          <button key={t.id} type="button" data-testid={`meeting-writer-${t.id}`} aria-pressed={on} disabled={booked} aria-label={[t.name, fits ? c.suits : "", few ? c.fewest(n(writerFans(game, t.id))) : ""].filter(Boolean).join(". ")} onClick={() => set({ writer: t.id })} className={`relative min-w-0 rounded-2xl border-[3px] pb-1 transition-transform enabled:hover:-translate-y-0.5 ${on ? "border-[#e01b74] bg-[#ffd9ea] shadow-[0_0.2rem_0_#a3125a]" : "border-[#160c28] bg-white"} ${booked && !on ? "opacity-55" : ""}`}>
            <span className="relative block aspect-square overflow-hidden rounded-t-xl" style={{ background: `linear-gradient(${look.c}, ${look.pale})` }}><Portrait look={t.look} expression={on ? "happy" : "normal"} className="h-full w-full" /></span>
            <b className="block truncate px-1 text-xs font-extrabold leading-tight lg:text-base">{shortName(t.name)}</b>
            <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 flex gap-0.5">{few ? <Mark c="#ffe27a"><path d="M0-9L2.600-3 9-2.500 4.200 1.800 5.600 8 0 4.700-5.600 8-4.200 1.800-9-2.500-2.600-3Z" fill="#c98406" /></Mark> : null}{fits ? <Mark c="#ffb3d4"><path d="M0 8C-11 1-9-7-4.500-7-2-7-.5-5 0-4 .5-5 2-7 4.500-7 9-7 11 1 0 8Z" fill="#e01b74" /></Mark> : null}</span>
          </button>
        ); })}</span>
      </Group>
      {wide ? null : forecast}
    </div>
  );
  const paper = "relative border-[3px] border-[#160c28] bg-[#fffaf0] bg-[radial-gradient(rgba(224,27,116,0.08)_1.5px,transparent_2px)] bg-[length:1.1rem_1.1rem] text-[#2a1636] shadow-[0_1.2rem_2.4rem_rgba(10,2,30,0.6)]";
  const stamp = booked && stamped ? <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 grid place-items-center"><Stamp tone="hot" rotate={-10} className="!text-5xl lg:!text-7xl">{c.booked}</Stamp></span> : null;

  return (
    <SheetFrame id="meeting" label={c.title} onClose={onClose} className="bg-[#2a1848]">
      {wide ? (
        <>
          <div className="absolute bottom-[11.2rem] left-0 top-0 w-[47%] border-b-[5px] border-[#160c28]">{scene}<i className="absolute inset-x-0 top-0 block h-[34%] bg-[linear-gradient(rgba(20,6,44,0.82),transparent)]" /></div><div className="absolute bottom-0 left-0 h-[11.2rem] w-[47%] bg-[linear-gradient(#5a2a72,#34164e)]" />
          <div className="absolute inset-y-0 right-0 w-[53.4%] overflow-hidden border-l-[5px] border-[#160c28]"><VelvetWall tint={look.wall} /></div>
          <SheetHead title={c.title} hint={c.intro} onClose={onClose}><CashChip money={game.money} /></SheetHead>
          <div className="relative z-10 flex min-h-0 flex-1 gap-6 px-6 pb-5 pt-3">
            <div className="flex w-[45.4%] shrink-0 flex-col justify-between gap-3"><span className="flex">{ticket}</span><div className="flex flex-col items-start gap-6">{attend}<div className="w-full">{forecast}</div></div></div>
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <div className={`${paper} min-h-0 flex-1 rotate-[0.4deg] overflow-hidden rounded-2xl`}><div className="ms-planscroll h-full overflow-y-auto overscroll-contain">{programme}</div>{stamp}</div>
              <div className="flex items-center gap-5 rounded-2xl border-[3px] border-[#160c28] bg-[#5a2a72] px-5 py-3 shadow-[0_0.4rem_1.2rem_rgba(10,2,30,0.5)]">{button}</div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="absolute inset-0"><VelvetWall tint={look.wall} /></div>
          <div className="relative z-10 h-[31dvh] min-h-[13rem] shrink-0 border-b-[4px] border-[#160c28]">{scene}<div className="relative z-10 bg-[linear-gradient(rgba(20,6,44,0.75),transparent)]"><SheetHead title={c.title} onClose={onClose} className="max-[359px]:[&_h2]:text-xl" /></div><div className="absolute bottom-10 left-3 z-10">{ticket}</div><div className="absolute inset-x-2 bottom-1.5 z-10 flex justify-center">{attend}</div></div>
          <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 pb-4 pt-3"><p className="mb-2.5 px-1 text-[0.86rem] font-semibold leading-snug text-white [text-shadow:0_1px_3px_#160c28]"><span className="sr-only">{day} </span>{c.intro}</p><div className={`${paper} rounded-2xl`}>{programme}{stamp}</div></div>
          <div className="relative z-20 shrink-0 border-t-[3px] border-[#160c28] bg-[#5a2a72] px-3 pb-[max(0.7rem,env(safe-area-inset-bottom))] pt-2">{button}</div>
        </>
      )}
    </SheetFrame>
  );
}

const Mark = ({ c, children }: { c: string; children: ReactNode }) => <svg viewBox="-14 -14 28 28" className="h-6 w-6 lg:h-8 lg:w-8"><circle r="12" fill={c} stroke="#160c28" strokeWidth="3" />{children}</svg>;
/** The wall behind the paper: the closed velvet of the hall. */
const VelvetWall = ({ tint }: { tint: string }) => <><Curtain open={0} tint={tint} fast /><i className="absolute inset-0 z-[2] block bg-[linear-gradient(rgba(20,6,44,0.35),rgba(20,6,44,0.1)_40%,rgba(20,6,44,0.55))]" /></>;

/** One line of the programme. The text belongs to what is chosen now. */
function Group({ title, text, note, children }: { title: string; text?: string; note?: string; children: ReactNode }) {
  return (
    <section role="group" aria-label={title}>
      <span className="mb-1.5 flex flex-wrap items-baseline gap-x-3"><h3 className="font-display text-xl font-normal leading-tight text-[#a3125a] lg:text-[1.7rem]">{title}</h3>{text ? <span key={text} className="ms-fade min-w-0 text-[0.82rem] font-semibold leading-snug text-[#5a4166] lg:text-[1.05rem]">{text}</span> : null}</span>
      {children}
      {note ? <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#6a5478] lg:text-base"><IconLock size={15} />{note}</p> : null}
    </section>
  );
}
function Pick({ id, on, off = false, locked, onPick, name, label, art, foot }: { id: string; on: boolean; off?: boolean; locked: boolean; onPick: () => void; name: string; label?: string; art: ReactNode; foot: ReactNode }) {
  return (
    <button type="button" data-testid={`meeting-${id}`} aria-pressed={on} aria-label={label} disabled={locked || off} onClick={onPick}
      className={`relative flex min-h-[4.2rem] min-w-0 items-center gap-2.5 rounded-2xl border-[3px] px-2.5 py-1.5 text-left transition-transform enabled:hover:-translate-y-0.5 lg:px-2 lg:py-2 ${on ? "border-[#e01b74] bg-[#ffe3ef] shadow-[0_0.25rem_0_#a3125a]" : "border-[#160c28] bg-white"} ${off || (locked && !on) ? "opacity-55 grayscale-[0.5]" : ""}`}>
      {on ? <span aria-hidden="true" className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border-[2.5px] border-[#160c28] bg-[#e01b74] text-white lg:h-8 lg:w-8"><IconCheck size={15} strokeWidth={3.6} /></span> : null}
      <span aria-hidden="true" className="flex w-[5.2rem] shrink-0 justify-center lg:w-[4.9rem]">{art}</span>
      <span className="min-w-0 flex-1"><b className="block text-[0.95rem] font-extrabold leading-tight lg:text-[1.12rem]">{name}</b><span className="mt-1 block">{foot}</span></span>
    </button>
  );
}
