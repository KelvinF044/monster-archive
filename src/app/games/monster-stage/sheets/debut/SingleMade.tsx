import * as m from "motion/react-m";
import { useRef } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { songSheet } from "../../content/road-copy";
import { EXTRAS, PART, PARTS, singleStep, type Part } from "../../debut";
import type { GameState, Trainee } from "../../engine";
import { faceOf } from "../../face";
import Confetti from "../../fx/Confetti";
import { IconCheck } from "../../icons";
import { SPRING } from "../../motion-tokens";
import { shortName } from "../../phone";
import { roadOf } from "../../road";
import { CONCEPT_LOOK } from "../../stage/scene/concept-art";
import { DebutCover } from "../../stage/SingleCover";
import { coveredVoices } from "../../stage/seven";
import Person from "../road/person";
import Said from "../road/Said";
import { SheetHead } from "../SheetFrame";
import { BackChip } from "./ConceptChooser";
import { coverFaces, groupOf, single as singleOf } from "./data";
import type { DebutPlace } from "./DebutRoom";
import { getDebutExtraCopy } from "./extra-copy";
import { PART_TONE } from "./parts";
import { Place, useWide } from "./place";
import { Arrow, Disc, GHOST, PINK, PlayIcon } from "./ui";
import { useSong } from "./useSong";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
type Props = { game: GameState; locale: Locale; onGo: (p: DebutPlace) => void; onClose: () => void };

/** The single after the button: the red light while it is recorded, and the record when it is ready. */
export default function SingleMade(props: Props) {
  return singleStep(props.game) === "recording" ? <Recording {...props} /> : <Ready {...props} />;
}

