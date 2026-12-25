import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { Fans } from "../../agency/fans";
import { agendaMentor, getPromoCopy } from "../../content/promo-copy";
import { getMeetingCopy } from "../../content/meeting-copy";
import { debutWork, REHEARSAL, theSeven, type Concept } from "../../debut";
import { dateOf, type GameState } from "../../engine";
import { faceOf } from "../../face";
import { IconCalendar, IconCheck, IconEnergy, IconHeart, IconLock, IconMic, IconVan } from "../../icons";
import { getMeetingLines } from "../../hud/meeting-text";
import { PHASE2 } from "../../launch";
import { meetingOf, meetingOpen } from "../../meeting";
import { SPRING } from "../../motion-tokens";
import { grandOpen, GRAND_AFTER, isShow, nearPoints, NOCTYRA_DAY, PLANS, PROMO_WEEKS, promoOf, promoOver, REST, rivalsOf, seeAgenda, setSlot, SHOW, SHOWS, SIGNING, signingClosed, slotBlock, SLOT_DAY, slotDay, SLOTS, stagesDone, suggestedAgenda, trophies, type Plan, type ShowRecord, type Slot } from "../../promo";
import { fanTones } from "../../road";
import { weekdayOf } from "../../routine";
import { INK, Mentor, range } from "../../screens/debut/night-parts";
import { getPromoExtra } from "../../screens/promo/extra-copy";
import { ActEmblem, CeilingBeams, Medal, PlanIcon, PosePerson, SLOT_LOOK, SlotIcon, smallBg, Trophy } from "../../screens/promo/promo-parts";
import { Thing } from "../../screens/promo/signing-parts";
import { useSfx } from "../../sfx/useSfx";
import { Place, useWide } from "../debut/place";
import Person from "../road/person";
import SheetFrame, { SheetHead } from "../SheetFrame";
import type { Sheet } from "../Sheets";

/**
 * The week of the group, on the white board of the agency. Each day is a picture of where the seven are going to be: it
 * changes as soon as the plan changes, and so does the battery of that day and of the ones after it.
 */
