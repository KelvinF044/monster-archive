import * as m from "motion/react-m";
import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "../backdrops";
import { eventView } from "../content/event-text";
import type { SceneSpeaker as Who } from "../content/phase1-scenes";
import type { GameState } from "../engine";
import type { Expression } from "../expressions";
import Stamp from "../fx/Stamp";
import { getFxUiCopy } from "../fx/ui-copy";
import { IconEnergy, IconFame, IconFans, IconMoney, IconMood } from "../icons";
import { DUR, EASE } from "../motion-tokens";
import { nextVariant, resolveEvent, type EventId } from "../phase0";
import Portrait from "../portrait";
import ModalFrame from "../ui/ModalFrame";
import type { Copy } from "../ui/shared";

/**
 * The face each scene asks for: before the choice (t, o), and after it (t, o) for each answer. The story of
 * the moment counts more than her mood of the day.
 */
const FACE: Record<EventId, { now: [Expression, Expression?]; after: [[Expression, Expression?], [Expression, Expression?]] }> = {
  homesick: { now: ["sad"], after: [["happy"], ["sad"]] },
  solo: { now: ["normal", "normal"], after: [["excited", "sad"], ["happy", "happy"]] },
  cover: { now: ["excited"], after: [["excited"], ["sad"]] },
  cold: { now: ["tired"], after: [["tired"], ["tired"]] },
  birthday: { now: ["happy"], after: [["excited"], ["happy"]] },
  scout: { now: ["excited"], after: [["excited"], ["sad"]] },
  lateNight: { now: ["tired"], after: [["excited"], ["sad"]] },
  chicken: { now: ["normal"], after: [["happy"], ["sad"]] },
  fanLetter: { now: ["happy"], after: [["happy"], ["excited"]] },
  vanta: { now: ["sad"], after: [["sad"], ["happy"]] },
  languageClass: { now: ["happy", "happy"], after: [["happy", "happy"], ["excited", "excited"]] },
  cafeCook: { now: ["excited"], after: [["excited"], ["happy"]] },
  danceClub: { now: ["excited"], after: [["excited"], ["normal"]] },
  pinkLaundry: { now: ["sad", "normal"], after: [["sad", "excited"], ["happy", "happy"]] },
  bathroomLine: { now: ["tired", "sad"], after: [["normal", "normal"], ["happy", "happy"]] },
  bakeryCat: { now: ["excited"], after: [["excited"], ["sad"]] },
  impression: { now: ["excited"], after: [["excited"], ["tired"]] },
  missingHoodie: { now: ["sad", "normal"], after: [["happy", "happy"], ["happy", "happy"]] },
};