/** Behind the glass: whoever is recording her part now is at the microphone, with the last one and the next one beside. */
function Recording({ game, locale, onGo, onClose }: Props) {
  const copy = getDebutCopy(locale), c = copy.single, x = getDebutExtraCopy(locale), wide = useWide(), made = singleOf(game, locale)!, { single, concept, sheet } = made, look = CONCEPT_LOOK[concept];
  const left = Math.max(0, single.readyDay - game.day), done = 1 - left / Math.max(1, single.readyDay - single.startDay), now = Math.min(PARTS.length - 1, Math.floor(done * PARTS.length)), part = PARTS[now];
  const { parts } = coveredVoices(game, single.voices), who = (p: Part) => game.trainees.find((t) => t.id === parts[p])!, trio = [who(PARTS[(now + 6) % 7]), who(PARTS[(now + 1) % 7])];
  return (
    <>
      <Place concept={concept} decor="edges" red dim="bg-[linear-gradient(rgba(10,4,28,0.6),rgba(10,4,28,0.3)_40%,rgba(10,4,28,0.9))]" />
      <SheetHead title={c.title} hint={`“${sheet.title}”`} onClose={onClose}><span className="flex h-11 shrink-0 items-center gap-2 rounded-xl border-2 border-[#ff8a94] bg-[#b3122a] px-3 text-sm font-extrabold text-white shadow-[0_0_1.6rem_rgba(255,59,78,0.7)] lg:h-12 lg:px-5 lg:text-lg"><i aria-hidden="true" className="ms-reclight h-3 w-3 rounded-full bg-white" />{x.tapes}</span><span className="hidden lg:block"><BackChip onBack={() => onGo("wall")} label={copy.room.title} /></span></SheetHead>
      <div data-testid="debut-recording" className="relative z-10 flex min-h-0 flex-1 flex-col">
        <div className="relative min-h-0 flex-1">
          <div className="absolute inset-x-3 bottom-0 top-3 overflow-hidden rounded-t-[1.4rem] border-[5px] border-b-0 border-[#1d1631] shadow-[inset_0_0_3rem_rgba(0,0,0,0.6)] [container-type:size] lg:inset-x-[14%] lg:border-[8px] lg:border-b-0">
            <i aria-hidden="true" className="absolute inset-0" style={{ background: `radial-gradient(60% 80% at 50% 18%, ${look.c}, ${look.b} 52%, ${look.a})` }} />
            <i aria-hidden="true" className="absolute inset-0 bg-[repeating-conic-gradient(rgba(255,255,255,0.12)_0_25%,rgba(0,0,0,0.12)_0_50%)] bg-[length:3.6rem_3.6rem] lg:bg-[length:5rem_5rem]" />
            {trio.map((t, i) => <Person key={t.id} face={faceOf(t.look)} outfit={concept} expression="happy" x={wide ? (i ? 80 : 20) : i ? 82 : 18} y={wide ? 33 : 19} half="min(15cqh, 16cqw)" move="ms-breathe" name={shortName(t.name)} />)}
            <i aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[30%] border-t-[6px] border-[#1d1631] bg-[repeating-linear-gradient(90deg,#6b4a3a_0_2.2rem,#5a3c30_2.2rem_4.4rem)] shadow-[0_-0.6rem_1.4rem_rgba(0,0,0,0.4)]" />
            <i aria-hidden="true" className="ms-softlight absolute left-1/2 top-0 h-full w-[70%] -translate-x-1/2 bg-[radial-gradient(60%_70%_at_50%_30%,rgba(255,240,190,0.55),transparent)]" />
            <Person face={faceOf(who(part).look)} outfit={concept} expression="excited" y={wide ? 52 : 55} half="min(18cqh, 18cqw)" move="ms-live-sing" name={shortName(who(part).name)} />
            <svg viewBox="0 0 120 300" aria-hidden="true" className="absolute bottom-0 left-1/2 h-[34%] -translate-x-1/2" strokeLinejoin="round"><path d="M60 60V300" stroke="#0c0618" strokeWidth="16" /><path d="M60 60V300" stroke="#a79cc4" strokeWidth="7" /><circle cx="60" cy="52" r="46" fill="#ffffff22" stroke="#0c0618" strokeWidth="10" /><circle cx="60" cy="52" r="46" fill="none" stroke="#e4dcf6" strokeWidth="4" /><rect x="38" y="12" width="44" height="78" rx="20" fill={PART_TONE[part]} stroke="#0c0618" strokeWidth="7" /><path d="M42 36h36M42 52h36M42 68h36" stroke="#0c0618" strokeWidth="4" /></svg>
            {range(6).map((i) => <svg key={i} viewBox="0 0 24 30" aria-hidden="true" className="ms-floatup absolute w-6 lg:w-10" style={{ left: `${8 + i * 16}%`, bottom: `${30 + (i % 3) * 12}%`, animationDelay: `${-i * 0.55}s` }}><path d="M8 24V5l12-3v18" fill="none" stroke="#fff" strokeWidth="3" /><circle cx="5" cy="24" r="4" fill={look.hot} stroke="#fff" strokeWidth="1.500" /><circle cx="17" cy="20" r="4" fill={look.hot} stroke="#fff" strokeWidth="1.500" /></svg>)}
            <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.2)_36%,transparent_43%,transparent_60%,rgba(255,255,255,0.1)_64%,transparent_70%)]" />
            <Said testId="debut-recording-said" lines={copy.room.mentor.recording.map((l) => ["Han Seol", l] as const)} start={game.day} className="absolute inset-x-2 bottom-2 z-[2] flex justify-center lg:inset-x-auto lg:bottom-4 lg:right-4 lg:w-[33%] lg:justify-end" />
            <span className="absolute left-3 top-3 z-[2] rounded-full border-[3px] border-[#160c28] px-3 py-0.5 text-sm font-extrabold text-[#160c28] lg:bottom-5 lg:left-5 lg:top-auto lg:px-5 lg:text-xl" style={{ background: PART_TONE[part] }}>{c.parts[part].name} · {shortName(who(part).name)}</span>
          </div>
        </div>
        <div className="relative z-10 flex shrink-0 flex-col gap-3 border-t-4 border-[#0c0618] bg-[linear-gradient(#4a3f63,#2c2342_18%,#1d1631)] px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:flex-row lg:items-center lg:gap-8 lg:px-[9%] lg:pb-6 lg:pt-5">
          <div className="flex items-center gap-3.5 lg:w-[34%] lg:shrink-0 lg:gap-5"><span className="block w-20 shrink-0 -rotate-3 lg:w-32"><DebutCover concept={concept} title={sheet.title} group={groupOf(game)} faces={coverFaces(game)} className="rounded shadow-[0_0.6rem_1.4rem_rgba(0,0,0,0.6)]" /></span>
            <b data-testid="debut-days" className="min-w-0 font-display text-2xl font-normal leading-tight text-white lg:text-4xl">{copy.room.recording(left)}</b></div>
          <div className="min-w-0 lg:flex-1"><Tape who={who} names={c.parts} done={done * PARTS.length} concept={concept} /></div>
        </div>
      </div>
    </>
  );
}