export default function Agenda({ game, setGame, locale, onClose, onOpen }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onClose: () => void; onOpen: (s: Sheet) => void }) {
  const copy = getPromoCopy(locale), c = copy.week, { play } = useSfx(), wide = useWide(), promo = promoOf(game), over = promoOver(game), concept = debutWork(game).concept ?? "elegant";
  const [touched, setTouched] = useState<Plan | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it opens
  useEffect(() => { const now = seeAgenda(game); if (now !== game) setGame(now); }, []);
  const agenda = promo?.agenda, idea = suggestedAgenda(game), won = trophies(game), done = stagesDone(game), energy = batteries(game);
  const can = SLOTS.some((slot) => PLANS.some((p) => !slotBlock(game, slot, p))), same = SLOTS.every((slot) => slotBlock(game, slot, idea[slot]) !== null || agenda?.[slot] === idea[slot]), full = !over && SLOTS.every((s) => agenda?.[s] === "go");
  const choose = (slot: Slot, plan: Plan) => { const next = setSlot(game, slot, plan); if (next === game) return; play(plan === "go" ? "evalGood" : "click"); setTouched(plan); setGame(next); };
  const suggest = () => { play("stamp"); setTouched(null); setGame(SLOTS.reduce((s, slot) => setSlot(s, slot, idea[slot]), game)); };
  const title = over ? c.over.title : c.title(promo?.week ?? 1);

  const goal = (
    <div className="rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf0] px-3 py-2 text-[#2a1636] shadow-[0_0.5rem_1.2rem_rgba(16,4,36,0.45)]">
      <b className="block text-sm font-extrabold leading-tight lg:text-[1rem]">{c.stages(Math.min(done, PHASE2.stages), PHASE2.stages)}</b>
      <span aria-hidden="true" className="mt-1.5 grid grid-cols-8 gap-1">{range(PHASE2.stages).map((i) => <i key={i} className={`grid aspect-square place-items-center rounded-full border-2 border-[#160c28] ${i < done ? "bg-[#e01b74] text-white" : "bg-[#e8dcf3] text-[#9a86ad]"}`}><IconMic size={wide ? 13 : 17} duo={false} /></i>)}</span>
    </div>
  );
  const shelf = <Shelf list={won} text={won.length ? c.trophies(won.length) : c.noTrophies} />;
  const doors = (
    <nav className={`grid gap-2 lg:grid-cols-1 lg:gap-1.5 ${meetingOpen(game) ? "grid-cols-2" : "grid-cols-3"}`}>
      {meetingOpen(game) ? <Door id="promo-meeting" color="#e01b74" onClick={() => onOpen({ id: "meeting" })} icon={<IconCalendar size={20} duo={false} />}>{getMeetingCopy(locale).plan.title}</Door> : null}
      <Door id="promo-fans" color="#ff5fa2" onClick={() => onOpen({ id: "fans" })} icon={<IconHeart size={20} duo={false} />}>{c.doors.fans}</Door>
      <Door id="promo-room" color="#9a6bff" onClick={() => onOpen({ id: "debut" })} icon={<IconMic size={20} duo={false} />}>{c.doors.room}</Door>
      <Door id="promo-road" color="#ff9a3d" onClick={() => onOpen({ id: "road" })} icon={<IconVan size={20} duo={false} />}>{c.doors.road}</Door>
    </nav>
  );
  const says = full ? c.full : touched ? c.plans[touched].hint : agendaMentor(locale, game);
  // The other group of the year came out: their picture, for a week.
  const news = !over && game.day >= NOCTYRA_DAY && game.day < NOCTYRA_DAY + 7 ? <NewAct name={copy.acts.noctyra.name} line={copy.acts.noctyra.line} /> : null;
  const foot = (
    <div className="flex flex-wrap items-end gap-2 lg:flex-nowrap lg:gap-4">
      {wide ? <><Mentor className="min-w-0 flex-1">{says}</Mentor>{news}</> : full || touched ? <p role="status" className="basis-full text-center text-[0.82rem] font-semibold leading-snug text-white">{says}</p> : null}
      {can ? <button type="button" data-testid="promo-suggest" disabled={same} onClick={suggest} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#ffe27a] px-4 text-sm font-extrabold leading-tight text-[#3a2400] shadow-[0_0.2rem_0_#160c28] enabled:hover:bg-[#fff0b0] disabled:bg-[#efe4fa] disabled:text-[#5f4a75] lg:min-h-14 lg:flex-none lg:text-base">{same ? <IconCheck size={18} strokeWidth={3.200} /> : null}{same ? c.suggested : c.suggest}</button> : null}
      <button type="button" data-testid="promo-save" onClick={onClose} className="flex min-h-12 flex-1 items-center justify-center rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-5 text-base font-extrabold leading-tight text-white shadow-[0_0.2rem_0_#160c28] hover:bg-[#f0338a] lg:min-h-14 lg:flex-none lg:px-7 lg:text-lg">{can ? c.save : getPromoExtra(locale).go}</button>
    </div>
  );
  const days = SLOTS.map((slot, i) => <Day key={slot} slot={slot} n={i} game={game} locale={locale} concept={concept} energy={energy[slot]} onChoose={choose} onMeeting={() => onOpen({ id: "meeting" })} />);

  return (
    <SheetFrame id="promo" label={title} onClose={onClose} className="bg-[#3a2458]">
      <Place concept={concept} decor="edges" dim="bg-[linear-gradient(rgba(24,8,48,0.72),rgba(24,8,48,0.18)_26%,rgba(24,8,48,0.3)_70%,rgba(24,8,48,0.75))]" />
      <SheetHead title={title} hint={over ? c.over.hint : <span className="max-lg:hidden">{c.hint}</span>} onClose={onClose} className="lg:!pt-3">
        {promo && promo.week > PROMO_WEEKS && !over ? <span className="ms-badge mt-1 shrink-0 rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-3 py-1 text-sm font-extrabold text-[#3a2400]">{c.extra}</span> : null}
      </SheetHead>
      {wide ? (
        <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-2.5 px-6 pb-3 pt-2.5">
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_16.5rem] gap-5">
            <m.div initial={{ y: "-6%", opacity: 0 }} animate={{ y: 0, opacity: 1, transition: SPRING.modal }} className="ms-planner relative min-h-0">
              {/* Magnets, a pen on the tray and the string of the frame. */}
              <span aria-hidden="true" className="absolute -bottom-3 right-10 z-10 flex gap-2">{["#e01b74", "#4b3fe0", "#23a26d"].map((x) => <i key={x} className="h-3 w-14 rounded-full border-2 border-[#160c28]" style={{ background: `linear-gradient(90deg, ${x} 72%, #fff 72%)` }} />)}</span>
              {over ? <Scrapbook game={game} locale={locale} /> : <ol className="grid h-full grid-cols-5 gap-3 p-3">{days}</ol>}
            </m.div>
            <aside className="flex min-h-0 flex-col justify-between gap-2.5">{goal}{shelf}{doors}</aside>
          </div>
          {foot}
        </div>
      ) : (
        <>
          <div className="relative z-10 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 pb-4 pt-2">
            <Mentor>{agendaMentor(locale, game)}</Mentor>
            {news}
            {over ? <div className="ms-planner"><Scrapbook game={game} locale={locale} /></div> : <ol className="ms-planner space-y-3 p-2">{days}</ol>}
            {goal}{shelf}{doors}
          </div>
          <div className="relative z-20 shrink-0 border-t-[3px] border-[#160c28] bg-[#5a3a8a] px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2">{foot}</div>
        </>
      )}
    </SheetFrame>
  );
}

