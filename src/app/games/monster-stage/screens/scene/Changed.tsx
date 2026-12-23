import * as m from "motion/react-m";
import type { CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../../content/p5-copy";
import { getCopy } from "../../copy";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { IconEnergy, IconMood } from "../../icons";
import { SPRING } from "../../motion-tokens";
import { shortName } from "../../phone";
import { Bust } from "./body";
import { GainChip, moved, type Gain } from "./gains";

/** After the follow-up: what the answer left behind, chip by chip, and the mood and energy of each one moving. */
export default function Changed({ before, after, gains, chosen, hint, locale }: { before: GameState; after: GameState; gains: Gain[]; chosen?: string; /** The words of the button, when no number says it. */ hint?: string; locale: Locale }) {
  const c = getP5Copy(locale), attrs = getCopy(locale).attrs, list = moved(before, after).filter((v) => v.mood[0] !== v.mood[1] || v.energy[0] !== v.energy[1] || v.attr);
  return (
    <m.div initial={{ opacity: 0, y: 50, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.modal }} className="relative mx-auto w-full max-w-[64rem] rounded-[1.4rem] border-[3px] border-[#160c28] bg-[linear-gradient(#fffaf2,#ffe9f2)] px-4 pb-4 pt-8 text-[#26123d] shadow-[0_6px_0_#160c28,0_18px_50px_rgba(5,0,20,0.6)] lg:rounded-[2rem] lg:border-4 lg:px-10 lg:pb-9 lg:pt-14">
      <h2 className="absolute -top-6 left-1/2 w-max -translate-x-1/2 -rotate-1 rounded-xl border-[3px] border-[#160c28] bg-[#ffe27a] px-5 py-1 font-display text-2xl font-normal tracking-wide shadow-[0_4px_0_#160c28] lg:-top-9 lg:px-9 lg:py-2 lg:text-[2.6rem]">{c.scene.changed}</h2>
      {chosen ? <p className="mb-2.5 text-center text-sm font-bold text-[#5b4570] lg:mb-5 lg:text-xl">{c.diary.chose}: <b className="text-[#b3125f]">{chosen}</b></p> : null}
      {!gains.length && hint ? <p className="mx-auto max-w-[44ch] text-center text-base font-semibold leading-snug lg:text-2xl">{hint}</p> : null}
      <ul className="flex flex-wrap justify-center gap-1.5 lg:gap-3">
        {gains.map((g, i) => <m.li key={g.key} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1, transition: { ...SPRING.pop, delay: 0.25 + i * 0.14 } }}><GainChip gain={g} locale={locale} big /></m.li>)}
      </ul>
      {list.length ? (
        <ul className="mt-4 flex flex-wrap justify-center gap-2 lg:mt-8 lg:gap-4">
          {list.map(({ t, mood, energy, attr }, i) => (
            <m.li key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.45 + i * 0.05 } }} className="flex w-[calc(50%-0.25rem)] items-center gap-1.5 rounded-2xl border-[3px] border-[#160c28] bg-white p-1.5 sm:w-[11.5rem] lg:w-[17rem] lg:gap-3 lg:p-2.5">
              <Bust body={{ key: t.id, name: t.name, tag: "", face: faceOf(t.look) }} expression={mood[1] + energy[1] >= mood[0] + energy[0] ? "happy" : energy[1] < energy[0] ? "tired" : "sad"} className="h-12 w-11 shrink-0 rounded-xl bg-[linear-gradient(#ffd3e6,#cdb8ff)] lg:h-[4.6rem] lg:w-[4.2rem]" />
              <span className="min-w-0 flex-1">
                <b className="block truncate text-[0.82rem] leading-tight lg:text-lg">{shortName(t.name)}</b>
                <Bar Icon={IconMood} from={mood[0]} to={mood[1]} tone="#e01b74" i={i} />
                <Bar Icon={IconEnergy} from={energy[0]} to={energy[1]} tone="#0f9d63" i={i} />
                {attr ? <span className={`mt-0.5 block text-[0.7rem] font-extrabold leading-none lg:text-base ${attr.n > 0 ? "text-[#0b6b3a]" : "text-[#a01020]"}`}>{attrs[attr.a]} {attr.n > 0 ? "+" : "−"}{Math.abs(attr.n).toLocaleString(locale)}</span> : null}
              </span>
            </m.li>
          ))}
        </ul>
      ) : null}
    </m.div>
  );
}

function Bar({ Icon, from, to, tone, i }: { Icon: typeof IconMood; from: number; to: number; tone: string; i: number }) {
  const low = Math.min(from, to), diff = Math.round(to - from);
  return (
    <span className="mt-0.5 flex items-center gap-1 lg:mt-1">
      <Icon size="0.9em" duo={false} className="shrink-0 text-[0.85rem] lg:text-lg" style={{ color: tone } as CSSProperties} />
      <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#26123d]/15 lg:h-2.5">
        <i className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${low}%`, background: tone }} />
        <m.i className="absolute inset-y-0 origin-left" initial={{ scaleX: diff > 0 ? 0 : 1 }} animate={{ scaleX: 1, transition: { delay: 0.8 + i * 0.06, duration: 0.6 } }} style={{ left: `${low}%`, width: `${Math.abs(to - from)}%`, background: diff > 0 ? "#37d67a" : "#ff8a80" }} />
      </span>
      <b className={`w-7 text-right text-[0.7rem] leading-none tabular-nums lg:w-10 lg:text-base ${diff > 0 ? "text-[#0b6b3a]" : diff < 0 ? "text-[#a01020]" : "text-[#5b4570]"}`}>{diff > 0 ? `+${diff}` : diff < 0 ? `−${-diff}` : "0"}</b>
    </span>
  );
}