/** The seven pieces of the song. `done`: how many are on the tape. `now`: the piece that is sounding. */
function Tape({ who, names, done = 7, now = null, concept, needle }: { who: (p: Part) => Trainee; names: Record<Part, { name: string }>; done?: number; now?: Part | null; concept: Parameters<typeof Person>[0]["outfit"]; needle?: (p: Part, el: HTMLElement | null) => void }) {
  return (
    <ol className="grid w-full min-w-0 grid-cols-7 gap-1 lg:flex">
      {PARTS.map((p, i) => {
        const on = done >= i + 1, half = !on && done > i, live = now === p, t = who(p);
        return (
          <li key={p} className={`relative h-20 min-w-0 overflow-hidden rounded-lg border-[3px] transition-[border-color] lg:h-24 lg:rounded-xl ${live ? "border-white shadow-[0_0_1.4rem_rgba(255,240,150,0.9)]" : "border-[#0c0618]"}`} style={{ flexGrow: PART[p].seconds, flexBasis: 0, background: on || half ? `linear-gradient(${PART_TONE[p]}, color-mix(in srgb, ${PART_TONE[p]} 45%, #160c28))` : "#2a1f45" }}>
            <span aria-hidden="true" className={`absolute inset-0 block [container-type:size] ${on || half ? "" : "opacity-45 grayscale"}`}><Person face={faceOf(t.look)} outfit={concept} expression={live ? "excited" : "normal"} y={42} half="min(25cqh, 36cqw)" move={live || half ? "ms-live-sing" : ""} /></span>
            <span className="absolute inset-x-0 bottom-0 block bg-[#160c28]/88 px-0.5 pb-0.5 text-center"><span className="sr-only lg:not-sr-only lg:block lg:truncate lg:text-sm lg:font-extrabold lg:leading-tight" style={{ color: PART_TONE[p] }}>{names[p].name}</span><b className="block truncate text-xs font-bold leading-tight tracking-tight text-white lg:text-sm">{shortName(t.name)}</b></span>
            {half ? <i aria-hidden="true" className="ms-reclight absolute right-1 top-1 h-3 w-3 rounded-full border-2 border-white bg-[#ff3b4e]" /> : on && done < 7 ? <IconCheck size={14} strokeWidth={4} className="absolute right-1 top-1 rounded-full bg-emerald-700 text-white" /> : null}
            {needle ? <i aria-hidden="true" ref={(el) => needle(p, el)} className="absolute inset-x-0 top-0 block h-1.5 origin-left bg-white" style={{ transform: "scaleX(0)" }} /> : null}
          </li>
        );
      })}
    </ol>
  );
}

