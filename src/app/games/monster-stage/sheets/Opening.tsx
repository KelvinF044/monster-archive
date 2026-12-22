"use client";

import * as m from "motion/react-m";
import { useEffect, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { RoomArt } from "../agency/room-life";
import { getFacilitiesCopy } from "../content/facilities-copy";
import { dateOf, type GameState } from "../engine";
import { buildingOf, practiceRoom, textKey, type WorkId } from "../facilities";
import Confetti from "../fx/Confetti";
import Stamp from "../fx/Stamp";
import { SPRING } from "../motion-tokens";
import Portrait from "../portrait";
import { useSfx } from "../sfx/useSfx";
import type { Copy } from "../ui/shared";
import { WORK_PICTURE } from "./look";
import { castFor, spokenLines } from "./scene-lines";
import { getSheetCopy } from "./sheet-copy";
import SheetFrame, { LineBox } from "./SheetFrame";
import { roomLabel } from "./Works";

/** Opening day: the ribbon, the light, and the first words said in the new room. */
export default function Opening({ work, game, setGame, copy, locale }: { work: WorkId; game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale }) {
  const c = getFacilitiesCopy(locale).renovations, x = getSheetCopy(locale), text = c.rooms[textKey(work)];
  const { play } = useSfx();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const cast = castFor(game, work), label = roomLabel(work, copy);
  const lines = spokenLines(text.opening, cast, { room: label.toLowerCase() });
  const line = lines[step], last = step === lines.length - 1;
  const done = () => setGame({ ...game, building: { ...buildingOf(game), opening: null } });
  // The ribbon is cut by a tap, or by itself for whoever just watches.
  useEffect(() => {
    if (open) { play("fanfare"); return; }
    const t = window.setTimeout(() => setOpen(true), 1500);
    return () => window.clearTimeout(t);
  }, [open, play]);
  const next = () => { if (!open) setOpen(true); else if (last) done(); else setStep(step + 1); };
  const people = [cast.n, "mentor" as const, cast.o && cast.o !== cast.n ? cast.o : undefined];

  return (
    <SheetFrame id="opening" label={`${text.name}. ${c.done}`} onClose={done}>
      <div className="ms-stage-room absolute inset-0 overflow-hidden" data-testid="opening-room" data-room={work}>
        <div aria-hidden="true" className="ms-room-cover"><RoomArt room={WORK_PICTURE[work]} busy locked={false} month={dateOf(game.day).getUTCMonth()} /></div>
        <i aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_12%,rgba(255,232,170,0.5),transparent_75%)]" />
        <i aria-hidden="true" className={`ms-lights-on absolute inset-0 bg-[#0a0518] ${open ? "opacity-0" : "opacity-80"}`} />
        <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,4,20,0.85),transparent_45%,transparent_72%,rgba(8,4,20,0.6))]" />
      </div>
      <Bunting />
      {open ? <Confetti originY={40} /> : null}

      <div className="pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col items-center">
        <div className="px-4 pt-[7dvh] text-center lg:pt-[5dvh]">
          {open ? <Stamp tone="gold" delay={0.35} className="!bg-[#fff2a8] !text-3xl !text-[#8a4b00] lg:!text-5xl">{c.done}</Stamp> : null}
          <h2 className="mt-3 font-display font-normal text-4xl leading-none text-white [text-shadow:0_2px_10px_rgba(8,4,20,0.95),0_0_2px_#000] lg:text-6xl">{practiceRoom(work) ? label : text.name}</h2>
        </div>
        {/* Whoever speaks steps forward. */}
        <div className="flex min-h-0 w-full flex-1 items-end justify-center">
          {open ? people.map((p, i) => {
            if (!p) return null;
            const speaks = line.who === p, quiet = line.who === "narrator";
            return (
              <m.span key={i} initial={{ opacity: 0, y: 70 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.4 + i * 0.12 } }} className={`block h-[29dvh] lg:h-[52dvh] ${i ? "-ml-[17%] lg:-ml-10" : ""} ${speaks ? "z-[2]" : i === 1 ? "z-0" : "z-[1]"}`}>
                <span className={`block h-full origin-bottom transition-[transform,filter] duration-300 ${speaks ? "scale-[1.22] lg:scale-110" : quiet ? "" : "scale-[0.92] brightness-[0.72]"}`}>
                  <Portrait look={p === "mentor" ? "mentor" : p.look} crop="full" cutout title={p === "mentor" ? "Han Seol" : p.name} className="ms-live-idle h-full w-auto max-w-none !object-contain !object-bottom drop-shadow-[0_0_0.8rem_rgba(10,4,24,0.7)]" />
                </span>
              </m.span>
            );
          }) : null}
        </div>
      </div>

      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-20 overflow-hidden ${open ? "ms-ribbon-cut" : ""}`}>
        <i className="ms-ribbon left-[-1%]" data-side="l" /><i className="ms-ribbon right-[-1%]" data-side="r" />
        <i className={`absolute left-1/2 top-[44%] h-24 w-40 -translate-x-1/2 -translate-y-5 transition-opacity duration-200 ${open ? "opacity-0" : ""}`}>
          <svg viewBox="0 0 160 96" className="h-full w-full overflow-visible" stroke="#7d0a3c" strokeWidth="3" strokeLinejoin="round"><path d="M80 46C50 6 8 4 10 34S52 60 80 50ZM80 46C110 6 152 4 150 34S108 60 80 50Z" fill="#ff5fa2" /><path d="M74 52 52 94l16-6 8 8 8-40ZM86 52l22 42-16-6-8 8-8-40Z" fill="#e01f70" /><rect x="66" y="34" width="28" height="26" rx="8" fill="#ff8fc0" /></svg>
        </i>
      </div>

      <div className="relative z-30 shrink-0 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:mx-auto lg:w-full lg:max-w-[54rem] lg:pb-8">
        {open ? <LineBox line={line} step={step} total={lines.length} testId="opening-next" nextLabel={last ? c.visit : x.next} onNext={next} />
          : <button type="button" data-testid="opening-next" onClick={next} aria-label={x.next} className="ms-ready mx-auto flex h-14 items-center gap-2 rounded-full bg-white px-8 text-lg font-bold text-[#c2145f]"><Scissors />{x.next}</button>}
      </div>
      {open ? null : <button type="button" tabIndex={-1} aria-hidden="true" onClick={next} className="absolute inset-0 z-[25]" />}
    </SheetFrame>
  );
}

/** Little flags across the ceiling: somebody decorated for the day. */
function Bunting() {
  const flags = ["#ff5fa2", "#ffd21f", "#5fd4ff", "#b394ff", "#7ee787"];
  return (
    <svg viewBox="0 0 400 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[9dvh] w-full lg:h-[13dvh]">
      <path d="M-10 2Q100 52 200 12T410 4" fill="none" stroke="#fff6e6" strokeWidth="1.6" />
      {Array.from({ length: 17 }, (_, i) => {
        const x = 6 + i * 24, k = x < 200 ? x / 200 : (x - 200) / 200, y = x < 200 ? 5 + Math.sin(k * Math.PI) * 22 + k * 7 : 12 + Math.sin(k * Math.PI) * -7 - k * 6;
        return <path key={i} d={`M${x - 8} ${y - 1}h16l-8 17Z`} fill={flags[i % flags.length]} stroke="#1d1030" strokeOpacity="0.25" />;
      })}
    </svg>
  );
}

function Scissors() {
  return <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.8" /><circle cx="6" cy="18" r="2.8" /><path d="M8.3 7.7 20 17M8.3 16.3 20 7" /></svg>;
}
