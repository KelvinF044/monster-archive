"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";

import type { Locale } from "@/lib/i18n/config";

import { placeOf } from "../../agency/place-of";
import { getP3Copy } from "../../content/p3-copy";
import type { GameState, Trainee } from "../../engine";
import { expressionOf } from "../../expressions";
import { FACE_BOX } from "../../face-box";
import { IconEnergy, IconMood, type IconComponent } from "../../icons";
import MoodMarks from "../../mood-marks";
import { DUR, EASE } from "../../motion-tokens";
import { chatList, GROUP_CHAT } from "../../phone";
import Portrait, { faceOf } from "../../portrait";
import { givenName } from "../../stage/cast";
import { getP3ExtraCopy } from "../p3-extra-copy";
import { contactOf, lookOf } from "./data";

/**
 * Computers only: who is on the other side, by the window of the office, with her face of today. In the group
 * chat they are all there and whoever speaks comes to the light.
 */
export default function Beside({ game, locale, chat, speaker, open }: { game: GameState; locale: Locale; chat: string | null; speaker: string | null; open: boolean }) {
  const c = getP3Copy(locale), x = getP3ExtraCopy(locale), waiting = chatList(game).filter((v) => v.unread).length;
  const who = chat && chat !== GROUP_CHAT ? contactOf(game, chat) : null;
  return (
    <div className="pointer-events-none relative hidden min-w-0 flex-1 self-stretch [container-type:size] lg:block" aria-hidden={false}>
      <AnimatePresence mode="popLayout" initial={false}>
        <m.div key={who ? who.key : "all"} className="absolute inset-0" initial={{ opacity: 0, x: -36 }} animate={{ opacity: 1, x: 0, transition: { duration: DUR.panel * 1.3, ease: EASE.out } }} exit={{ opacity: 0, x: -20, transition: { duration: DUR.exit, ease: EASE.in } }}>
          {who ? <One t={who.trainee} face={who.face} name={who.name} gone={who.gone} busy={speaker === who.key} /> : <Group list={game.trainees} speaker={speaker} />}
        </m.div>
      </AnimatePresence>
      <div className="absolute bottom-[7%] left-[4%] z-20 w-[min(23rem,60%)] rounded-[1.6rem] border-2 border-white/70 bg-[#1b0f2c]/90 p-4 shadow-[0_1rem_2.4rem_rgba(4,0,16,0.7)] lg:p-5">
        {who ? (
          <>
            <p className="font-display text-3xl font-normal leading-tight text-white">{who.name}</p>
            {who.trainee ? (
              <>
                <p className="mt-0.5 text-sm font-semibold" style={{ color: who.colour }}>{x.mood[who.expression]}<span className="font-medium text-zinc-300"> · {x.phone.now}: {x.phone.place[placeOf(who.trainee, game.building)]}</span></p>
                <Bar Icon={IconEnergy} label={getLabel(locale).energy} value={who.trainee.energy} colour="#4fe0a6" />
                <Bar Icon={IconMood} label={getLabel(locale).mood} value={who.trainee.mood} colour="#6cc1ff" />
              </>
            ) : <p className="mt-1 text-sm text-zinc-300">{c.phone.gone(who.name)}</p>}
          </>
        ) : (
          <>
            <p className="font-display text-3xl font-normal leading-tight text-white">{open ? c.phone.group : game.agencyName}</p>
            <p className="mt-1 text-sm text-zinc-200">{open ? c.phone.groupSub(game.trainees.length) : waiting ? x.phone.waiting(waiting) : chatList(game).length ? x.phone.calm : c.phone.emptyHint}</p>
          </>
        )}
      </div>
    </div>
  );
}

const getLabel = (locale: Locale) => (locale === "pt-BR" ? { energy: "Energia", mood: "Humor" } : { energy: "Energy", mood: "Mood" });

function Bar({ Icon, label, value, colour }: { Icon: IconComponent; label: string; value: number; colour: string }) {
  return (
    <p className="mt-2 flex items-center gap-2 text-sm">
      <Icon size={20} style={{ color: colour }} /><span className="w-[4.2rem] text-zinc-200">{label}</span>
      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/15"><i className="block h-full origin-left rounded-full transition-transform duration-500 motion-reduce:transition-none" style={{ background: colour, transform: `scaleX(${value / 100})` }} /></span>
      <b className="w-8 text-right tabular-nums text-white">{Math.round(value)}</b>
    </p>
  );
}

/** Head size in cqh for a face: small and large framings come out the same. */
const fit = (face: number, half: number) => { const [fx, fy, chin] = FACE_BOX[face], s = half / (chin - fy); return { width: `${448 * s}cqh`, height: `${608 * s}cqh`, fx: fx * s, fy: fy * s }; };

function One({ t, face, name, gone, busy }: { t: Trainee | null; face: number; name: string; gone: boolean; busy: boolean }) {
  // As big as the window lets her be, but never with the picture ending over the desk.
  const [, fy, chin] = FACE_BOX[face], half = Math.max(12.5, (68 * (chin - fy)) / (608 - fy)), box = fit(face, Math.min(17.5, half));
  const look = t?.look ?? lookOf(face), expression = t ? expressionOf(t) : "normal";
  return (
    <span className={`absolute left-[54%] ${gone ? "opacity-55 grayscale" : ""}`} style={{ width: box.width, height: box.height, marginLeft: `-${box.fx}cqh`, bottom: 0 }}>
      <span className="ms-live-idle relative block h-full w-full" style={busy ? { animationPlayState: "running" } : undefined}>
        <Portrait look={look} title={name} crop="full" cutout expression={expression} className="ms-beside h-full w-full" />
        {gone ? null : <MoodMarks key={expression} look={look} expression={expression} />}
      </span>
    </span>
  );
}

/** Everybody, in two rows, the front one lower and nearer. The pictures end behind the desk. */
function Group({ list, speaker }: { list: Trainee[]; speaker: string | null }) {
  const people = list.slice(0, 10), front = people.length > 4 ? Math.ceil(people.length / 2) : people.length, big = people.length > 8 ? 0.76 : people.length > 6 ? 0.86 : 1;
  return (
    <>
      {people.map((t, i) => {
        const back = i >= front, row = back ? people.length - front : front, k = back ? i - front : i, gap = 86 / Math.max(row, 2.4);
        const box = fit(faceOf(t.look), (back ? 8.2 : 10.4) * big), on = speaker === t.id;
        return (
          <span key={t.id} data-speaks={on || undefined} className="absolute transition-[filter,translate] duration-300 motion-reduce:transition-none" style={{ width: box.width, height: box.height, left: `calc(${50 + (k - (row - 1) / 2) * gap}% - ${box.fx}cqh)`, top: `calc(${back ? 34 : 60}cqh - ${box.fy}cqh)`, zIndex: (back ? 0 : 10) + (on ? 5 : k % 2), translate: on ? "0 -2.5cqh" : "0 0", filter: speaker && !on ? "brightness(0.62)" : "none" }}>
            <span className="ms-live-idle block h-full w-full" style={{ animationDelay: `${-i * 1.7}s` }}>
              <Portrait look={t.look} title={givenName(t)} crop="full" cutout expression={expressionOf(t)} className="ms-beside-row h-full w-full" />
            </span>
          </span>
        );
      })}
    </>
  );
}
