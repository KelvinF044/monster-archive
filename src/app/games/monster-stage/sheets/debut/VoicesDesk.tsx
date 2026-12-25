import * as m from "motion/react-m";
import { useRef, useState, type PointerEvent as Pointer } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { singleSheet } from "../../content/debut-songs";
import { EXTRA_SECONDS, EXTRAS, PART, PARTS, partScore, suggestVoices, theSeven, voiceSeconds, voicesReady, voicesResult, type Concept, type Extra, type Part, type Voices } from "../../debut";
import type { GameState, Trainee } from "../../engine";
import { faceOf } from "../../face";
import { IconSparkle } from "../../icons";
import { SPRING } from "../../motion-tokens";
import { shortName } from "../../phone";
import { useSfx } from "../../sfx/useSfx";
import type { SongStyle } from "../../stage/contract";
import Person from "../road/person";
import { getDebutExtraCopy } from "./extra-copy";
import { assign, bestFor, EXTRA_TONE, missing, PART_TONE, singerOf, slotKey, slotOf, SLOTS, whole, type Draft, type Slot } from "./parts";
import { useWide } from "./place";
import { Gauge, PlayIcon } from "./ui";
import { useSong } from "./useSong";

const CHIP = "flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-[#0c0618] px-3 text-sm font-extrabold leading-tight lg:min-h-12 lg:text-base";
/** The most seconds that one voice can have: the longest part and the three extras. */
const FULL = 24;
/** On the phone the strip breaks before the chorus. */
const ROWS: Part[][] = [PARTS.slice(0, 4), PARTS.slice(4)];

/**
 * Who sings what. The song is a strip of audio cut in seven, each piece as wide as its seconds; three second voices run
 * below it. Tap a piece and then a member, or drag her there. With the song playing, whoever sings lights up.
 */