/** The record: cover, words, who sings each piece as it plays, and the stage waiting. */
function Ready({ game, locale, onGo, onClose }: Props) {
  const copy = getDebutCopy(locale), c = copy.single, x = getDebutExtraCopy(locale), { single, concept, sheet } = singleOf(game, locale)!, look = CONCEPT_LOOK[concept];
  const voices = coveredVoices(game, single.voices), who = (p: Part) => game.trainees.find((t) => t.id === voices.parts[p])!, needles = useRef(new Map<Part, HTMLElement>());
  const song = useSong(single.style, single.seed, concept, (part, k) => { for (const [p, el] of needles.current) el.style.transform = `scaleX(${part === null ? 0 : p === part ? k : PARTS.indexOf(p) < PARTS.indexOf(part) ? 1 : 0})`; });
  const old = roadOf(game).song, bSide = old ? songSheet(locale, old.genre, old.theme, old.killing).title : null;
  const words = song.now.part && song.now.line >= 0 ? sheet.lines[song.now.part][song.now.line] : null;
  return (
    <>
      <Place concept={concept} dim="bg-[radial-gradient(60%_60%_at_40%_42%,rgba(255,230,160,0.22),transparent),linear-gradient(rgba(16,6,40,0.72),rgba(16,6,40,0.42)_40%,rgba(16,6,40,0.88))]" />
      <SheetHead title={c.title} hint={copy.room.ready} onClose={onClose}><BackChip onBack={() => onGo("wall")} label={c.back} /></SheetHead>
      <div data-testid="debut-ready" className="relative z-10 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-3 lg:gap-[2.5%] lg:overflow-hidden lg:px-[5%] lg:pb-6 lg:pt-4">
        <div className="lg:flex lg:min-h-0 lg:flex-1 lg:items-center lg:justify-center lg:gap-[11%]">
          <m.div initial={{ opacity: 0, y: -50, rotate: -12 }} animate={{ opacity: 1, y: 0, rotate: -2.500, transition: SPRING.modal }} className="relative mx-auto mt-2 w-[min(64vw,36dvh)] -translate-x-[8%] lg:mx-0 lg:mt-0 lg:w-[min(30vw,54dvh)]">
            <span aria-hidden="true" className="ms-softlight absolute inset-[-28%] rounded-full bg-[radial-gradient(closest-side,rgba(255,232,150,0.6),transparent)]" />
            <Disc color={look.hot} on={song.on} className="inset-y-[3%] -right-[30%] h-[94%]" />
            <DebutCover concept={concept} title={sheet.title} group={groupOf(game)} faces={coverFaces(game)} className="rounded-md shadow-[0_1rem_2.4rem_rgba(0,0,0,0.65)]" />
          </m.div>
          <div className="mx-auto mt-5 max-w-[36rem] text-center lg:mx-0 lg:mt-0 lg:w-[38%] lg:max-w-none lg:text-left">
            <h3 className="text-balance font-display text-[2rem] font-normal leading-[1.05] text-white [text-shadow:0_2px_8px_rgba(16,6,40,0.8)] lg:text-6xl">{sheet.title}</h3>
            <p className="mt-2 flex min-h-[4.200em] flex-col justify-center text-base font-semibold leading-snug text-[#fff0c4] [text-shadow:0_1px_4px_rgba(16,6,40,0.9)] lg:mt-3 lg:justify-start lg:text-2xl" data-testid="debut-words">{words ? <><b className="block text-sm font-extrabold lg:text-lg" style={{ color: PART_TONE[song.now.part!] }}>{shortName(who(song.now.part!).name)}</b><span key={words} className="ms-fade block font-display text-xl font-normal text-white lg:text-4xl">{words}</span></> : sheet.lines.chorus.map((l) => <span key={l} className="block">{l}</span>)}</p>
            <p className="mt-2 flex flex-wrap justify-center gap-1.5 text-xs font-bold lg:mt-4 lg:justify-start lg:text-base"><span className="rounded-full bg-[#c9f7dc] px-3 py-1 text-[#0c4a2a]">{c.fit} {single.fit}%</span><span className="rounded-full bg-[#d9f2ff] px-3 py-1 text-[#0a4460]">{c.share[single.share].name}</span>{bSide ? <span className="rounded-full bg-white/90 px-3 py-1 text-[#2a1636]">{c.bSide(bSide)}</span> : null}</p>
          </div>
        </div>
        <Tape who={who} names={c.parts} concept={concept} now={song.now.part} needle={(p, el) => { if (el) needles.current.set(p, el); else needles.current.delete(p); }} />
        <p className="-mt-2 text-center text-xs font-semibold leading-snug text-zinc-100 [text-shadow:0_1px_4px_rgba(16,6,40,0.9)] lg:mt-0 lg:text-base">{EXTRAS.map((e) => `${c.extras[e].name}: ${shortName(game.trainees.find((t) => t.id === voices.extras[e])?.name ?? "")}`).join(" · ")}</p>
        <div className="mt-auto flex gap-2.5 lg:mx-auto lg:mt-0 lg:w-[56%]">
          <button type="button" data-testid="debut-play-single" aria-pressed={song.on} onClick={song.toggle} className={`${GHOST} min-w-0 gap-2 !px-4 max-lg:flex-1`}><PlayIcon on={song.on} className="h-6 w-6 shrink-0" />{song.on ? c.stop : c.listen}</button>
          <button type="button" data-testid="debut-rehearse" onClick={() => { song.stop(); onGo("rehearsal"); }} className={`${PINK} min-w-0 flex-[1.6]`}>{copy.rehearsal.title}<Arrow /></button>
        </div>
      </div>
      {game.day === single.readyDay ? <Confetti light originY={40} /> : null}
      <span className="sr-only">{x.who}</span>
    </>
  );
}
