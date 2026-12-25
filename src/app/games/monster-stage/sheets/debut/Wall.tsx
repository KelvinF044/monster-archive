import * as m from "motion/react-m";
import { useMemo, type CSSProperties, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { getWallCopy } from "../../content/fan-wall";
import { debutBand, getLaunchCopy } from "../../content/launch-copy";
import { getMvCopy } from "../../content/mv-copy";
import { getPromoCopy } from "../../content/promo-copy";
import { debutWork, singleStep, theSeven } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { debutOf } from "../../final";
import { IconCheck, IconHeart } from "../../icons";
import { isDebuted, launchOf } from "../../launch";
import { SPRING } from "../../motion-tokens";
import { mvOf, mvStep } from "../../mv";
import { buildFilm } from "../../mv/film";
import Portrait from "../../portrait";
import { PlanIcon } from "../../screens/promo/promo-parts";
import ConceptArt, { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import { DebutCover } from "../../stage/SingleCover";
import { countdownOf, PLACES, placeOpen } from "../../teasers";
import Person from "../road/person";
import Said from "../road/Said";
import { coverFaces, dateText, groupOf, single as singleOf } from "./data";
import type { DebutPlace } from "./DebutRoom";
import { getDebutExtraCopy, getMvExtraCopy } from "./extra-copy";
import { range, SceneThumb } from "./mv-parts";
import MvThumb from "./MvThumb";
import { Place, ROWS, Seven, useWide } from "./place";
import { Arrow, Disc, PINK } from "./ui";

/** The wall: four pieces, one for each thing a debut needs. A piece gets its light when it is done, and the seven live in front of it. */
export default function Wall({ game, locale, onGo, onRoad, onFans, onWeek }: { /** The weeks of the promotion: the agenda of the group. */ onWeek?: () => void; game: GameState; locale: Locale; onGo: (p: DebutPlace) => void; onRoad: () => void; /** After the debut: the wall of the fans. */ onFans: () => void }) {
  const copy = getDebutCopy(locale), c = copy.room, x = getDebutExtraCopy(locale), wide = useWide();
  const step = singleStep(game), { concept, moved } = debutWork(game), debut = debutOf(game), made = singleOf(game, locale), days = Math.max(0, (debut?.date ?? game.day) - game.day);
  // After the first stage the last piece of the wall is the night itself.
  const night = isDebuted(game) ? launchOf(game) : null, l = getLaunchCopy(locale), grade = night?.grade ?? "D";
  const lines = night ? l.result.lines[debutBand(grade)] : c.mentor[step], left = made ? made.single.readyDay - game.day : 0;
  const film = mvStep(game), video = mvOf(game), mv = getMvCopy(locale), y = getMvExtraCopy(locale), { plan, posted } = countdownOf(game), marks = PLACES.map((_, i) => (posted.some((p) => p.place === i) ? "out" : plan[i] && placeOpen(game, i) ? "set" : "free") as Mark), placed = marks.filter((k) => k !== "free").length;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the film only depends on what was filmed
  const tape = useMemo(() => (film === "ready" ? buildFilm(game, locale) : null), [film, video?.startDay, video?.score, locale]);
  const next = step === "concept" ? { go: "concept" as const, text: c.pieces.concept } : step === "free" ? { go: "single" as const, text: c.pieces.single } : step === "ready" ? { go: "rehearsal" as const, text: copy.rehearsal.title } : film === "free" ? { go: "video" as const, text: mv.wall.free } : null;
  const said = moved && step !== "ready" ? [c.moved, ...lines] : lines;
  return (
    <>
      <Place concept={concept} decor="edges" red={step === "recording"} dim="bg-[linear-gradient(rgba(20,8,48,0.62),transparent_22%,transparent_62%,rgba(20,8,48,0.35))]">
        {wide ? <span className="absolute bottom-0 left-0 h-[52%] w-[17%] [container-type:size]"><Mentor /></span> : null}
      </Place>
      <div className="absolute inset-x-[4%] top-[12.500%] grid h-[37%] [@media(max-height:700px)]:max-lg:top-[10.500%] [@media(max-height:700px)]:max-lg:h-[40%] grid-cols-2 grid-rows-2 gap-x-3 gap-y-4 lg:inset-x-[20.500%] lg:top-[22.500%] lg:h-[38%] lg:grid-cols-[1.2fr_1.15fr_1fr_0.8fr] lg:grid-rows-1 lg:gap-[1.6vw]">
        <Piece n={0} id="concept" turn={-2.2} title={c.pieces.concept} text={concept ? copy.concept.list[concept].name : c.empty.concept} cta={step === "concept" ? c.go : step === "free" ? c.change : c.go} lit={Boolean(concept)} next={step === "concept"} glow={concept ? CONCEPT_LOOK[concept].lamp : "#ffe9a8"} onClick={() => onGo("concept")}
          art={concept ? <MoodBoard game={game} concept={concept} /> : <Sketch />} />
        <Piece n={1} id="single" turn={1.6} title={c.pieces.single} text={step === "recording" ? c.recording(left) : step === "ready" ? c.ready : c.empty.single} cta={c.go} lit={step === "ready"} next={step === "free"} locked={step === "concept"} glow="#ffd1e6" onClick={step === "concept" ? undefined : () => onGo("single")}
          art={made ? (
            <span className="absolute inset-0 grid place-items-center bg-[linear-gradient(#2b1a4c,#4a2a7c)] [container-type:size]"><span className="relative block h-[92cqmin] w-[92cqmin] -translate-x-[8cqmin]"><Disc color={CONCEPT_LOOK[made.concept].hot} className="inset-y-[5%] -right-[20%] h-[90%]" />
              <DebutCover concept={made.concept} title={made.sheet.title} group={groupOf(game)} faces={coverFaces(game)} className={`h-full rounded-sm shadow-[0_0.4rem_1rem_rgba(0,0,0,0.5)] ${step === "recording" ? "brightness-[0.55] saturate-[0.7]" : ""}`} />{step === "recording" ? <Rec /> : null}</span></span>
          ) : <BlankSleeve open={step === "free"} />} />
        <Piece n={2} id="video" turn={-1.2} title={c.pieces.video} text={film === "editing" ? mv.studio.editing(Math.max(0, (video?.readyDay ?? game.day) - game.day)) : film === "single" ? mv.wall.locked : film === "ready" ? mv.wall.ready : `${mv.wall.free}. ${c.empty.video}`} cta={film === "ready" && !video?.watched ? mv.premiere.play : c.go} lit={film === "ready"} busy={film === "editing"} next={film === "free" || (film === "ready" && !video?.watched)} locked={film === "single"} glow={concept ? CONCEPT_LOOK[concept].lamp : "#ffe9a8"} onClick={film === "single" ? undefined : () => onGo(film === "ready" ? "premiere" : "video")}
          art={concept && video ? <span className="absolute inset-0 block bg-[#160c28]"><SceneThumb game={game} scene={video.scenes[film === "editing" ? game.day % 4 : 1]} concept={concept} live={film === "editing"} face={video.scenes[1].take.expression} className={film === "editing" ? "saturate-[0.55] brightness-[0.75]" : ""} />{tape ? <MvThumb film={tape} /> : null}{film === "editing" ? <Cutting done={1 - Math.max(0, video.readyDay - game.day) / Math.max(1, video.readyDay - video.startDay)} /> : <FilmEdge />}</span> : <Clapper on={film === "free"} />} />
        <Piece n={3} id="date" mini={Boolean(night)} turn={2} title={night ? l.result.title : c.pieces.date} text={night ? `${dateText(night.day, locale)}. ${l.result.total}: ${grade}` : debut ? `${dateText(debut.date, locale)}. ${posted.length ? y.postedCount(posted.length, PLACES.length) : y.plannedCount(placed, PLACES.length)}` : ""} cta={c.go} lit glow="#ffe9a8" onClick={night ? onFans : debut ? () => onGo("countdown") : undefined} art={night ? <NightDone grade={grade} score={night.score ?? 0} chart={l.out.chart(night.release.chart)} /> : <Calendar days={days} text={c.debutIn(days)} marks={marks} />} />
      </div>
      <Seven game={game} concept={concept ?? null} expression={night ? "excited" : undefined} rows={wide ? ROWS.wide : ROWS.phone} half={wide ? "min(15cqh, 5.4cqw)" : "min(12.500cqh, 9.6cqw)"} className="inset-x-0 top-[50%] h-[37%] lg:bottom-0 lg:left-[17%] lg:right-[17%] lg:top-auto lg:h-[43%]" />
      <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgba(26,12,56,0.94)_26%)] px-3 pb-[max(0.8rem,env(safe-area-inset-bottom))] pt-12 lg:inset-x-auto lg:right-[1.8%] lg:w-[19%] lg:bg-none lg:p-0 lg:pb-[2.4%]">
        {wide ? null : <div className={`flex items-end gap-2 ${night && onWeek ? "[@media(max-height:700px)]:hidden" : ""}`}><Portrait look="mentor" className="h-12 w-12 shrink-0 rounded-full border-2 border-white/80 bg-violet-300" title="Han Seol" /><Said key={step} testId="debut-said" lines={said.map((l) => ["Han Seol", l] as const)} start={game.day} className="flex min-h-[4rem] min-w-0 flex-1 items-end" /></div>}
        <div className="mt-2.5 flex flex-wrap gap-2 lg:mt-0 lg:flex-col lg:flex-nowrap lg:gap-2.5">
          {next ? <button type="button" data-testid={next.go === "rehearsal" ? "debut-rehearse" : "debut-go"} onClick={() => onGo(next.go)} className={night ? "hidden min-h-12 items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#8f5bff] px-3 text-white hover:bg-[#a678ff] lg:order-2 lg:flex" : `${PINK} min-w-0 flex-1 lg:order-1 lg:flex-none lg:!px-4`}><span className={`min-w-0 text-balance text-center leading-tight ${night ? "text-base font-extrabold" : "text-base lg:text-xl"}`}>{next.text}</span><Arrow /></button> : null}
          {night && onWeek ? <button type="button" data-testid="debut-week" onClick={onWeek} className="order-first flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#8b5bff] px-4 text-base font-extrabold leading-tight text-white shadow-[0_0.25rem_0_#160c28] hover:bg-[#9d73ff] lg:order-none"><PlanIcon plan="go" className="h-6 w-6 shrink-0" />{getPromoCopy(locale).week.kicker}</button> : null}
          {night ? <button type="button" data-testid="debut-fans" onClick={onFans} className={`${PINK} min-w-0 flex-1 text-base leading-tight lg:order-1 lg:flex-none lg:!px-4 lg:text-xl`}><IconHeart size={22} duo={false} className="shrink-0" /><span className="min-w-0">{getWallCopy(locale).title}</span></button> : null}
          <button type="button" data-testid="debut-road" onClick={onRoad} className={`flex min-h-14 items-center justify-center gap-2 rounded-full border-[3px] border-[#160c28] bg-[#ffe27a] px-4 text-sm font-extrabold leading-tight text-[#3a2400] hover:bg-[#fff0b0] lg:min-h-12 lg:text-base ${next || night ? "max-w-[44%] lg:max-w-none" : "flex-1"}`}><svg viewBox="0 0 32 32" aria-hidden="true" className="h-6 w-6 shrink-0" strokeLinejoin="round"><path d="M5 5h17l6 6-6 6H5Z" fill="#fff" stroke="#160c28" strokeWidth="3.500" /><path d="M14 17v13" stroke="#160c28" strokeWidth="4" strokeLinecap="round" /></svg><span className="min-w-0">{x.road}</span></button>
        </div>
      </div>
      {wide ? <Said key={step} testId="debut-said" lines={said.map((l) => ["Han Seol", l] as const)} start={game.day} className="absolute bottom-[45%] left-[1.4%] z-10 flex w-[17.500%] items-end" /> : null}
      <span className="sr-only">{x.seven}: {theSeven(game).map((t) => t.name).join(", ")}</span>
    </>
  );
}