/** A page of a magazine with the picture of the group that has just come out. */
const NewAct = ({ name, line }: { name: string; line: string }) => (
  <figure data-testid="promo-noctyra" className="relative flex shrink-0 flex-col overflow-hidden rounded-xl border-[3px] border-[#160c28] bg-[#13265a] text-white shadow-[0_0.5rem_1.2rem_rgba(16,4,36,0.45)] lg:h-[5.6rem] lg:w-[27rem] lg:flex-row-reverse">
    <span aria-hidden="true" className="block h-32 shrink-0 bg-cover bg-[50%_24%] lg:h-full lg:w-[52%]" style={{ backgroundImage: `url(${smallBg("noctyra")})` }} />
    <figcaption className="flex min-w-0 flex-1 flex-col justify-center px-3 py-1.5"><b className="font-display text-xl font-normal leading-tight lg:text-2xl lg:leading-tight">{name}</b><span className="text-sm font-semibold leading-snug lg:text-[0.86rem] lg:leading-tight">{line}</span></figcaption>
  </figure>
);

const shortDate = (day: number, locale: Locale) => dateOf(day).toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "UTC" }).replace(".", "");
/** What each plan does to the energy of the seven, for the small number beside its name. */
const cost = (slot: Slot, plan: Plan) => (plan === "rest" ? REST.energy : plan === "practice" ? -REHEARSAL.energy : slot === "signing" ? -SIGNING.energy : -SHOW.energy);

/** Mean energy of the seven at the end of each day of the week, as the plan is now. Only for the drawing of the batteries. */
function batteries(game: GameState): Record<Slot, number> {
  const seven = theSeven(game), agenda = promoOf(game)?.agenda, today = weekdayOf(game.day), out = {} as Record<Slot, number>, night = 12;
  let now = seven.reduce((n, t) => n + t.energy, 0) / Math.max(1, seven.length), last = today;
  for (const slot of SLOTS) {
    const day = SLOT_DAY[slot], plan = agenda?.[slot] ?? "rest";
    if (day > today) {
      now = Math.min(100, now + Math.max(0, day - last - 1) * night);
      now = Math.max(0, Math.min(100, now + (cost(slot, plan) + (plan === "rest" ? night : 0))));
      last = day;
    }
    out[slot] = Math.round(now);
  }
  return out;
}
function Battery({ n, label }: { n: number; label: string }) {
  const color = n >= 60 ? "#23b26d" : n >= 35 ? "#f2a900" : "#e2622c", cells = Math.max(1, Math.round(n / 25));
  return (
    <svg viewBox="0 0 52 24" role="img" aria-label={label} className="h-[1.15rem] w-auto shrink-0"><rect x="2" y="2" width="43" height="20" rx="5" fill="#fff" stroke={INK} strokeWidth="3" /><path d="M48 8v8" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      {range(4).map((i) => <rect key={i} x={6 + i * 9} y="6" width="7" height="12" rx="1.500" fill={color} style={{ opacity: i < cells ? 1 : 0.12, transition: "opacity 0.3s" }} />)}</svg>
  );
}