/** A small story event with two choices, then a short follow-up scene. */
export default function EventModal({ game, copy, locale, onChoose }: { game: GameState; copy: Copy; locale: Locale; onChoose: (c: 0 | 1, variant: number, variants: number) => void }) {
  const [chosen, setChosen] = useState<0 | 1 | null>(null);
  const [variant, setVariant] = useState(0);
  const [beat, setBeat] = useState(0);
  const ev = game.event;
  const t = game.trainees.find((x) => x.id === ev?.traineeId);
  const o = game.trainees.find((x) => x.id === ev?.otherId);
  if (!ev || !t) return null;
  const text = eventView(locale, ev.id as EventId, t.name, o?.name ?? "");
  const isVanta = ev.id === "vanta";
  const versions = (c: 0 | 1) => text.choices[c].after;
  const beats = chosen === null ? [] : versions(chosen)[variant] ?? versions(chosen)[0];
  const choose = (c: 0 | 1) => {
    setVariant(nextVariant(game, `${ev.id}:${c}`, versions(c).length));
    setChosen(c);
  };
  const current = beats[beat];
  // Effects of the chosen answer, read from the same pure rule the game applies afterwards (nothing is changed here).
  const effects = (() => {
    if (chosen === null) return [];
    const after = resolveEvent(game, chosen, variant, 1);
    const t2 = after.trainees.find((x) => x.id === ev.traineeId);
    const list: { key: "money" | "fame" | "fans" | "mood" | "energy"; delta: number }[] = [
      { key: "money", delta: after.money - game.money }, { key: "fame", delta: after.fame - game.fame }, { key: "fans", delta: after.fans - game.fans },
      { key: "mood", delta: t2 ? Math.round(t2.mood - t.mood) : 0 }, { key: "energy", delta: t2 ? Math.round(t2.energy - t.energy) : 0 },
    ];
    return list.filter((e) => e.delta !== 0);
  })();
  const stampText = chosen !== null ? text.choices[chosen].stamp : "";
  const ui = getFxUiCopy(locale);
  const EFFECT_ICON = { money: IconMoney, fame: IconFame, fans: IconFans, mood: IconMood, energy: IconEnergy } as const;
  const speakerLook = (who: Who) => (who === "t" ? t.look : who === "o" ? o?.look : who === "mentor" ? "mentor" : who === "rival" ? "rival" : null);
  const speakerName = (who: Who) => (who === "t" ? t.name : who === "o" ? o?.name : who === "mentor" ? copy.mentor : who === "rival" ? copy.rival : "");
  const [faceT, faceO = "normal"] = chosen === null ? FACE[ev.id as EventId].now : FACE[ev.id as EventId].after[chosen];
  const portraitCls = "aspect-[448/608] w-28 rounded-t-xl sm:w-40 [mask-image:linear-gradient(to_bottom,black_80%,transparent)]";

  const next = () => {
    if (beat + 1 < beats.length) setBeat(beat + 1);
    else if (chosen !== null) onChoose(chosen, variant, versions(chosen).length);
  };

  return (
    <ModalFrame label={text.title} testId="event-modal" data={{ "event-id": ev.id }} cardClass="w-full max-w-[50rem] max-h-full">
      <div className="relative flex max-h-full w-full flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
        <Backdrop id={isVanta ? "street" : "agency"} />
        <div className="relative z-10 flex min-h-0 flex-1 items-end gap-3 overflow-y-auto p-4 pt-10">
          <div className="flex shrink-0 items-end">
            {current ? (
              speakerLook(current[0]) ? (
                <m.div key={current[0]} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0, transition: { duration: DUR.panel, ease: EASE.out } }}>
                  <Portrait look={speakerLook(current[0])!} crop="full" className={portraitCls} title={speakerName(current[0])} expression={current[0] === "o" ? faceO : faceT} />
                </m.div>
              ) : null
            ) : (
              <m.div className="flex items-end" initial={{ opacity: 0, x: -32 }} animate={{ opacity: 1, x: 0, transition: { duration: DUR.panel * 1.4, ease: EASE.out, delay: 0.08 } }}>
                {isVanta ? <Portrait look="rival" crop="full" className={portraitCls} /> : null}
                <Portrait look={t.look} crop="full" className={portraitCls} title={t.name} expression={faceT} />
                {o ? <Portrait look={o.look} crop="full" className={`-ml-6 ${portraitCls}`} title={o.name} expression={faceO} /> : null}
              </m.div>
            )}
          </div>
          <div className="relative min-w-0 flex-1 rounded-2xl border border-white/15 bg-black/85 p-4">
            {chosen !== null ? (
              <div className="absolute -top-5 right-3 z-20 flex flex-col items-end gap-1" data-testid="event-stamp">
                <Stamp tone={chosen === 0 ? "hot" : "violet"}>{stampText}</Stamp>
                <div className="flex flex-wrap justify-end gap-1">
                  {effects.map((e, i) => { const I = EFFECT_ICON[e.key]; return (
                    <m.span key={e.key} title={ui.effects[e.key]} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.45 + i * 0.08, duration: DUR.panel, ease: EASE.out } }}
                      className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${e.delta > 0 ? "bg-emerald-500/20 text-emerald-200" : "bg-red-500/20 text-red-200"}`}>
                      <I size={14} duo={false} />{e.delta > 0 ? "+" : "−"}{e.key === "money" ? Math.abs(e.delta).toLocaleString(locale) : Math.abs(e.delta)}
                    </m.span>); })}
                </div>
              </div>
            ) : null}
            <p className="text-[0.65rem] font-bold uppercase tracking-widest text-[#ff7ab8]">{copy.eventTitle} · {text.title}</p>
            {current ? (
              <button type="button" data-testid="event-next" onClick={next} className="mt-1 block w-full text-left">
                {current[0] !== "narrator" ? <p className={`text-xs font-bold uppercase tracking-wider ${current[0] === "rival" ? "text-sky-300" : "text-violet-200"}`}>{speakerName(current[0])}</p> : null}
                <p className={`mt-0.5 text-base leading-relaxed ${current[0] === "narrator" ? "italic text-zinc-300" : "text-zinc-50"}`}>{current[1]}</p>
                <p className="mt-3 flex items-center justify-between text-xs text-zinc-400">
                  <span>{beat + 1}/{beats.length}</span>
                  <span className="rounded-full bg-violet-600 px-3 py-1 font-semibold text-white">{copy.next} ▸</span>
                </p>
              </button>
            ) : (
              <>
                <p className="mt-1 text-sm leading-relaxed text-zinc-200">{text.body}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <m.button type="button" data-testid="event-choice-a" onClick={() => choose(0)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.15, duration: DUR.panel, ease: EASE.out } }} whileTap={{ scale: 0.98 }}
                    className="rounded-xl border border-[#ff2e88]/70 bg-gradient-to-br from-[#ff2e88]/25 to-violet-600/30 p-3 text-left hover:from-[#ff2e88]/35 hover:to-violet-600/45">
                    <span className="block text-sm font-semibold">{text.choices[0].label}</span>
                    <span className="block text-xs text-zinc-200">{text.choices[0].hint}</span>
                  </m.button>
                  <m.button type="button" data-testid="event-choice-b" onClick={() => choose(1)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: DUR.panel, ease: EASE.out } }} whileTap={{ scale: 0.98 }}
                    className="rounded-xl border border-violet-300/40 bg-white/5 p-3 text-left hover:bg-white/10">
                    <span className="block text-sm font-semibold">{text.choices[1].label}</span>
                    <span className="block text-xs text-zinc-300">{text.choices[1].hint}</span>
                  </m.button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </ModalFrame>
  );
}