const Mentor = () => <Portrait look="mentor" cutout crop="full" className="ms-breathe absolute bottom-0 left-[4%] h-full w-[92%] !object-contain !object-bottom drop-shadow-[0_0_1.2rem_rgba(20,8,48,0.6)]" />;

/** One piece on the wall: pinned, crooked, and with its own bulb. Dark until it is done. */
function Piece({ n, id, turn, title, text, cta, soon, busy = false, lit = false, next = false, locked = false, mini = false, glow = "#ffe9a8", art, onClick }: { /** The button of the card is only the arrow: the title needs the room. */ mini?: boolean; n: number; id: string; turn: number; title: string; text: string; cta?: string; soon?: string; /** Somebody is working on it: it is not dark. */ busy?: boolean; lit?: boolean; next?: boolean; locked?: boolean; glow?: string; art: ReactNode; onClick?: () => void }) {
  const inside = (
    <>
      <span aria-hidden="true" className={`absolute -inset-[9%] block rounded-[2rem] transition-opacity duration-700 ${lit || next ? "ms-softlight opacity-100" : "opacity-0"}`} style={{ background: `radial-gradient(closest-side, ${glow}b8, transparent)` }} />
      <span className={`relative flex h-full w-full flex-col overflow-hidden rounded-md border-[3px] border-[#160c28] bg-[#fffaf0] text-left shadow-[0_0.7rem_1.4rem_rgba(20,6,40,0.55)] ${lit || next || busy ? "" : "brightness-[0.72] saturate-[0.75]"}`}>
        <span aria-hidden="true" className="relative block min-h-0 flex-1 overflow-hidden border-b-[3px] border-[#160c28]"><span className="absolute inset-0 block transition-transform duration-500 group-hover:scale-105">{art}</span></span>
        <span className="relative block shrink-0 px-2 py-1 text-[#2a1636] lg:px-3 lg:py-1.5">{onClick && cta ? <span className={`absolute -top-4 right-1 inline-flex min-h-7 items-center gap-1 rounded-full border-[3px] border-[#160c28] px-2.5 text-xs font-extrabold lg:-top-5 lg:right-2 lg:min-h-9 lg:px-3.5 lg:text-base ${next ? "ms-badge bg-[#e01b74] text-white" : "bg-white text-[#3a1450]"}`}><span className={mini ? "sr-only" : "[@media(max-width:350px)]:hidden"}>{cta}</span><Arrow className="h-3.5 w-3.5" /></span> : null}<b className="block font-display text-base font-normal leading-tight lg:text-xl">{title}</b><span className="line-clamp-2 block text-xs font-semibold leading-tight text-[#6a3f66] lg:text-sm">{text}</span></span>
      </span>
      {/* The pin and its light. */}
      <svg viewBox="0 0 30 30" aria-hidden="true" className="absolute -top-2.5 left-1/2 w-6 -translate-x-1/2 lg:-top-3.5 lg:w-8"><circle cx="15" cy="15" r="11" fill={lit ? "#ffe27a" : next ? "#ff5fa2" : "#8a7fa3"} stroke="#160c28" strokeWidth="4" /><circle cx="11.500" cy="11.500" r="3.200" fill="#fff" /></svg>
      {soon ? <span className="absolute -right-1 top-2 rotate-6 rounded-full border-[3px] border-[#160c28] bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#3a1450] lg:text-sm">{soon}</span> : null}
      {lit && onClick ? <span aria-hidden="true" className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full border-[3px] border-[#160c28] bg-emerald-600 text-white lg:h-9 lg:w-9"><IconCheck size={17} strokeWidth={3.400} /></span> : null}
    </>
  );
  // The drawing sways from its pin; what is pressed stays still over it.
  return (
    <m.div initial={{ opacity: 0, y: -26 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.08 + n * 0.08 } }} className="group relative min-h-0 min-w-0">
      <span className={`block h-full ${lit || next ? "ms-pinned" : ""}`} style={{ "--turn": `${turn}deg`, rotate: `${turn}deg`, animationDelay: `${-n * 1.4}s` } as CSSProperties}>
        <span className={`relative block h-full w-full ${onClick ? "transition-transform group-hover:-translate-y-1" : ""}`}>{inside}</span>
      </span>
      {onClick ? <button type="button" data-testid={`debut-piece-${id}`} data-lit={lit} aria-label={`${title}. ${text}`} onClick={onClick} className="absolute inset-0 rounded-md" /> : <span data-testid={`debut-piece-${id}`} data-lit={lit} data-locked={locked || undefined} className="pointer-events-none absolute inset-0" />}
    </m.div>
  );
}

/** The concept, cut and glued: the scene, one of the seven in the clothes, colours and a ribbon of tape. */
function MoodBoard({ game, concept }: { game: GameState; concept: NonNullable<ReturnType<typeof debutWork>["concept"]> }) {
  const p = CONCEPT_LOOK[concept], seven = theSeven(game), faces = [seven[5], seven[4], seven[0]].flatMap((t) => (t ? [faceOf(t.look)] : []));
  return (
    <span className="absolute inset-0 block bg-[#e8d9f2] [container-type:size]">
      <span className="absolute inset-[4%] block overflow-hidden border-2 border-[#160c28]"><ConceptArt concept={concept} /></span>
      {faces.map((face, i) => <span key={face} className="absolute block h-[62%] w-[30%] overflow-hidden border-[3px] border-white shadow-[0_0.3rem_0.6rem_rgba(0,0,0,0.45)] [container-type:size]" style={{ left: `${[35, 5, 65][i]}%`, top: `${[22, 30, 27][i]}%`, rotate: `${[-1, -5, 5][i]}deg`, background: [p.hot, p.c, p.b][i], zIndex: i ? 0 : 1 }}><Person face={face} outfit={concept} expression={i ? "happy" : "excited"} y={46} half="24cqh" /></span>)}
      <span className="absolute bottom-[5%] left-[6%] z-[2] flex gap-[1.5cqw]">{[p.a, p.b, p.c, p.hot].map((c) => <i key={c} className="block h-[13cqh] w-[13cqh] rounded-full border-2 border-[#160c28]" style={{ background: c }} />)}</span>
      <i className="absolute left-[38%] top-[-3%] z-[2] block h-[12%] w-[24%] -rotate-3 bg-[#fff3c9]/80" />
    </span>
  );
}

/** Before the concept: pencil lines of seven people nobody dressed yet. */
const Sketch = () => (
  <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none" stroke="#7a5a9c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M0 0H240V150H0Z" fill="#f6ecff" stroke="none" /><path d="M0 30H240M0 60H240M0 90H240M0 120H240" stroke="#dccaf0" strokeWidth="1.500" />
    {[[34, 70, 0.8], [78, 62, 0.8], [162, 62, 0.8], [206, 70, 0.8], [56, 90, 1], [184, 90, 1], [120, 82, 1.150]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-16 6C-20 -22 20 -22 16 6 14 22 -14 22 -16 6ZM-30 66C-30 36 -16 28 0 28S30 36 30 66" fill="#fffaf5" strokeDasharray="6 5" /><path d="M-15 -2C-6 -8 8 -8 15 -4" /></g>)}
    <path d="M100 26C100 12 122 10 122 24 122 34 111 34 111 44M111 54v1" stroke="#d3125f" strokeWidth="6" />
  </svg>
);
const BlankSleeve = ({ open }: { open: boolean }) => (
  <span className="absolute inset-0 grid place-items-center bg-[linear-gradient(#5b3f8c,#3a2466)] [container-type:size]"><span className="relative block h-[84cqmin] w-[84cqmin] -translate-x-[10cqmin]"><Disc color="#ff5fa2" on={open} className="inset-y-[5%] -right-[26%] h-[90%]" />
    <span className="relative grid h-full place-items-center rounded-sm border-[3px] border-dashed border-[#160c28] bg-[#f6ecff] text-[#d3125f]"><svg viewBox="0 0 80 80" className="w-[56%]" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"><path d="M28 60V20l32-8v40" /><ellipse cx="20" cy="60" rx="9" ry="7" fill="currentColor" /><ellipse cx="52" cy="52" rx="9" ry="7" fill="currentColor" /></svg></span></span></span>
);
const Rec = () => <span className="absolute inset-0 grid place-items-center"><i className="ms-reclight block h-[22%] w-[22%] rounded-full border-4 border-white bg-[#ff2638] shadow-[0_0_1.6rem_#ff2638]" /></span>;
const EDGE = "absolute inset-x-0 block h-[9%] bg-[repeating-linear-gradient(90deg,#fff3e0_0_0.5rem,#160c28_0.5rem_1.1rem)] bg-[length:1.1rem_52%] bg-center bg-repeat-x border-[#160c28] bg-[#160c28]";
const FilmEdge = () => <><i className={`${EDGE} top-0`} /><i className={`${EDGE} bottom-0`} /></>;
/** The film on the cutting table: how much is ready, and the scissors going over it. */
const Cutting = ({ done }: { done: number }) => <><FilmEdge /><i className="ms-tv absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(190,150,255,0.55)_50%,transparent_70%)]" /><svg viewBox="0 0 60 60" className="ms-lampswing absolute inset-0 m-auto h-[46%]" strokeLinejoin="round" strokeLinecap="round" stroke="#160c28" strokeWidth="5"><path d="M18 40L46 8l4 8L24 44ZM42 40L14 8l-4 8L36 44Z" fill="#fff" /><circle cx="16" cy="48" r="8" fill="#ff5f7a" /><circle cx="44" cy="48" r="8" fill="#ff5f7a" /></svg><i className="absolute inset-x-[8%] bottom-[13%] block h-[7%] overflow-hidden rounded-full border-2 border-[#160c28] bg-[#160c28]"><i className="block h-full origin-left bg-[#5dffb0]" style={{ transform: `scaleX(${Math.max(0.05, done)})` }} /></i></>;
const Clapper = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 220 150" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" strokeLinejoin="round"><path d="M0 0H220V150H0Z" fill="#7a5fb0" /><path d="M150 0L220 40V0ZM0 60L90 0H40L0 26Z" fill="#fff" opacity="0.14" />{on ? <path className="ms-softlight" d="M190 -10L30 150H230Z" fill="#fff3c4" opacity="0.4" /> : null}
    <path d="M44 62H182V136H44Z" fill="#241345" stroke="#160c28" strokeWidth="6" /><path d="M44 84H182M92 84V136M136 84V136M56 73H100" stroke="#8a7fc0" strokeWidth="3" /><g className={on ? "ms-lampswing" : ""} style={{ transformBox: "fill-box", transformOrigin: "4% 90%" }}><path d="M42 58L176 26 181 44 47 76Z" fill="#fff" stroke="#160c28" strokeWidth="6" /><path d="M66 53l12 14 20-5-12-14ZM106 43l12 14 20-5-12-14ZM146 33l12 14 20-5-12-14Z" fill="#160c28" /></g><circle cx="62" cy="110" r="10" fill="#ff5fa2" stroke="#160c28" strokeWidth="4" /></svg>
);
/** The night, pinned on the wall like a ticket: the grade as a stamp, the place in the chart, over the lights of the seats. */
const NightDone = ({ grade, score, chart }: { grade: string; score: number; chart: string }) => (
  <span data-testid="debut-night-done" data-grade={grade} className="absolute inset-0 block overflow-hidden bg-[#2a0a4a] [container-type:size]">
    <i className="absolute inset-0 bg-[url(/games/monster-stage/bg/backstage-tall.webp)] bg-cover bg-[50%_62%]" /><i className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_40%,rgba(255,226,170,0.4),transparent),linear-gradient(transparent_45%,rgba(22,6,50,0.94)_74%)]" />
    {range(12).map((i) => <i key={i} className="absolute block h-[3cqh] w-[2.4cqw] rounded-[1px]" style={{ left: `${(i * 61.8 + 5) % 94}%`, top: `${(i * 23 + 4) % 52}%`, rotate: `${i * 47}deg`, background: ["#ffe27a", "#ff8fc6", "#8fd3ff", "#fff"][i % 4] }} />)}
    <span className="absolute left-1/2 top-[8%] grid aspect-square h-[min(56cqh,62cqw)] -translate-x-1/2 -rotate-6 content-center justify-items-center rounded-full border-[3px] border-[#160c28] bg-[#e01b74] shadow-[inset_0_0_0_2px_#ffd3e6]"><b className="font-display font-normal leading-[0.95] text-[#ffe27a] [-webkit-text-stroke:0.25rem_#160c28] [paint-order:stroke_fill]" style={{ fontSize: "min(28cqh, 34cqw)" }}>{grade}</b><b className="text-xs font-extrabold leading-none tabular-nums text-white lg:text-sm">{score}</b></span>
    <span className="absolute inset-x-[4%] bottom-[14%] block text-center text-xs font-extrabold leading-tight text-white max-lg:hidden lg:text-sm">{chart}</span>
  </span>
);
type Mark = "out" | "set" | "free";
/** The days that are left, and the seven places of the countdown: out, on the calendar, or free. */
const Calendar = ({ days, text, marks }: { days: number; text: string; marks: Mark[] }) => (
  <span className="absolute inset-0 flex flex-col bg-white [container-type:size]"><span className="flex h-[22%] shrink-0 items-center justify-evenly border-b-[3px] border-[#160c28] bg-[#d3125f]">{[0, 1, 2].map((i) => <i key={i} className="block h-[60%] w-[7%] rounded-full border-2 border-[#160c28] bg-[#e8d9f2]" />)}</span>
    <span className="block pt-[4%] text-center text-xs font-extrabold leading-tight text-[#2a1636] lg:text-base">{text}</span><span className="hidden justify-center gap-[2%] pt-[4%] lg:flex">{range(7).map((i) => <i key={i} className={`block aspect-square w-[7.5%] max-w-4 rounded-full border-[1.5px] border-[#160c28] ${marks[i] === "out" ? "bg-emerald-500" : marks[i] === "set" ? "ms-twinkle bg-[#ffc83d]" : "bg-[#e8d9f2]"}`} style={{ animationDelay: `${-i * 0.5}s` }} />)}</span>
    <b className="flex flex-1 items-center pl-[18%] font-display lg:justify-center lg:pl-0 font-normal leading-none tabular-nums text-[#d3125f]" style={{ fontSize: "min(44cqh, 46cqw)" }}>{days}</b><i className="absolute bottom-0 right-0 block border-[0.7rem] border-[#d9c6ea] border-l-transparent border-t-transparent" /></span>
);
