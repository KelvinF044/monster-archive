"use client";

import * as m from "motion/react-m";
import { useState, type CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { RoomArt } from "../agency/room-life";
import { getFacilitiesCopy, STAFF_CANDIDATES } from "../content/facilities-copy";
import type { SceneLine } from "../content/phase1-scenes";
import { fillPoach, getPoachCopy, POACH_CHOICES, type PoachChoice, type PoachResult } from "../content/staff-poach";
import { formatWon } from "../copy";
import { dateOf, type GameState } from "../engine";
import { answerPoach, POACH, poachBlocked, raisedSalary, talkChance, type StaffMember } from "../facilities";
import Confetti from "../fx/Confetti";
import Stamp from "../fx/Stamp";
import { IconClipboard, IconHeart, IconMoney, IconVan, type IconComponent } from "../icons";
import { EASE, SPRING } from "../motion-tokens";
import { nextVariant, markVariant } from "../phase0";
import Portrait from "../portrait";
import { useSfx } from "../sfx/useSfx";
import type { Copy } from "../ui/shared";
import type { SpokenLine } from "./scene-lines";
import SheetFrame, { CashChip, LineBox } from "./SheetFrame";
import StaffPortrait from "./StaffPortrait";
import { getSheetCopy } from "./sheet-copy";

const LOOK: Record<PoachChoice, { colour: string; ink: string; Icon: IconComponent }> = {
  raise: { colour: "#8ff0b8", ink: "#0d4a2b", Icon: IconClipboard },
  bonus: { colour: "#ffd873", ink: "#6b3f00", Icon: IconMoney },
  talk: { colour: "#ffb0d2", ink: "#8a0f49", Icon: IconHeart },
  letGo: { colour: "#a9cdff", ink: "#12386f", Icon: IconVan },
};

type Answer = { state: GameState; result: PoachResult; lines: SceneLine[] };
/** Where the person of the team stands: in the middle, nearer Han Seol or nearer Baek Jinho. */
type Side = "middle" | "us" | "vanta";
const SHIFT: Record<Side, string> = { middle: "0cqw", us: "9cqw", vanta: "-9cqw" };

/**
 * Baek Jinho wants someone of the team (game.poach). The office is split in two lights, Vanta's cold
 * one and ours, and the answer decides which one wins. The clock waits: the choice is saved at the
 * end of the scene, so a reload in the middle asks again.
 */
export default function Poach({ person, game, setGame, copy, locale }: { person: StaffMember; game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale }) {
  const c = getPoachCopy(locale), x = getSheetCopy(locale);
  const { play } = useSfx();
  const name = STAFF_CANDIDATES[person.id].name;
  const extra = raisedSalary(person) - person.salary;
  const won = (n: number) => formatWon(n, locale);
  const text = (s: string) => fillPoach(s, { name, salary: won(person.salary), extra: won(extra), fame: POACH.fame });
  const [start] = useState(() => nextVariant(game, "poach", c.openings.length));
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);

  const intro: SceneLine[] = [...c.openings[start], ["staff", c.personal[person.id]]];
  const lines = answer?.lines ?? intro;
  const choosing = !answer && step >= intro.length;
  const line: SpokenLine | null = choosing ? null : spoken(lines[step]);
  function spoken([who, said]: SceneLine): SpokenLine {
    if (who === "mentor") return { who, name: "Han Seol", text: text(said) };
    if (who === "rival") return { who, name: `${copy.rival} · Vanta`, text: text(said) };
    return who === "staff" ? { who, name, text: text(said) } : { who: "narrator", name: "", text: text(said) };
  }

  const choose = (choice: PoachChoice) => {
    if (poachBlocked(game, choice)) return;
    const { state, outcome } = answerPoach(game, choice);
    const result: PoachResult = choice === "talk" ? (outcome === "stays" ? "talkStays" : "talkLeaves") : choice;
    const key = `poach:${result}`, version = nextVariant(game, key, c.after[result].length);
    const bye: SceneLine[] = outcome === "leaves" ? [["staff", getFacilitiesCopy(locale).staff.people[person.id].bye]] : [];
    setAnswer({ state: markVariant(markVariant(state, "poach", start, c.openings.length), key, version, c.after[result].length), result, lines: [...c.after[result][version], ...bye] });
    setStep(0);
    play(outcome === "stays" ? "fanfare" : "tick");
  };
  const done = () => { if (answer) setGame(answer.state); };
  const next = () => { if (answer && step === lines.length - 1) done(); else setStep(step + 1); };
  const stays = answer ? answer.result !== "talkLeaves" && answer.result !== "letGo" : null;
  const side: Side = stays === null ? "middle" : stays ? "us" : "vanta";
  const effects = answer ? { raise: [`+${won(extra)} ${x.perMonth}`], bonus: [`−${won(person.salary)}`], talkStays: [x.free], talkLeaves: [x.openStaff(1)], letGo: [`+${won(person.salary)}`, `★ +${POACH.fame}`, x.openStaff(1)] }[answer.result] : [];
  const chance = Math.round(talkChance(game, person) * 100);
  const speaks = (who: SpokenLine["who"]) => line?.who === who;
  const quiet = !line || line.who === "narrator";
  // Whoever speaks steps forward; the others go a little into the dark.
  const stand = (who: "rival" | "staff" | "mentor") => `block h-full origin-bottom transition-[transform,filter] duration-300 ${speaks(who) ? "scale-[1.08]" : quiet ? "" : "scale-[0.94] brightness-[0.62]"}`;

  return (
    <SheetFrame id="poach" label={c.title} onClose={() => { if (answer) done(); else setStep(intro.length); }}>
      <div className="ms-stage-room absolute inset-0 overflow-hidden" data-testid="poach-room" data-side={side}>
        <div aria-hidden="true" className="ms-room-cover"><RoomArt room="office" busy={false} locked={false} month={dateOf(game.day).getUTCMonth()} /></div>
        <i aria-hidden="true" className="absolute inset-0 bg-[#0a0518]/45" />
        <i aria-hidden="true" className="ms-poach-light bg-[linear-gradient(100deg,rgba(20,70,190,0.85),rgba(40,130,255,0.4)_45%,transparent_78%)]" data-on={side !== "us"} data-wide={side === "vanta"} data-from="left" />
        <i aria-hidden="true" className="ms-poach-light bg-[linear-gradient(-100deg,rgba(255,90,60,0.75),rgba(255,150,90,0.36)_45%,transparent_78%)]" data-on={side !== "vanta"} data-wide={side === "us"} data-from="right" />
        <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,4,20,0.92),transparent_50%,transparent_78%,rgba(8,4,20,0.55))]" />
      </div>
      {stays ? <Confetti originY={42} light /> : null}

      <header className="relative z-20 flex shrink-0 justify-center px-3 pt-[max(1rem,env(safe-area-inset-top))] lg:pt-8">
        <m.div initial={{ opacity: 0, y: -60, rotate: -9 }} animate={{ opacity: 1, y: 0, rotate: -2, transition: { ...SPRING.modal, delay: 0.15 } }}
          className="relative rounded-md bg-[linear-gradient(170deg,#1b1a22,#050509)] px-7 py-3 text-center shadow-[0_1rem_2.2rem_rgba(0,0,10,0.7),inset_0_0_0_1.5px_rgba(255,255,255,0.16)] lg:px-12 lg:py-4">
          <h2 className="font-display font-normal text-2xl leading-tight text-[#e9eeff] lg:text-4xl">{c.title}</h2>
          <p className="text-xs font-semibold text-[#9db8ff] lg:text-sm">{name} · {getFacilitiesCopy(locale).staff.roles[person.role].area} · {person.level}</p>
          <Seal className="absolute -right-5 -bottom-5 h-12 w-12 lg:-right-8 lg:h-16 lg:w-16" />
        </m.div>
      </header>

      <div className="relative z-10 min-h-0 flex-1 [container-type:size]" aria-hidden="true">
        <m.span initial={{ opacity: 0, x: "-40%" }} animate={{ opacity: 1, x: "0%", transition: { duration: 0.6, ease: EASE.out, delay: 0.1 } }} className={`ms-poach-spot left-[23%] h-[min(97cqh,104cqw)] lg:left-[27%] lg:h-[80cqh] ${speaks("rival") ? "z-[3]" : "z-[1]"}`}>
          <span className={stand("rival")}><Portrait look="rival" crop="full" cutout title={copy.rival} className="ms-poach-cut ms-poach-soft h-full w-auto max-w-none !object-contain !object-bottom drop-shadow-[0_0_1rem_rgba(40,120,255,0.8)]" /></span>
        </m.span>
        <m.span initial={{ opacity: 0, x: "40%" }} animate={{ opacity: 1, x: "0%", transition: { duration: 0.6, ease: EASE.out, delay: 0.25 } }} className={`ms-poach-spot left-[82%] h-[min(80cqh,86cqw)] lg:left-[73%] lg:h-[76cqh] ${speaks("mentor") ? "z-[3]" : "z-[1]"}`}>
          <span className={stand("mentor")}><Portrait look="mentor" crop="full" cutout title="Han Seol" className="ms-poach-cut ms-poach-soft h-full w-auto max-w-none !object-contain !object-bottom drop-shadow-[0_0_1rem_rgba(255,120,70,0.7)]" /></span>
        </m.span>
        <span className="ms-poach-spot left-1/2 z-[2] h-[min(76cqh,82cqw)] lg:h-[88cqh]" style={{ "--shift": SHIFT[side] } as CSSProperties}>
          <m.span initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.4 } }} className="block h-full">
            <span className={stand("staff")}><StaffPortrait id={person.id} bare className="ms-poach-cut ms-poach-soft h-full w-auto min-w-[9rem] max-w-none drop-shadow-[0_0_1rem_rgba(10,4,24,0.9)] [--soft:5%]" /></span>
          </m.span>
        </span>
        {answer ? (
          <div className="absolute inset-x-0 top-[5cqh] z-[5] flex flex-col items-center gap-3">
            <Stamp key={answer.result} tone={stays ? "gold" : "violet"} delay={0.3} testId="poach-stamp" className={`!text-3xl lg:!text-5xl ${stays ? "!bg-[#fff2a8] !text-[#8a4b00]" : "!bg-[#dfe9ff] !text-[#1b3d86]"}`}>{stays ? x.stays : x.leaves}</Stamp>
            <span className="flex flex-wrap justify-center gap-1.5">{effects.map((e, i) => <m.b key={e} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, transition: { ...SPRING.pop, delay: 0.7 + i * 0.12 } }} className="rounded-full bg-white px-3 py-1 text-sm text-[#2a1140] shadow-lg lg:text-base">{e}</m.b>)}</span>
          </div>
        ) : null}
      </div>

      <div className="relative z-30 shrink-0 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:mx-auto lg:w-full lg:max-w-[76rem] lg:pb-8">
        {line ? <LineBox line={line} step={step} total={lines.length} testId="poach-next" nextLabel={answer && step === lines.length - 1 ? x.backToWork : x.next} onNext={next} className="lg:mx-auto lg:max-w-[54rem]" /> : (
          <>
            <CashChip money={game.money} className="mx-auto mb-2 w-fit lg:mb-3" />
            <div className="grid gap-2 lg:grid-cols-4 lg:gap-3">
              {POACH_CHOICES.map((id, i) => {
                const { colour, ink, Icon } = LOOK[id], blocked = poachBlocked(game, id) !== null;
                return (
                  <m.button key={id} type="button" data-testid={`poach-${id}`} disabled={blocked} onClick={() => choose(id)}
                    initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: i * 0.07 } }}
                    className="group flex items-center gap-3 rounded-2xl border-[3px] border-white/90 bg-white p-2 pr-3 text-left text-[#241038] shadow-[0_0.7rem_1.6rem_rgba(5,0,20,0.55)] transition-[translate,border-color] duration-150 enabled:hover:-translate-y-1 enabled:hover:border-[#ff2e88] disabled:bg-[#c9c2d6] disabled:text-[#4a4058] lg:flex-col lg:items-start lg:p-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl lg:h-14 lg:w-14" style={{ background: colour, color: ink }}><Icon size={28} /></span>
                    <span className="min-w-0 flex-1">
                      <b className="block font-display font-normal text-lg leading-tight lg:text-xl">{text(c.choices[id].label)}</b>
                      <span className="block text-[0.78rem] leading-snug lg:mt-1 lg:text-sm">{blocked ? c.noMoney : text(c.choices[id].hint)}</span>
                      {id === "talk" ? (
                        <span className="mt-1 flex items-center gap-2 text-xs font-bold text-[#8a0f49]">
                          <i aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-[#8a0f49]/20"><i className="block h-full rounded-full bg-[#ff2e88]" style={{ width: `${chance}%` }} /></i>{x.chance(chance)}
                        </span>
                      ) : null}
                    </span>
                  </m.button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </SheetFrame>
  );
}

/** The wax seal of the invitation. */
function Seal({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path d="M32 3c5 0 7 4 11 5s9 1 11 5 0 8 2 12 5 6 4 11-6 6-8 10-3 9-8 11-8-2-12-1-8 4-12 2-5-7-9-10-8-5-9-10 3-8 4-12-1-9 2-12 8-2 12-5 7-6 12-6Z" fill="#1f5fd6" stroke="#0a2a6b" strokeWidth="2" />
      <circle cx="32" cy="32" r="18" fill="#2f78f5" stroke="#0a2a6b" strokeOpacity="0.55" strokeWidth="2" />
      <path d="m23 23 9 19 9-19" fill="none" stroke="#dbe8ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
