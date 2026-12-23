import * as m from "motion/react-m";
import type { CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP5Copy } from "../../content/p5-copy";
import type { SceneText } from "../../content/phase1-scenes";
import type { GameState } from "../../engine";
import { EASE, SPRING } from "../../motion-tokens";
import type { SceneNow } from "../../plot";
import { BodyArt, type Body, type Roll } from "./body";
import { faceFor } from "./faces";
import { GainChip, sceneGains } from "./gains";
import { bgOf } from "./stage";

/** The two answers: a painted card each, with where it leads, who will be there and what it gives and takes. */
export default function Choices({ game, now, text, roll, locale, onPick }: { game: GameState; now: SceneNow; text: SceneText; roll: Roll; locale: Locale; onPick: (choice: 0 | 1) => void }) {
  return (
    <div className="mx-auto grid w-full max-w-[74rem] gap-3 sm:grid-cols-2 lg:gap-7">
      {text.choices!.map((o, k) => <Answer key={o.label} game={game} now={now} choice={k as 0 | 1} label={o.label} hint={o.hint} people={peopleOf(o.after[0], roll)} locale={locale} onPick={onPick} />)}
    </div>
  );
}

const peopleOf = (lines: SceneText["lines"], roll: Roll): Body[] => {
  const list: Body[] = [];
  for (const [who] of lines) { const b = roll.of(who); if (b && !list.some((x) => x.key === b.key)) list.push(b); }
  if (!list.some((b) => b.face !== undefined)) { const t = roll.of("t"); if (t) list.push(t); }
  return list.slice(0, 2);
};

function Answer({ game, now, choice, label, hint, people, locale, onPick }: { game: GameState; now: SceneNow; choice: 0 | 1; label: string; hint: string; people: Body[]; locale: Locale; onPick: (choice: 0 | 1) => void }) {
  const { gains } = sceneGains(game, now, choice, undefined, locale), bg = bgOf(now.id, 0, choice);
  const good = gains.filter((g) => g.good), bad = gains.filter((g) => !g.good);
  return (
    <m.button type="button" data-testid={`p1-choice-${choice}`} onClick={() => onPick(choice)}
      initial={{ opacity: 0, y: 40, rotate: choice ? 2 : -2 }} animate={{ opacity: 1, y: 0, rotate: 0, transition: { duration: 0.45, ease: EASE.out, delay: 0.1 + choice * 0.12 } }} whileHover={{ y: -6 }} whileTap={{ scale: 0.98, transition: SPRING.pop }}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-[1.4rem] border-[3px] border-[#160c28] bg-[linear-gradient(#fffaf2,#ffeef4)] text-left text-[#26123d] shadow-[0_6px_0_#160c28,0_18px_40px_rgba(5,0,20,0.55)] outline-offset-4 focus-visible:outline-4 focus-visible:outline-[#ffe27a] lg:rounded-[2rem] lg:border-4">
      <span aria-hidden="true" className="relative block h-[5.6rem] w-full shrink-0 overflow-hidden border-b-[3px] border-[#160c28] [container-type:size] sm:h-[clamp(8rem,27dvh,18rem)] lg:border-b-4">
        <i className="absolute inset-[-4%] bg-cover bg-[center_45%] transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url(/games/monster-stage/bg/${bg}.webp)` }} />
        <i className={`absolute inset-0 ${choice ? "bg-[linear-gradient(200deg,transparent_40%,rgba(48,16,120,0.6))]" : "bg-[linear-gradient(160deg,transparent_40%,rgba(200,20,100,0.5))]"}`} />
        {people.map((b, i) => (
          <span key={b.key} className="absolute" style={{ "--h": "31cqh", left: `${people.length === 1 ? 74 : 56 + i * 27}%`, top: "50cqh" } as CSSProperties}><BodyArt body={b} expression={faceFor(now.id, choice, "", false, b.key === now.t?.id ? 0 : 1)} /></span>
        ))}
        <span className={`absolute left-2.5 top-2.5 grid h-9 w-9 -rotate-6 place-items-center rounded-xl border-[3px] border-[#160c28] font-display text-xl font-normal text-white lg:left-4 lg:top-4 lg:h-14 lg:w-14 lg:rounded-2xl lg:text-3xl ${choice ? "bg-[#6d3df0]" : "bg-[#e01b74]"}`}>{choice ? "B" : "A"}</span>
      </span>
      <span className="flex flex-1 flex-col gap-1.5 px-3.5 pb-3 pt-2 lg:gap-3 lg:px-7 lg:pb-6 lg:pt-5">
        <b className="font-display text-[1.45rem] font-normal leading-[1.08] tracking-wide lg:text-[2.3rem]">{label}</b>
        <span className="flex flex-wrap gap-1 lg:gap-2">{[...good, ...bad].map((g) => <GainChip key={g.key} gain={g} locale={locale} />)}</span>
        <span className="text-[0.8rem] font-semibold leading-snug text-[#5b4570] lg:text-[1.12rem]">{hint}</span>
      </span>
    </m.button>
  );
}

/** The answer already given, when the scene is read again in the diary. */
export function Chosen({ now, label, hint, choice, locale }: { now: SceneNow; label: string; hint: string; choice: 0 | 1; locale: Locale }) {
  const c = getP5Copy(locale).diary;
  return (
    <div className="ms-rise mx-auto w-full max-w-[40rem] overflow-hidden rounded-[1.4rem] border-[3px] border-[#160c28] bg-[linear-gradient(#fffaf2,#ffeef4)] text-[#26123d] shadow-[0_6px_0_#160c28] lg:border-4">
      <i aria-hidden="true" className="block h-28 border-b-[3px] border-[#160c28] bg-cover bg-center lg:h-52 lg:border-b-4" style={{ backgroundImage: `url(/games/monster-stage/bg/${bgOf(now.id, 0, choice)}.webp)` }} />
      <div className="px-5 pb-5 pt-3 lg:px-8 lg:pb-7"><p className="text-sm font-extrabold uppercase tracking-wider text-[#b3125f] lg:text-lg">{c.chose}</p><p className="font-display text-3xl font-normal leading-tight lg:text-[2.6rem]">{label}</p><p className="mt-1 text-sm font-semibold text-[#5b4570] lg:text-xl">{hint}</p></div>
    </div>
  );
}
