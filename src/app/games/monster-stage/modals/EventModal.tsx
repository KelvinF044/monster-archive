import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "../backdrops";
import type { GameState } from "../engine";
import { getEventCopy, getFollowUps, type Who } from "../events-copy";
import { nextVariant, type EventId } from "../phase0";
import Portrait from "../portrait";
import type { Copy } from "../ui/shared";

/** A small story event with two choices, then a short follow-up scene. */
export default function EventModal({ game, copy, locale, onChoose }: { game: GameState; copy: Copy; locale: Locale; onChoose: (c: 0 | 1, variant: number, variants: number) => void }) {
  const [chosen, setChosen] = useState<0 | 1 | null>(null);
  const [variant, setVariant] = useState(0);
  const [beat, setBeat] = useState(0);
  const ev = game.event;
  const t = game.trainees.find((x) => x.id === ev?.traineeId);
  const o = game.trainees.find((x) => x.id === ev?.otherId);
  if (!ev || !t) return null;
  const text = getEventCopy(locale)[ev.id as EventId];
  const isVanta = ev.id === "vanta";
  const versions = (c: 0 | 1) => getFollowUps(locale, ev.id as EventId, c, t.name, o?.name ?? "");
  const beats = chosen === null ? [] : versions(chosen)[variant] ?? versions(chosen)[0];
  const choose = (c: 0 | 1) => {
    setVariant(nextVariant(game, `${ev.id}:${c}`, versions(c).length));
    setChosen(c);
  };
  const current = beats[beat];
  const speakerLook = (who: Who) => (who === "t" ? t.look : who === "o" ? o?.look : who === "mentor" ? "mentor" : who === "rival" ? "rival" : null);
  const speakerName = (who: Who) => (who === "t" ? t.name : who === "o" ? o?.name : who === "mentor" ? copy.mentor : who === "rival" ? copy.rival : "");
  const portraitCls = "aspect-[448/608] w-28 rounded-t-xl sm:w-40 [mask-image:linear-gradient(to_bottom,black_80%,transparent)]";

  const next = () => {
    if (beat + 1 < beats.length) setBeat(beat + 1);
    else if (chosen !== null) onChoose(chosen, variant, versions(chosen).length);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={text.title} data-testid="event-modal" data-event-id={ev.id}>
      <div className="relative flex max-h-full w-full max-w-[50rem] flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
        <Backdrop id={isVanta ? "street" : "agency"} />
        <div className="relative z-10 flex min-h-0 flex-1 items-end gap-3 overflow-y-auto p-4 pt-10">
          <div className="flex shrink-0 items-end">
            {current ? (
              speakerLook(current[0]) ? <Portrait key={current[0]} look={speakerLook(current[0])!} crop="full" className={`ms-fade ${portraitCls}`} title={speakerName(current[0])} /> : null
            ) : (
              <>
                {isVanta ? <Portrait look="rival" crop="full" className={portraitCls} /> : null}
                <Portrait look={t.look} crop="full" className={portraitCls} title={t.name} />
                {o ? <Portrait look={o.look} crop="full" className={`-ml-6 ${portraitCls}`} title={o.name} /> : null}
              </>
            )}
          </div>
          <div className="min-w-0 flex-1 rounded-2xl border border-white/15 bg-black/80 p-4 backdrop-blur">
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
                <p className="mt-1 text-sm leading-relaxed text-zinc-200">{text.body(t.name, o?.name ?? "")}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <button type="button" data-testid="event-choice-a" onClick={() => choose(0)} className="rounded-xl border border-violet-400/40 bg-violet-600/30 p-2.5 text-left hover:bg-violet-600/50">
                    <span className="block text-sm font-semibold">{text.a(t.name)}</span>
                    <span className="block text-[0.7rem] text-zinc-300">{text.ah}</span>
                  </button>
                  <button type="button" data-testid="event-choice-b" onClick={() => choose(1)} className="rounded-xl border border-white/15 bg-white/5 p-2.5 text-left hover:bg-white/10">
                    <span className="block text-sm font-semibold">{text.b}</span>
                    <span className="block text-[0.7rem] text-zinc-300">{text.bh}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
