import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { eventView } from "../content/event-text";
import { hypeName } from "../content/launch-copy";
import type { GameState } from "../engine";
import { faceOf } from "../face";
import { hasRoom } from "../facilities";
import Stamp from "../fx/Stamp";
import { DUR, EASE, SPRING } from "../motion-tokens";
import { nextVariant, resolveEvent, type EventId } from "../phase0";
import { Bust, mentioned, rollOf, type Body } from "../screens/scene/body";
import type { Standing } from "../screens/scene/Company";
import { GainChip, gainsOf, type Gain } from "../screens/scene/gains";
import ModalFrame from "../ui/ModalFrame";
import type { Copy } from "../ui/shared";
import { DIRECTION, effectOf, faceOn, spotOf, usesOther } from "./event/stage";
import Stage from "./event/Stage";

/** Three in front and the house behind, like the scenes of the story. */
const FRONT = 3, HOUSE = 4;

/** A small story event with two choices, then a short follow-up scene, played where it happens. */
export default function EventModal({ game, copy, locale, onChoose }: { game: GameState; copy: Copy; locale: Locale; onChoose: (c: 0 | 1, variant: number, variants: number) => void }) {
  const [chosen, setChosen] = useState<0 | 1 | null>(null);
  const [variant, setVariant] = useState(0);
  const [beat, setBeat] = useState(0);
  const panel = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (chosen === null) panel.current?.focus({ preventScroll: true }); else button.current?.focus({ preventScroll: true }); }, [chosen]);
  const ev = game.event;
  const t = game.trainees.find((x) => x.id === ev?.traineeId);
  const o = ev && usesOther(ev.id as EventId) ? game.trainees.find((x) => x.id === ev.otherId) : undefined;
  if (!ev || !t) return null;
  const id = ev.id as EventId, text = eventView(locale, id, t.name, o?.name ?? ""), plan = DIRECTION[id];
  const versions = (c: 0 | 1) => text.choices[c].after;
  const beats = chosen === null ? [] : versions(chosen)[variant] ?? versions(chosen)[0];
  const line = beats[beat];
  const choose = (c: 0 | 1) => {
    setVariant(nextVariant(game, `${ev.id}:${c}`, versions(c).length));
    setChosen(c);
  };
  const next = () => {
    if (beat + 1 < beats.length) setBeat(beat + 1);
    else if (chosen !== null) onChoose(chosen, variant, versions(chosen).length);
  };

  const who = (x: typeof t) => ({ id: x.id, name: x.name, face: faceOf(x.look) });
  const roll = rollOf(game, { id: "newYear", day: game.day, t: who(t), ...(o ? { o: who(o) } : {}) });
  const speaker = line ? roll.of(line[0]) : null;
  const [faceT, faceO = "normal"] = chosen === null ? plan.now : plan.after[chosen];
  // On stage: the two of the event, whoever was there and whoever came in to talk. The last to arrive stays.
  const front: Body[] = [roll.of("t"), o ? roll.of("o") : null].filter((b): b is Body => Boolean(b));
  for (const guest of [plan.there, ...beats.slice(0, beat + 1).map((l) => l[0])]) {
    const b = guest ? roll.of(guest) : null;
    if (!b || front.some((f) => f.key === b.key)) continue;
    if (front.length >= FRONT) front.pop();
    front.push(b);
  }
  const house = plan.crew ? roll.crew.slice(0, HOUSE) : [];
  const named = [...front, ...house].filter((b) => mentioned(line, b)).map((b) => b.key);
  const stand = (body: Body, row: Standing["row"]): Standing => {
    const speaks = body.key === speaker?.key, base = row === "back" ? plan.crew![chosen === null ? 0 : chosen + 1] : body.key === t.id ? faceT : faceO;
    return { body, row, speaks, lit: speaks || !line || (line[0] === "narrator" && (!named.length || named.includes(body.key))), expression: body.art ? "normal" : faceOn(id, base, line, speaks) };
  };
  const people = [...house.map((b) => stand(b, "back")), ...front.map((b) => stand(b, "front"))];
  const gains = chosen === null ? [] : gainsOf(effectOf(game, resolveEvent(game, chosen, variant, 1), chosen), locale, hypeName(locale, game));
  /** Whose chip it is, when it belongs to one of the two only. */
  const owner = (g: Gain) => (o && (g.who === "t" || g.who === "o") ? roll.of(g.who) : null);

  return (
    <ModalFrame label={text.title} testId="event-modal" data={{ "event-id": ev.id }} cardClass="flex h-[min(100%,47rem)] w-full max-w-[34rem] lg:h-[min(88dvh,41rem)] lg:max-w-[70rem]">
      <div className="relative flex min-h-0 w-full flex-col overflow-clip rounded-3xl border-[3px] border-[#160c28] bg-[#160c28] shadow-[0_0_0_3px_rgba(255,255,255,0.14),0_1.4rem_4rem_rgba(0,0,0,0.6)] lg:flex-row">
        <div className="relative min-h-[11rem] flex-1 lg:h-full lg:w-[56%] lg:flex-none">
          <Stage id={id} now={chosen === null ? 0 : chosen === 0 ? 1 : 2} spot={spotOf(id, chosen, !hasRoom(game, "cafe"))} people={people} side={front.length === 2 ? "middle" : front.length > 2 ? "corner" : "right"} />
          <span className="absolute left-3 top-3 z-20 -rotate-2 rounded-lg border-[3px] border-[#160c28] bg-[#ffe27a] px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#160c28] shadow-[0_3px_0_#160c28] lg:left-5 lg:top-5 lg:text-sm">{copy.eventTitle}</span>
          {chosen !== null ? (
            <div className="absolute right-3 top-4 z-20 lg:right-5 lg:top-6" data-testid="event-stamp"><Stamp tone={chosen === 0 ? "hot" : "violet"} className="lg:text-3xl">{text.choices[chosen].stamp}</Stamp></div>
          ) : null}
        </div>
        <div ref={panel} tabIndex={-1} className="ms-ev-panel relative z-20 flex max-h-[66%] min-h-[17rem] shrink-0 flex-col overflow-y-auto rounded-t-3xl border-t-[3px] border-[#160c28] bg-[#fffaf2] text-[#160c28] outline-none lg:mr-6 lg:max-h-[calc(100%-3rem)] lg:min-h-[58%] lg:min-w-0 lg:flex-1 lg:self-center lg:rounded-3xl lg:border-[3px] lg:shadow-[0_6px_0_#160c28]">
          <div className="p-4 pb-2 lg:p-7 lg:pb-3">
            <h2 className="font-display text-xl leading-tight text-[#b3125a] sm:text-2xl lg:text-3xl">{text.title}</h2>
            {line ? (
              <div aria-live="polite" className="mt-2 lg:mt-4">
                <m.div key={beat} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.panel, ease: EASE.out } }}>
                  {speaker ? <p className="mb-1.5 inline-block -rotate-1 rounded-lg border-2 border-[#160c28] px-2.5 py-0.5 text-sm font-extrabold text-white lg:text-base" style={{ background: speaker.tag }}>{speaker.name}</p> : null}
                  <p className={`text-base leading-relaxed lg:text-2xl lg:leading-normal ${speaker ? "font-semibold" : "italic text-[#4a3a66]"}`}>{line[1]}</p>
                </m.div>
              </div>
            ) : <p className="mt-1.5 text-[0.95rem] leading-relaxed lg:mt-3 lg:text-xl lg:leading-relaxed">{text.body}</p>}
          </div>
          {line ? (
            <>
              <ul className="flex flex-wrap items-center gap-1.5 px-4 pb-3 lg:gap-2 lg:px-7 lg:pt-3">
                {gains.map((g, i) => {
                  const b = owner(g);
                  return (
                    <m.li key={g.key} className="flex items-center" initial={{ opacity: 0, scale: 0.6, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0, transition: { ...SPRING.pop, delay: 0.45 + i * 0.08 } }}>
                      {b ? <span className="relative z-10 -mr-2 block" title={b.name}><Bust body={b} className="size-7 rounded-full border-2 border-[#160c28] bg-[#ffd0e6] lg:size-9" half={36} y={52} /><span className="sr-only">{b.name}: </span></span> : null}
                      <GainChip gain={g} locale={locale} />
                    </m.li>
                  );
                })}
              </ul>
              <div className="sticky bottom-0 mt-auto flex items-center gap-3 bg-[linear-gradient(transparent,#fffaf2_30%)] px-4 pb-4 pt-3 lg:px-7 lg:pb-7">
                <span aria-hidden="true" className="flex gap-1.5">{beats.map((_, i) => <i key={i} className={`block h-2.5 rounded-full border-2 border-[#160c28] transition-transform ${i === beat ? "w-6 bg-[#e01b74]" : i < beat ? "w-2.5 bg-[#160c28]" : "w-2.5 bg-white"}`} />)}</span>
                <button ref={button} type="button" data-testid="event-next" onClick={next} className="ml-auto min-h-12 rounded-2xl border-[3px] border-[#160c28] bg-[#e01b74] px-6 font-display text-lg text-white shadow-[0_4px_0_#160c28] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#7c3aed] active:translate-y-0.5 lg:min-h-14 lg:text-xl">{copy.next} <span aria-hidden="true">▸</span></button>
              </div>
            </>
          ) : (
            <div className="mt-auto grid gap-3 px-4 pb-5 pt-1 lg:gap-4 lg:px-7 lg:pb-8">
              {([0, 1] as const).map((c) => (
                <m.button key={c} type="button" data-testid={c ? "event-choice-b" : "event-choice-a"} onClick={() => choose(c)} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.2 + c * 0.1, duration: DUR.panel, ease: EASE.out } }} whileTap={{ scale: 0.98 }}
                  className={`group relative overflow-clip rounded-2xl border-[3px] border-[#160c28] py-2.5 pl-6 pr-3 text-left shadow-[0_4px_0_#160c28] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#7c3aed] lg:py-4 lg:pl-8 lg:pr-4 ${c ? "bg-[#efe8ff] hover:bg-[#e2d6ff]" : "bg-[#ffe3f0] hover:bg-[#ffd0e6]"}`}>
                  <i aria-hidden="true" className={`absolute inset-y-0 left-0 w-3 transition-transform origin-left group-hover:scale-x-150 lg:w-4 ${c ? "bg-[#7c3aed]" : "bg-[#e01b74]"}`} />
                  <span className="block font-display text-base leading-tight lg:text-xl">{text.choices[c].label}</span>
                  <span className="mt-1 block text-[0.8rem] font-semibold leading-snug text-[#4a3a66] lg:text-base lg:leading-snug">{text.choices[c].hint}</span>
                </m.button>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalFrame>
  );
}
