"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { ANY_LIGHT, Fans } from "../agency/fans";
import { getFeedbackCopy } from "../content/feedback-copy";
import type { GameState, Look } from "../engine";
import type { Expression } from "../expressions";
import { FUN, LEVELS, LOVED, NOTE_MAX, TROUBLE, opinionReady, opinionText, type Loved, type Opinion } from "../feedback";
import Confetti from "../fx/Confetti";
import { IconCheck, IconCopy, IconPhone } from "../icons";
import { SPRING } from "../motion-tokens";
import Portrait, { MENTOR_LOOK } from "../portrait";
import { fanTones } from "../road";
import Place from "../screens/scene/Place";
import { useSfx } from "../sfx/useSfx";
import SheetFrame, { MentorSays, SheetHead } from "./SheetFrame";

/** The girls of the agency answer with their faces, from "not for me" to "can't stop". */
const FACES: Expression[] = ["sad", "tired", "normal", "happy", "excited"];
const TONE = ["#64748b", "#0e7490", "#7c3aed", "#d81b78", "#b45309"];
const PICTURE: Record<Loved, string> = { stage: "bg/showcase", girls: "rooms/practice", stories: "bg/river", agency: "rooms/cafe", road: "rooms/studio", look: "rooms/street-night" };

/** The opinion of whoever is testing the game (package P6), written as a letter while they tap. Only a text: see feedback.ts. */
export default function Feedback({ game, locale, onClose }: { game: GameState; locale: Locale; onClose: () => void }) {
  const c = getFeedbackCopy(locale), { play } = useSfx();
  const [o, setO] = useState<Opinion>({ loved: [], text: "" }), [sent, setSent] = useState<"idle" | "copied" | "failed">("idle");
  const letter = useRef<HTMLTextAreaElement>(null);
  const set = (more: Partial<Opinion>) => { play("tick"); setO((now) => ({ ...now, ...more })); setSent("idle"); };
  const ready = opinionReady(o);
  const text = () => {
    const w = window.innerWidth, h = window.innerHeight;
    return opinionText(o, game, `${window.matchMedia("(pointer: coarse)").matches ? c.report.phone : c.report.computer}, ${w}×${h}`, locale);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(text()); setSent("copied"); play("hire"); }
    catch { setSent("failed"); letter.current?.focus(); letter.current?.select(); }
  };
  const share = async () => {
    try { await navigator.share({ text: text() }); setSent("copied"); play("hire"); } catch { /* closed without sending: nothing to say */ }
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const face = (i: number): Look => game.trainees[i % Math.max(1, game.trainees.length)]?.look ?? { ...MENTOR_LOOK, face: i * 5 };
  const chip = (on: boolean) => `min-h-11 rounded-full border-[3px] px-1.5 text-[0.88rem] font-bold leading-tight outline-offset-2 transition-transform focus-visible:outline-[3px] focus-visible:outline-white lg:text-base ${on ? "-translate-y-0.5 border-[#ffe27a] bg-[#d81b78] text-white shadow-[0_3px_0_#160c28]" : "border-white/25 bg-[#160a2c]/85 text-white hover:border-white/70"}`;

  return (
    <SheetFrame id="feedback" label={c.title} onClose={onClose}>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <Place id="showcase" air={["night"]} />
        <i className="absolute inset-0 bg-[linear-gradient(rgba(18,6,40,0.72),rgba(28,8,56,0.5)_40%,rgba(14,4,30,0.88))]" />
        {[0, 1, 2, 3].map((i) => <i key={i} className="ms-beam absolute -top-[6%] h-[120%] w-[24%] origin-top [clip-path:polygon(45%_0,55%_0,100%_100%,0_100%)]" style={{ left: `${2 + i * 25}%`, background: `linear-gradient(${(fanTones(game) ?? ANY_LIGHT)[i % 3]}44, transparent 80%)`, animationDelay: `${-i * 2.3}s` } as CSSProperties} />)}
        <Fans step={3} tones={fanTones(game) ?? ANY_LIGHT} size="clamp(2rem, 4vw, 4.4rem)" />
      </div>
      {sent === "copied" ? <Confetti originY={50} /> : null}
      <SheetHead title={c.title} hint={c.hint} onClose={onClose} />

      <div className="relative z-10 mx-auto min-h-0 w-full max-w-[90rem] flex-1 overflow-y-auto overflow-x-hidden px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:pt-4">
        <div className="grid content-start gap-4 lg:gap-5 short:gap-3">
          <Ask title={c.fun.ask}>
            <div className="grid grid-cols-5 gap-1.5 lg:gap-3">
              {FUN.map((n, i) => {
                const on = o.fun === n;
                return (
                  <button key={n} type="button" data-testid={`feedback-fun-${n}`} aria-pressed={on} onClick={() => set({ fun: on ? undefined : n })} className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border-[3px] text-center outline-offset-2 transition-transform focus-visible:outline-[3px] focus-visible:outline-white ${on ? "-translate-y-1 border-[#ffe27a] shadow-[0_0_1.4rem_rgba(255,226,122,0.6)]" : "border-[#160c28] hover:-translate-y-0.5"}`} style={{ background: TONE[i] }}>
                    <Portrait look={face(i)} expression={FACES[i]} className={`h-16 w-full lg:h-28 short:h-20 ${on || !o.fun ? "" : "brightness-75"}`} />
                    <span className="grid min-h-10 flex-1 place-items-center px-0.5 py-1 text-[0.72rem] font-extrabold leading-[1.1] text-white lg:text-[0.95rem]">{c.fun.options[i]}</span>
                  </button>
                );
              })}
            </div>
          </Ask>
          <div className="grid gap-4 xl:grid-cols-2 short:gap-3">
            <Ask title={c.level.ask}><div className="grid grid-cols-3 gap-2">{LEVELS.map((l) => <button key={l} type="button" data-testid={`feedback-level-${l}`} aria-pressed={o.level === l} onClick={() => set({ level: o.level === l ? undefined : l })} className={chip(o.level === l)}>{c.level.options[l]}</button>)}</div></Ask>
            <Ask title={c.trouble.ask}><div className="grid grid-cols-3 gap-2">{TROUBLE.map((l) => <button key={l} type="button" data-testid={`feedback-trouble-${l}`} aria-pressed={o.trouble === l} onClick={() => set({ trouble: o.trouble === l ? undefined : l })} className={chip(o.trouble === l)}>{c.trouble.options[l]}</button>)}</div></Ask>
          </div>
          <Ask title={c.loved.ask}>
            <div className="grid grid-cols-3 gap-2 lg:gap-3">
              {LOVED.map((l) => {
                const on = o.loved.includes(l);
                return (
                  <button key={l} type="button" data-testid={`feedback-loved-${l}`} aria-pressed={on} onClick={() => set({ loved: on ? o.loved.filter((k) => k !== l) : [...o.loved, l] })} className={`relative h-20 overflow-hidden rounded-2xl border-[3px] bg-cover bg-center outline-offset-2 transition-transform focus-visible:outline-[3px] focus-visible:outline-white lg:h-24 short:h-16 ${on ? "-translate-y-0.5 border-[#ffe27a]" : "border-[#160c28] hover:-translate-y-0.5"}`} style={{ backgroundImage: `linear-gradient(to top, rgba(12,4,28,0.92), rgba(12,4,28,0.1)), url(/games/monster-stage/${PICTURE[l]}.webp)` }}>
                    <span className="absolute inset-x-1.5 bottom-1.5 text-[0.85rem] font-bold leading-tight text-white lg:text-base">{c.loved.options[l]}</span>
                    <AnimatePresence>{on ? <m.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0, transition: SPRING.pop }} exit={{ scale: 0 }} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-[#ffe27a] text-[#26123d]"><IconCheck size={18} strokeWidth={3} /></m.span> : null}</AnimatePresence>
                  </button>
                );
              })}
            </div>
          </Ask>
        </div>

        <div className="mt-5 grid content-start gap-4 lg:mt-0 short:gap-3">
          <Ask title={c.text.ask} htmlFor="feedback-note">
            <textarea id="feedback-note" data-testid="feedback-note" value={o.text} maxLength={NOTE_MAX} rows={3} onChange={(e) => { const { value } = e.target; setO((now) => ({ ...now, text: value })); setSent("idle"); }} placeholder={o.trouble === "frozen" || o.trouble === "odd" ? c.text.tell : c.text.placeholder}
              className="w-full resize-none rounded-2xl border-[3px] border-[#160c28] bg-white px-4 py-3 text-base text-[#26123d] outline-offset-2 placeholder:text-[#6b5b86] focus-visible:outline-[3px] focus-visible:outline-[#ffe27a] short:h-20" />
          </Ask>
          {/* The letter that leaves the agency. */}
          <m.div initial={{ rotate: 0, y: 30, opacity: 0 }} animate={{ rotate: 0.8, y: 0, opacity: 1, transition: { ...SPRING.modal, delay: 0.15 } }} className="relative rounded-xl border-[3px] border-[#160c28] bg-[#fffaf2] p-3.5 pt-5 text-[#26123d] shadow-[0_0.9rem_2rem_rgba(0,0,0,0.55)] lg:p-5">
            <i aria-hidden="true" className="absolute -top-3.5 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-3 bg-[#ff9cc8]/90 shadow" />
            {ready ? <textarea ref={letter} readOnly data-testid="feedback-letter" aria-label={c.title} value={text()} rows={7} className="block w-full resize-none bg-[repeating-linear-gradient(transparent_0_1.55rem,rgba(124,58,237,0.18)_1.55rem_1.6rem)] text-[0.95rem] font-medium leading-[1.6rem] outline-none short:h-[8.2rem]" />
              : <p className="grid min-h-[7rem] place-items-center px-6 text-center text-base font-semibold text-[#5b4a78]">{c.empty}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {canShare ? <button type="button" data-testid="feedback-share" disabled={!ready} onClick={() => void share()} className="flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border-[3px] border-[#160c28] bg-[#d81b78] px-4 font-extrabold text-white shadow-[0_3px_0_#160c28] enabled:hover:-translate-y-0.5 disabled:opacity-45"><IconPhone size={20} />{c.share}</button> : null}
              <button type="button" data-testid="feedback-copy" disabled={!ready} onClick={() => void copy()} className="flex min-h-12 flex-[1.4] items-center justify-center gap-2 whitespace-nowrap rounded-full border-[3px] border-[#160c28] bg-[#ffe27a] px-4 font-extrabold text-[#26123d] shadow-[0_3px_0_#160c28] enabled:hover:-translate-y-0.5 disabled:opacity-45">{sent === "copied" ? <IconCheck size={20} strokeWidth={3} /> : <IconCopy size={20} />}{sent === "copied" ? c.copied : c.copy}</button>
            </div>
            <p role="status" className={`text-[0.92rem] font-bold leading-snug ${sent === "failed" ? "mt-2 text-[#a3123f]" : "sr-only"}`}>{sent === "failed" ? c.failed : sent === "copied" ? c.copied : ""}</p>
            <p className="mt-2.5 text-[0.82rem] leading-snug text-[#5b4a78]">{c.privacy}</p>
          </m.div>
          <MentorSays className="[&_div]:text-[0.92rem]">{sent === "copied" ? c.thanks : c.says}</MentorSays>
        </div>
      </div>
    </SheetFrame>
  );
}

function Ask({ title, htmlFor, children }: { title: string; htmlFor?: string; children: ReactNode }) {
  const cls = "mb-2 block font-display text-xl font-normal leading-none text-white [text-shadow:0_2px_5px_#000] lg:text-[1.6rem] short:mb-1.5 short:text-[1.35rem]";
  return htmlFor ? <div><label htmlFor={htmlFor} className={cls}>{title}</label>{children}</div> : <fieldset className="min-w-0"><legend className={cls}>{title}</legend>{children}</fieldset>;
}