/** One day: the place, the name, who else sings and the three plans. */
function Day({ slot, n, game, locale, concept, energy, onChoose, onMeeting }: { slot: Slot; n: number; game: GameState; locale: Locale; concept: Concept; energy: number; onChoose: (slot: Slot, plan: Plan) => void; onMeeting: () => void }) {
  const copy = getPromoCopy(locale), c = copy.week, promo = promoOf(game), look = SLOT_LOOK[slot], day = slotDay(game, slot), started = !!promo && game.day >= promo.start, today = started && day === game.day, gone = started && day < game.day;
  const plan = promo?.agenda[slot] ?? "rest", show = isShow(slot) ? slot : null, closed = slot === "grand" && !grandOpen(game), locked = slotBlock(game, slot, "rest") !== null;
  const record = promo?.shows.find((x) => x.day === day), table = promo?.signings.find((x) => x.day === day), fixed = gone || !!record || !!table, happened: Plan = record || table ? "go" : fixed && plan === "go" ? "rest" : plan;
  const near = show ? nearPoints(game, show, []) : 0, rivals = show ? rivalsOf(game, show, day) : []; const name = show ? copy.shows[show].name : slot === "signing" && signingClosed(game) ? getMeetingCopy(locale).plan.title : c.slots[slot].name;
  const club = slot === "signing" && signingClosed(game) && !table, booked = club && (meetingOf(game)?.booked ?? false);
  const stamp = record ? c.done.show(record.place, record.score) : table ? c.done.signing(table.fans.toLocaleString(locale)) : c.done[happened === "practice" ? "practice" : "rest"];
  return (
    <m.li data-testid={`promo-slot-${slot}`} data-plan={plan} data-today={today || undefined} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.08 + n * 0.06 } }}
      className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl border-[3px] border-[#160c28] bg-white text-[#2a1636] shadow-[0_0.35rem_0.9rem_rgba(16,4,36,0.35)] ${today ? "outline-4 outline-offset-1 outline-[#ff2e88]" : ""}`}>
      <header className="flex items-center gap-2 border-b-[3px] border-[#160c28] px-2.5 py-1 text-white" style={{ background: `linear-gradient(100deg, ${look.a}, ${look.hot})` }}>
        <b className="min-w-0 flex-1 truncate text-sm font-extrabold lg:text-[0.95rem]">{c.slots[slot].day}<span className="font-semibold opacity-90"> · {shortDate(day, locale)}</span></b>
        {fixed ? null : <Battery n={energy} label={getPromoExtra(locale).energy(energy)} />}
      </header>
      <div className={`relative shrink-0 overflow-hidden border-b-[3px] border-[#160c28] [container-type:size] ${fixed ? "h-[6.4rem] lg:h-auto lg:flex-1" : "h-[9rem] lg:h-auto lg:min-h-[6rem] lg:flex-1"}`} style={{ background: look.a }}>
        <AnimatePresence initial={false}><m.span key={club ? "club" : happened} aria-hidden="true" className="absolute inset-0 block" initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1, transition: { duration: 0.35 } }} exit={{ opacity: 0, transition: { duration: 0.25 } }}>{club ? <ClubScene game={game} concept={concept} /> : <Scene slot={slot} plan={happened} game={game} concept={concept} n={n} />}</m.span></AnimatePresence>
        {club ? <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full border-2 border-[#160c28] bg-white px-2 py-0.5 text-xs font-extrabold text-[#a3125a] lg:text-[0.85rem]">{booked || gone ? <IconCheck size={14} strokeWidth={3.400} /> : <IconCalendar size={14} duo={false} />}{booked ? getMeetingCopy(locale).plan.booked : c.slots[slot].day}</span>
          : fixed ? <span className="absolute inset-0 flex items-center justify-center gap-2 bg-[#1a0a30]/55 px-2">{record ? <Medal place={record.place} className="h-14 w-14 shrink-0" /> : null}{stamp ? <b className="-rotate-3 rounded-lg border-[3px] border-white bg-[#1a0a30]/75 px-2.5 py-1 text-center text-sm font-extrabold leading-tight text-white lg:text-base">{stamp}</b> : null}</span>
          : <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full border-2 border-[#160c28] bg-white px-2 py-0.5 text-xs font-extrabold lg:text-[0.85rem]" style={{ color: look.hot }}><PlanIcon plan={plan} className="h-4 w-4" />{today ? `${c.today}: ` : ""}{c.plans[plan].name}</span>}
        {closed && !fixed ? <span className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-[#1a0a30]/85 px-2 py-1 text-xs font-bold leading-tight text-white lg:text-[0.84rem]"><IconLock size={15} className="shrink-0" />{c.invite(Math.max(1, GRAND_AFTER - stagesDone(game)))}</span> : null}
      </div>
      <div className="flex flex-col gap-1.5 px-2.5 pb-2.5 pt-1.5 lg:px-2 lg:pb-2">
        <div className="flex items-center gap-2">{club ? <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border-[2.5px] border-[#160c28] bg-[#ff5fa2] text-white lg:h-8 lg:w-8"><IconHeart size={20} duo={false} /></span> : <SlotIcon slot={slot} className="h-9 w-9 shrink-0 lg:h-8 lg:w-8" />}<span className="min-w-0"><b className={`block ${club ? "" : "truncate"} font-display text-xl font-normal leading-tight lg:text-[1.22rem]`}>{name}</b><span className="block text-xs font-bold leading-tight lg:text-[0.86rem]" style={{ color: look.hot }}>{show ? copy.shows[show].short : null}</span></span></div>
        {show && !fixed ? <Ranking near={near} rivals={rivals} locale={locale} color={look.hot} dim={plan !== "go"} /> : null}
        {fixed && record ? <span className="flex gap-1.5">{record.rivals.map((r) => <span key={r.act} className="flex min-w-0 items-center gap-1 text-xs font-bold tabular-nums"><ActEmblem act={r.act} className="h-7 w-7 !rounded-lg !border-2" />{r.points}</span>)}</span> : null}
        {club ? <p className="text-[0.82rem] font-semibold leading-snug lg:text-[0.92rem]">{c.block.meeting}</p> : !show && !fixed ? <Line game={game} text={c.slots[slot].hint} /> : null}
        {club && meetingOpen(game) ? <button type="button" data-testid="promo-club" onClick={onMeeting} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#160c28] bg-[#e01b74] px-2 text-[0.92rem] font-extrabold leading-tight text-white shadow-[inset_0_-0.2rem_0_rgba(0,0,0,0.25)] transition-transform hover:-translate-y-0.5 hover:bg-[#f0338a] lg:text-[1rem]"><IconHeart size={18} duo={false} />{getMeetingLines(locale).goal[booked ? "see" : "open"]}</button> : null}
        {locked || club ? null : (
          <div role="group" aria-label={`${c.slots[slot].day}: ${name}`} className="grid grid-cols-3 gap-1 lg:grid-cols-1">
            {PLANS.map((p) => { const on = plan === p, block = slotBlock(game, slot, p); return (
              <button key={p} type="button" data-testid={`promo-${slot}-${p}`} aria-pressed={on} disabled={block !== null} title={block ? c.block[block] : c.plans[p].hint} aria-label={`${c.plans[p].name}. ${block ? c.block[block] : c.plans[p].hint}`} onClick={() => onChoose(slot, p)}
                className={`flex min-h-12 min-w-0 flex-col items-center justify-center rounded-xl border-[2.5px] border-[#160c28] px-0.5 text-[0.78rem] font-extrabold leading-tight transition-transform lg:min-h-[2.35rem] lg:flex-row lg:gap-2 lg:px-2.5 lg:text-[0.95rem] ${on ? "text-white shadow-[inset_0_-0.2rem_0_rgba(0,0,0,0.25)]" : "bg-[#f3ebfb] text-[#3f2a55] enabled:hover:-translate-y-0.5 enabled:hover:bg-white"} disabled:border-[#9a86ad] disabled:text-[#756588]`} style={on ? { background: look.hot } : undefined}>
                {block ? <IconLock size={20} /> : <PlanIcon plan={p} className="h-5 w-5" />}<span className="max-w-full truncate lg:min-w-0 lg:flex-1 lg:text-left">{c.plans[p].name}</span><span aria-hidden="true" className="hidden items-center gap-0.5 text-[0.86rem] tabular-nums lg:flex"><IconEnergy size={14} duo={false} />{cost(slot, p) > 0 ? "+" : "−"}{Math.abs(cost(slot, p))}</span></button>
            ); })}
          </div>
        )}
      </div>
    </m.li>
  );
}

/** The three of the night in the order of the points: the bar of the seven is in the colour of the show. */
function Ranking({ near, rivals, locale, color, dim }: { near: number; rivals: { act: Parameters<typeof ActEmblem>[0]["act"]; points: number }[]; locale: Locale; color: string; dim: boolean }) {
  const copy = getPromoCopy(locale), rows = [...rivals.map((r) => ({ act: r.act as typeof r.act | null, points: r.points })), { act: null, points: near }].sort((a, b) => b.points - a.points || Number(b.act === null) - Number(a.act === null));
  return (
    <ul className={`space-y-1 ${dim ? "opacity-75" : ""}`}>
      {rows.map((r) => (
        <li key={r.act ?? "us"} className={`relative flex h-7 items-center gap-1.5 overflow-hidden rounded-lg border-2 border-[#160c28] text-xs font-extrabold lg:h-[1.75rem] lg:text-[0.84rem] ${r.act ? "bg-[#f1e9f9]" : "text-white"}`} style={r.act ? undefined : { background: "#2a1636" }}>
          <m.i aria-hidden="true" className="absolute inset-y-0 left-0 block w-full origin-left" initial={{ scaleX: 0 }} animate={{ scaleX: Math.max(0.1, (r.points - 20) / 80), transition: { duration: 0.6 } }} style={{ background: r.act ? "#d9c8ee" : color }} />
          {r.act ? <><ActEmblem act={r.act} className="h-full w-7 !rounded-none !border-0 !border-r-2" /><span className="relative min-w-0 flex-1 truncate">{copy.acts[r.act].name}</span><span className="relative shrink-0 pr-2 tabular-nums">{r.points}</span></>
            : <span className="relative min-w-0 flex-1 truncate px-2">{copy.week.near(near)}</span>}
        </li>
      ))}
    </ul>
  );
}
/** The people who are already waiting for the autographs. */
const Line = ({ text }: { game: GameState; text: string }) => (
  <div><p className="text-xs font-semibold leading-snug lg:text-[0.86rem]">{text}</p>
    <span aria-hidden="true" className="mt-1 flex h-14 items-end justify-center overflow-hidden rounded-lg border-2 border-[#160c28] bg-[linear-gradient(#ffe9c9,#ffc9a0)] lg:h-[3.1rem]">
      {/* eslint-disable-next-line @next/next/no-img-element -- small cutouts already in the cache of the browser */}
      {["office", "patches", "grandma", "beanie", "glasses"].map((id) => <img key={id} src={`/games/monster-stage/guests/fan-${id}.webp`} alt="" loading="lazy" draggable={false} className="-mx-1.5 h-[170%] w-auto translate-y-[38%] object-contain" />)}</span></div>
);

/** The Saturday of the fan club: the theatre with the hearts of paper, the seven and the seats full of light sticks. */
const ClubScene = ({ game, concept }: { game: GameState; concept: Concept }) => (<>
  <i className="absolute inset-0 bg-cover bg-[50%_12%]" style={{ backgroundImage: `url(${smallBg("meeting")})` }} />
  <CeilingBeams colors={["#ffe6c4", "#ffb7e0"]} n={3} />
  {theSeven(game).slice(0, 3).map((t, i) => <span key={t.id} className="absolute inset-0 block"><Person face={faceOf(t.look)} outfit={concept} expression={i === 1 ? "excited" : "happy"} x={[26, 74, 50][i]} y={[54, 54, 48][i]} half="min(19cqh, 13.5cqw)" move="ms-live-idle" /></span>)}
  <Fans step={4} tones={fanTones(game)} size="max(0.9rem, 13cqh)" dark="#1a0c30" calm className="!-bottom-1" />
</>);

/** Where the seven are that day. Three of them are enough: they change from one day to the next. */
export function Scene({ slot, plan, game, concept, n }: { slot: Slot; plan: Plan; game: GameState; concept: Concept; n: number }) {
  const seven = theSeven(game), who = [0, 1, 2].map((i) => seven[(n * 2 + i * 3) % 7]).filter(Boolean), look = SLOT_LOOK[slot], go = plan === "go";
  const src = !go ? `/games/monster-stage/rooms/${plan === "practice" ? "practice" : "rest-night"}.webp` : slot === "signing" ? smallBg("signing") : smallBg(`show-${slot}`);
  const spots = !go && plan === "rest" ? [[24, 52], [50, 58], [76, 50]] : go && slot === "signing" ? [[34, 50], [56, 46], [78, 50]] : [[26, 54], [74, 54], [50, 48]];
  return (<>
    <i className="absolute inset-0 bg-cover" style={{ backgroundImage: `url(${src})`, backgroundPosition: slot === "signing" && go ? "60% 60%" : "50% 40%" }} />
    {go && slot !== "signing" ? <CeilingBeams colors={[look.c, "#ffffff", look.b]} n={4} /> : null}
    {plan === "rest" ? <i className="absolute inset-0 bg-[linear-gradient(rgba(30,12,70,0.35),rgba(60,20,90,0.2))]" /> : null}
    {who.map((t, i) => <span key={t.id} className="absolute inset-0 block" style={{ filter: plan === "rest" ? "brightness(0.9)" : undefined }}><Person face={faceOf(t.look)} outfit={go ? concept : undefined} expression={go ? (i === 2 ? "excited" : "happy") : plan === "rest" ? (i === 1 ? "happy" : "normal") : "happy"} x={spots[i][0]} y={spots[i][1]} half="min(19cqh, 13.5cqw)" move={go ? "ms-live-idle" : "ms-breathe"} /></span>)}
    {go && slot !== "signing" ? <Fans step={3} tones={fanTones(game)} size="max(0.9rem, 13cqh)" dark="#1a0c30" calm className="!-bottom-1" /> : null}
    {plan === "rest" ? <svg viewBox="0 0 60 40" className="ms-float absolute right-[6%] top-[8%] w-[22%]"><path d="M26 6A16 16 0 1 0 40 28 14 14 0 0 1 26 6Z" fill="#ffe9a8" stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M42 6H52L42 18H52" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
  </>);
}

/** The shelf of the reception, seen from close: one place for the trophy of each show, and how many of them there are. */
function Shelf({ list, text }: { list: ShowRecord[]; text: string }) {
  return (
    <div className="relative rounded-2xl border-[3px] border-[#160c28] bg-[linear-gradient(#7a4fb0,#533089)] px-3 pb-2 pt-3 shadow-[0_0.5rem_1.2rem_rgba(16,4,36,0.45)] lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:justify-center">
      <span aria-hidden="true" className="grid grid-cols-4 gap-x-2 gap-y-2 lg:grid-cols-2 lg:gap-y-2.5">
        {SHOWS.map((show) => { const n = list.filter((x) => x.show === show).length; return (
          <span key={show} className="relative block"><span className="flex h-24 items-end justify-center lg:h-[min(6.4rem,14dvh)]">{n ? <><i className="ms-softlight absolute inset-x-[10%] bottom-2 top-0 rounded-full bg-[radial-gradient(closest-side,rgba(255,226,122,0.6),transparent)]" /><Trophy show={show} shine={list[0].show === show} className="relative h-full" /></> : <NoTrophy show={show} />}</span>
            <i className="-mt-0.5 block h-2.5 rounded border-[2.5px] border-[#160c28] bg-[linear-gradient(#d98a4c,#a65a2c)]" />{n > 1 ? <b className="absolute right-0 top-0 rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-1.5 text-xs font-extrabold text-[#3a2400] lg:text-sm">×{n}</b> : null}</span>
        ); })}
      </span>
      <p className="mt-1.5 text-center text-sm font-bold leading-tight text-white lg:text-[0.95rem]">{text}</p>
    </div>
  );
}
/** The place where a trophy could stand one day: only its shadow on the wall. */
const NoTrophy = ({ show }: { show: ShowRecord["show"] }) => <Trophy show={show} className="h-[88%] opacity-30 brightness-0" />;
const Door = ({ id, color, icon, onClick, children }: { id: string; color: string; icon: ReactNode; onClick: () => void; children: ReactNode }) => (
  <button type="button" data-testid={id} onClick={onClick} className="flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf0] px-1.5 py-1.5 text-center text-xs font-extrabold leading-tight text-[#2a1636] shadow-[0_0.2rem_0_#160c28] transition-transform hover:-translate-y-0.5 hover:bg-white lg:min-h-11 lg:flex-row lg:justify-start lg:gap-2.5 lg:px-2.5 lg:py-0.5 lg:text-left lg:text-[0.98rem]">
    <i className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#160c28] text-white" style={{ background: color }}>{icon}</i><span className="min-w-0">{children}</span>
  </button>
);

/** When the weeks are over the board keeps the pictures of every show. */
function Scrapbook({ game, locale }: { game: GameState; locale: Locale }) {
  const copy = getPromoCopy(locale), promo = promoOf(game), concept = debutWork(game).concept ?? "elegant";
  const list = [
    ...(promo?.shows ?? []).map((x) => ({ day: x.day, who: x.pose.who, pose: x.pose.expression, bg: `show-${x.show}`, name: copy.shows[x.show].name, text: copy.week.done.show(x.place, x.score), place: x.place, card: null })),
    ...(promo?.signings ?? []).map((x) => { const turn = x.turns.find((t) => t.fit) ?? x.turns[0]; return { day: x.day, who: turn?.who ?? "", pose: "heart" as const, bg: "signing", name: copy.week.slots.signing.name, text: copy.week.done.signing(x.fans.toLocaleString(locale)), place: 0, card: turn?.card ?? "first" }; }),
  ].sort((a, b) => a.day - b.day);
  return (
    <div className="h-full p-3 text-[#2a1636] lg:overflow-y-auto">
      <h3 className="font-display text-xl font-normal lg:text-2xl">{getPromoExtra(locale).scrap}</h3>
      <ul className={`mt-2 grid grid-cols-2 gap-3 lg:gap-4 ${list.length <= 3 ? "lg:grid-cols-3" : list.length <= 8 ? "lg:grid-cols-4" : "lg:grid-cols-5"}`}>
        {list.map((x, i) => { const her = theSeven(game).find((t) => t.id === x.who); return (
          <li key={x.day} className="border-[3px] border-[#160c28] bg-white p-1.5 shadow-[0_0.3rem_0.6rem_rgba(16,4,36,0.35)]" style={{ rotate: `${((i * 37) % 5) - 2}deg` }}>
            <span className="relative block aspect-[4/3] overflow-hidden border-2 border-[#160c28] bg-cover bg-center [container-type:size]" style={{ backgroundImage: `url(${smallBg(x.bg)})` }}>{her ? <PosePerson face={faceOf(her.look)} outfit={concept} pose={x.pose} hands={!x.card} y={42} half="22cqh" loose /> : null}{x.place ? <Medal place={x.place} className="absolute right-0.5 top-0.5 h-9 w-9" /> : null}{x.card ? <Thing card={x.card} className="absolute bottom-1 right-1 h-11 w-11 rotate-6" /> : null}</span>
            <b className="mt-1 block text-sm font-extrabold leading-tight">{x.name}</b><span className="block text-xs font-semibold leading-tight lg:text-[0.86rem]">{x.text}</span>
          </li>
        ); })}
      </ul>
    </div>
  );
}