export default function VoicesDesk({ game, concept, style, seed, draft, onDraft, locale }: { game: GameState; concept: Concept; style: SongStyle; seed: number; draft: Draft; onDraft: (d: Draft) => void; locale: Locale }) {
  const c = getDebutCopy(locale).single, x = getDebutExtraCopy(locale), { play } = useSfx(), wide = useWide(), sheet = singleSheet(locale, concept, style);
  const seven = theSeven(game), who = (id?: string) => seven.find((t) => t.id === id);
  const [slot, setSlot] = useState<Slot>(() => missing(draft)[0] ?? SLOTS[0]), [said, setSaid] = useState("");
  const needles = useRef(new Map<Part, HTMLElement>());
  const song = useSong(style, seed, concept, (part, k) => { for (const [p, el] of needles.current) el.style.transform = `scaleX(${part === null ? 0 : p === part ? k : PARTS.indexOf(p) < PARTS.indexOf(part) ? 1 : 0})`; });
  const voices = whole(draft), ready = voices !== null && voicesReady(game, voices), result = ready ? voicesResult(game, voices) : null;
  // Before everybody has a part the gauge shows how good the ones already given are.
  const given = PARTS.filter((p) => draft.parts[p]), ideal = suggestVoices(game), sum = (of: Partial<Record<Part, string>>) => given.reduce((n, p) => { const t = seven.find((s) => s.id === of[p]); return n + (t ? partScore(t, p) : 0); }, 0);
  const partial = given.length ? Math.min(100, Math.round((sum(draft.parts) / Math.max(1, sum(ideal.parts))) * 100)) : 0;
  const seconds = voiceSeconds({ parts: draft.parts, extras: draft.extras } as Voices);
  const nameOf = (s: Slot) => (s.kind === "part" ? c.parts[s.id].name : c.extras[s.id].name), hintOf = (s: Slot) => (s.kind === "part" ? c.parts[s.id].hint : c.extras[s.id].hint);
  const singing = song.now.part ? who(draft.parts[song.now.part]) : undefined, second = song.now.extra ? who(draft.extras[song.now.extra]) : undefined;
  const words = song.now.part && song.now.line >= 0 ? sheet.lines[song.now.part][song.now.line] : null, asks = slot.kind === "part" ? bestFor(game, slot.id) : null;

  const give = (s: Slot, id: string) => {
    const next = assign(draft, s, id), t = who(id);
    play("tick"); onDraft(next);
    if (t) setSaid(x.assigned(nameOf(s), shortName(t.name)));
    const open = missing(next), at = SLOTS.findIndex((k) => slotKey(k) === slotKey(s));
    setSlot(open.find((k) => SLOTS.indexOf(k) > at) ?? open[0] ?? s);
  };

  /* Dragging: the ghost follows the finger without a render; the piece under it lights up. */
  const drag = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null), ghost = useRef<HTMLSpanElement>(null), justDragged = useRef(false);
  const [held, setHeld] = useState<string | null>(null), [over, setOver] = useState<string | null>(null);
  const under = (e: Pointer) => document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-slot]")?.dataset.slot ?? null;
  const place = (e: Pointer) => { if (ghost.current) ghost.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -62%)`; };
  const down = (e: Pointer, id: string) => { if (e.button) return; drag.current = { id, x: e.clientX, y: e.clientY, moved: false }; justDragged.current = false; };
  const move = (e: Pointer<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return; d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); setHeld(d.id); play("click"); }
    place(e); setOver(under(e));
  };
  const drop = (e: Pointer, cancel = false) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    justDragged.current = true; setHeld(null); setOver(null);
    const target = cancel ? null : slotOf(under(e) ?? "");
    if (target) give(target, d.id);
  };

  const face = (t: Trainee | undefined, half: string, on = false, y = 48) => (t ? <Person key={t.id} face={faceOf(t.look)} outfit={concept} expression={on ? "excited" : "normal"} y={y} half={half} move={on ? "ms-live-sing" : ""} /> : null);
  const slotClass = (s: Slot, on: boolean) => { const key = slotKey(s); return `${over === key ? "scale-[1.04] border-white" : slotKey(slot) === key ? "border-white shadow-[0_0_0_3px_#ff5fa2,0_0_1.6rem_rgba(255,95,162,0.8)]" : on ? "border-[#fff6c9] shadow-[0_0_1.6rem_rgba(255,240,150,0.85)]" : "border-[#160c28] hover:border-white/70"}`; };

  return (
    <div className="flex flex-col gap-2 lg:mx-auto lg:h-full lg:max-w-[116rem] lg:gap-2.5">
      <p className="sr-only" aria-live="polite">{said}</p>
      {/* The song, in order. */}
      <div role="group" aria-label={x.strip} className="flex flex-col gap-1.5 lg:min-h-[6rem] lg:flex-1 lg:flex-row lg:gap-1">
        {ROWS.map((row) => <div key={row[0]} className="flex gap-1.5 lg:contents">{row.map((p) => {
          const s: Slot = { kind: "part", id: p }, t = who(draft.parts[p]), on = song.now.part === p, tone = PART_TONE[p];
          return (
            <button key={p} type="button" data-testid={`debut-part-${p}`} data-slot={slotKey(s)} data-trainee-id={draft.parts[p] ?? ""} aria-pressed={slotKey(slot) === slotKey(s)} aria-label={`${c.parts[p].name}, ${c.seconds(PART[p].seconds)}: ${t ? shortName(t.name) : x.free}`} onClick={() => { play("click"); setSlot(s); }} style={{ flexGrow: PART[p].seconds + (wide ? 0 : 6), flexBasis: 0, background: `linear-gradient(${tone}, color-mix(in srgb, ${tone} 45%, #160c28))` }}
              className={`relative h-[5.6rem] min-w-0 overflow-hidden rounded-xl border-[3px] text-left transition-[transform,border-color] lg:h-auto lg:min-w-0 lg:rounded-2xl lg:border-4 ${slotClass(s, on)}`}>
              <Wave seed={PARTS.indexOf(p) * 7 + (seed % 13)} count={PART[p].seconds * 4} />
              <span aria-hidden="true" className="absolute inset-0 block [container-type:size]">{t ? <m.span key={t.id} initial={{ y: "40%", opacity: 0 }} animate={{ y: 0, opacity: 1, transition: SPRING.pop }} className="absolute inset-0 block">{face(t, "min(25cqh, 42cqw)", on, 56)}</m.span> : <b className="absolute inset-x-0 top-[34%] text-center font-display text-3xl font-normal text-[#160c28]/70 lg:text-5xl">?</b>}</span>
              <i aria-hidden="true" ref={(el) => { if (el) needles.current.set(p, el); else needles.current.delete(p); }} className="absolute inset-x-0 bottom-0 block h-1.5 origin-left bg-white lg:h-2" style={{ transform: "scaleX(0)" }} />
              <span className="absolute inset-x-0 top-0 flex flex-wrap items-baseline justify-between gap-x-1 bg-[#160c28]/86 px-1 py-0.5 text-white max-lg:justify-center lg:px-2.5 lg:py-1"><b className="min-w-0 truncate text-xs font-extrabold leading-tight tracking-tight lg:font-display lg:tracking-normal lg:text-xl lg:font-normal">{c.parts[p].name}</b><span className="hidden text-xs font-bold tabular-nums lg:inline lg:text-base" style={{ color: tone }}>{c.seconds(PART[p].seconds)}</span></span>
              {t ? <span className="absolute bottom-2 left-1 right-1 flex justify-center lg:bottom-3"><span className="max-w-full truncate rounded-full bg-white px-1.5 text-xs font-extrabold leading-[1.45] text-[#2a1636] lg:px-3 lg:text-base">{shortName(t.name)}</span></span> : null}
            </button>
          );
        })}</div>)}
      </div>
      {/* The second voices. */}
      <div role="group" aria-label={c.extrasHint} className="grid grid-cols-3 gap-1.5 lg:grid-cols-[1.15fr_1fr_1fr_1fr] lg:items-center lg:gap-3">
        <p className="hidden text-base font-semibold leading-snug text-[#ffe9a3] [text-shadow:0_1px_4px_rgba(16,6,40,0.9)] lg:block">{c.extrasHint}</p>
        {EXTRAS.map((e: Extra) => {
          const s: Slot = { kind: "extra", id: e }, t = who(draft.extras[e]), on = song.now.extra === e;
          return (
            <button key={e} type="button" data-testid={`debut-extra-${e}`} data-slot={slotKey(s)} data-trainee-id={draft.extras[e] ?? ""} aria-pressed={slotKey(slot) === slotKey(s)} aria-label={`${c.extras[e].name}, ${c.seconds(EXTRA_SECONDS[e])}: ${t ? shortName(t.name) : x.free}`} onClick={() => { play("click"); setSlot(s); }} style={{ background: `repeating-linear-gradient(90deg, ${EXTRA_TONE[e]} 0 0.7rem, color-mix(in srgb, ${EXTRA_TONE[e]} 82%, #160c28) 0.7rem 0.9rem)` }}
              className={`relative flex h-[3rem] min-w-0 items-center overflow-hidden rounded-xl border-[3px] text-left text-[#1c0f36] transition-[transform,border-color] lg:h-[3.3rem] ${slotClass(s, on)}`}>
              <span aria-hidden="true" className="relative block h-full w-[34%] shrink-0 overflow-hidden [container-type:size] lg:w-[4.6rem]">{face(t, "min(36cqh, 44cqw)", on, 50) ?? <b className="grid h-full place-items-center font-display text-2xl font-normal">?</b>}</span>
              <span className="min-w-0 flex-1 bg-white/82 self-stretch flex flex-col justify-center px-1.5 lg:px-3"><b className="block text-xs font-extrabold leading-[1.1] lg:text-base">{c.extras[e].name}</b><span className="block truncate text-xs font-semibold leading-tight lg:text-base">{t ? shortName(t.name) : x.free} <span className="hidden lg:inline">· {c.seconds(EXTRA_SECONDS[e])}</span></span></span>
            </button>
          );
        })}
      </div>
      {/* What is being asked, or what is being sung. */}
      <div className={`flex min-h-[3.2rem] items-center gap-2.5 rounded-xl border-[3px] border-[#160c28] px-3 py-1.5 lg:min-h-[3rem] lg:px-5 ${song.on ? "bg-[#ffe9f3]" : "bg-[#1d0f3a]/94"}`} data-testid="debut-prompt">
        {song.on ? <><i aria-hidden="true" className="h-4 w-4 shrink-0 rounded-full border-2 border-[#160c28]" style={{ background: song.now.part ? PART_TONE[song.now.part] : "#fff" }} /><p className="min-w-0 text-sm font-semibold leading-snug text-[#3d1730] lg:text-xl"><b className="font-extrabold">{singing ? shortName(singing.name) : song.now.part ? c.parts[song.now.part].name : x.singingNow}{second && second !== singing ? ` + ${shortName(second.name)}` : ""}</b>{words ? ` · ${words}` : ""}</p></>
          : <><i aria-hidden="true" className="ms-softlight h-4 w-4 shrink-0 rounded-full border-2 border-[#160c28]" style={{ background: slot.kind === "part" ? PART_TONE[slot.id] : EXTRA_TONE[slot.id] }} /><p className="min-w-0 text-xs leading-snug text-zinc-100 lg:text-lg"><b className="font-extrabold text-white">{x.pickSinger(nameOf(slot))}</b> {hintOf(slot)}{wide && missing(draft).length === SLOTS.length ? ` ${x.dragHint}` : ""}</p></>}
      </div>
      <div className="grid gap-2 lg:min-h-[12.6rem] lg:flex-[1.3] lg:grid-cols-[1fr_24%] lg:gap-4">
        {/* The seven: tap or drag. */}
        <div role="group" aria-label={x.members} className="grid grid-cols-4 gap-1.5 lg:grid-cols-7 lg:gap-2">
          {seven.map((t) => {
            const mine = PARTS.find((p) => draft.parts[p] === t.id), on = song.on && (singing === t || second === t), sec = seconds[t.id] ?? 0, here = singerOf(draft, slot) === t.id;
            return (
              <button key={t.id} type="button" data-testid={`debut-singer-${t.id}`} aria-pressed={here} aria-label={`${shortName(t.name)}${slot.kind === "part" ? `, ${x.score(partScore(t, slot.id))}` : ""}, ${c.seconds(sec)}`} onPointerDown={(e) => down(e, t.id)} onPointerMove={move} onPointerUp={(e) => drop(e)} onPointerCancel={(e) => drop(e, true)} onClick={() => { if (justDragged.current) { justDragged.current = false; return; } give(slot, t.id); }}
                className={`relative h-[5.7rem] min-w-0 cursor-grab touch-none select-none overflow-hidden rounded-xl border-[3px] active:cursor-grabbing lg:h-full lg:rounded-2xl lg:border-4 ${held === t.id ? "opacity-40" : ""} ${on ? "border-[#fff6c9] shadow-[0_0_1.6rem_rgba(255,240,150,0.9)]" : here ? "border-white" : "border-[#160c28] hover:border-white/70"}`} style={{ background: mine ? `linear-gradient(${PART_TONE[mine]}, color-mix(in srgb, ${PART_TONE[mine]} 40%, #160c28))` : "linear-gradient(#6a4f9c, #2b1a4a)" }}>
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 block [container-type:size]">{face(t, "min(21cqh, 37cqw)", on, 42)}</span>
                {slot.kind === "part" ? <span aria-hidden="true" className={`absolute left-1 top-1 inline-flex items-center gap-0.5 rounded-full border-2 border-[#160c28] px-1.5 text-xs font-extrabold tabular-nums lg:px-2.5 lg:text-base ${asks === t.id ? "bg-[#ffe27a] text-[#4a3000]" : "bg-[#1d0f3a] text-white"}`} title={asks === t.id ? x.best : undefined}>{asks === t.id ? <IconSparkle size={12} duo={false} /> : null}{partScore(t, slot.id)}</span> : null}
                <span className="absolute inset-x-0 bottom-0 block bg-[#160c28]/88 px-1.5 pb-1.5 pt-0.5 text-center lg:pb-2 lg:pt-1"><b className="block truncate text-xs font-extrabold leading-tight text-white lg:text-base">{shortName(t.name)}</b>
                  <span aria-hidden="true" className="mt-0.5 flex items-center gap-1.5"><span className="block h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white/20 lg:h-2"><i className="block h-full w-full origin-left rounded-full transition-transform duration-500" style={{ background: mine ? PART_TONE[mine] : "#fff", transform: `scaleX(${Math.min(1, sec / FULL)})` }} /></span><span className="text-xs font-bold leading-none tabular-nums text-[#ffe9a3] lg:text-sm">{c.seconds(sec)}</span></span></span>
              </button>
            );
          })}
          {wide ? null : <button type="button" data-testid="debut-suggest" onClick={() => { play("stamp"); onDraft(ideal); }} className={`${CHIP} !min-h-0 flex-col bg-[#ffe9a3] !px-0.5 text-center !text-xs tracking-tight text-[#4a3000] `}><IconSparkle size={24} duo={false} />{c.suggest}</button>}
        </div>
        {/* The live meters. */}
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 rounded-2xl border-[3px] border-[#160c28] bg-[#1d0f3a]/94 p-2.5 lg:flex lg:flex-col lg:items-stretch lg:justify-between lg:p-3">
          <Gauge testId="debut-voices-fit" value={result?.fit ?? partial} label={c.fit} />
          <span data-testid="debut-voices-share" data-share={result?.share ?? ""} className="order-last col-span-2 block lg:order-none"><b className={`block text-sm font-extrabold leading-tight lg:text-lg ${result?.share === "even" ? "text-[#8df0bd]" : "text-white"}`}>{result ? c.share[result.share].name : x.share}</b><span className="block text-xs leading-snug text-zinc-200 lg:text-sm">{result ? c.share[result.share].hint : x.shareWait(missing(draft).length)}</span></span>
          {/* With a tall window there is room to compare the seven, one bar each. */}
          <span aria-hidden="true" className="hidden min-h-0 flex-1 flex-col justify-evenly py-2 [@media(min-width:64rem)_and_(min-height:53rem)]:flex"><b className="text-sm font-bold text-zinc-200">{x.seconds}</b>{seven.map((t) => { const mine = PARTS.find((p) => draft.parts[p] === t.id); return <span key={t.id} className="grid grid-cols-[5.5rem_1fr_2.4rem] items-center gap-2 text-sm font-bold text-white"><span className="truncate">{shortName(t.name)}</span><span className="block h-2.5 overflow-hidden rounded-full bg-white/15"><i className="block h-full w-full origin-left rounded-full transition-transform duration-500" style={{ background: mine ? PART_TONE[mine] : "#fff", transform: `scaleX(${Math.min(1, (seconds[t.id] ?? 0) / FULL)})` }} /></span><span className="text-right tabular-nums text-[#ffe9a3]">{c.seconds(seconds[t.id] ?? 0)}</span></span>; })}</span>
          <span className="grid gap-2 lg:grid-cols-2">{wide ? <button type="button" data-testid="debut-suggest" onClick={() => { play("stamp"); onDraft(ideal); }} className={`${CHIP} bg-[#ffe9a3] text-[#4a3000] hover:bg-white`}><IconSparkle size={20} duo={false} className="shrink-0" />{c.suggest}</button> : null}<button type="button" data-testid="debut-play-voices" aria-pressed={song.on} aria-label={song.on ? c.stop : x.playSong} onClick={song.toggle} className={`${CHIP} text-white ${song.on ? "bg-[#e01b74]" : "bg-[#6a2bd0] hover:bg-[#7d3fe6]"}`}><PlayIcon on={song.on} className="h-5 w-5 shrink-0" />{song.on ? c.stop : wide ? x.playSong : c.listen}</button></span>
        </div>
      </div>
      {held ? <span ref={ghost} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[90] block h-28 w-24 overflow-hidden rounded-2xl border-4 border-white bg-[#6a4f9c] shadow-[0_1rem_2rem_rgba(0,0,0,0.6)] [container-type:size] lg:h-40 lg:w-32" style={{ transform: "translate(-999px,-999px)" }}>{face(who(held), "min(24cqh, 34cqw)", true, 44)}</span> : null}
    </div>
  );
}

/** The drawing of the audio behind each piece. */
const Wave = ({ seed, count }: { seed: number; count: number }) => <svg viewBox={`0 0 ${count * 6} 100`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full opacity-35">{Array.from({ length: count }, (_, i) => { const h = 22 + ((i * 37 + seed * 23) % 53) + (i % 4 === 0 ? 18 : 0); return <rect key={i} x={i * 6 + 1} y={58 - h / 2} width="3.600" height={h} rx="1.800" fill="#160c28" />; })}</svg>;
