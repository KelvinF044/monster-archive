import * as m from "motion/react-m";
import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { Fans } from "../../agency/fans";
import { getPromoCopy, showMentor } from "../../content/promo-copy";
import { debutWork, theSeven } from "../../debut";
import type { GameState, Trainee } from "../../engine";
import { IconEnergy } from "../../icons";
import { SPRING } from "../../motion-tokens";
import Portrait from "../../portrait";
import { BACKUP, backupPoints, nearPoints, rivalsOf, tiredness, type ShowId } from "../../promo";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { Seven, useWide, type Rows } from "../../sheets/debut/place";
import { Arrow } from "../../sheets/debut/ui";
import { givenName } from "../../stage/cast";
import { Glow, GO, INK, Mentor, NightFrame, Painting, range, SKIP, useTurn } from "../debut/night-parts";
import { ActEmblem, CeilingBeams, SLOT_LOOK, SlotIcon, smallBg } from "./promo-parts";

/** Bulbs of the mirrors in the painting: x, y, size. */
const BULBS = [[101, 50, 60], [101, 168, 60], [101, 288, 60], [101, 410, 60], [101, 531, 60], [101, 640, 60], [246, 119, 46], [246, 214, 46], [246, 305, 46], [246, 396, 46], [246, 485, 46], [246, 571, 46], [349, 159, 34], [349, 238, 34], [349, 311, 34], [349, 384, 34], [349, 455, 34], [349, 527, 34], [424, 195, 26], [424, 316, 26], [424, 432, 26]];
const WIDE: Rows = [[24, 47, 1], [38, 25, 0.88], [90, 28, 0.88], [10, 28, 0.88], [77, 47, 1], [50.500, 50, 1.06], [64, 25, 0.88]];
const PHONE: Rows = [[20, 56, 1], [36, 28, 0.9], [88, 33, 0.9], [12, 33, 0.9], [80, 56, 1], [50, 60, 1.08], [64, 28, 0.9]];
const list = (names: string[], locale: Locale) => new Intl.ListFormat(locale, { type: "conjunction" }).format(names);

/** The dressing room, some minutes before: the seven are ready, and on the wall there is who else sings and how many points it takes. */
export default function Backstage({ game, locale, show, reserves, backup, onBackup, onGo, onAuto, onSkip }: { game: GameState; locale: Locale; show: ShowId; reserves: Trainee[]; backup: string[]; onBackup: (on: boolean) => void; onGo: () => void; onAuto: () => void; onSkip: () => void }) {
  const copy = getPromoCopy(locale), c = copy.show, { play } = useSfx(), wide = useWide(), [asking, setAsking] = useState(false), look = SLOT_LOOK[show], concept = debutWork(game).concept ?? "elegant", seven = theSeven(game);
  const rivals = rivalsOf(game, show, game.day), goal = Math.max(...rivals.map((r) => r.points)), near = nearPoints(game, show, backup), gives = backupPoints(game, reserves.map((t) => t.id)), tired = tiredness(game, show), empty = seven.every((t) => t.energy < 20), on = backup.length > 0;
  const visit = useTurn(rivals.length + 1, 6200), said = visit > 0 ? rivals[visit - 1] : null;
  const warn = empty ? c.warn.empty : tired.who.length ? c.warn.tired(list(tired.who.map(givenName), locale), tired.who.length, tired.points) : null;

  const monitor = (
    <div className="relative h-[7.4rem] shrink-0 overflow-hidden border-b-[3px] border-[#160c28] lg:h-[10.6rem] lg:border-b-4" style={{ background: look.a }}>
      <i aria-hidden="true" className="absolute inset-0 bg-cover bg-[50%_38%]" style={{ backgroundImage: `url(${smallBg(`show-${show}`)})` }} />
      <CeilingBeams colors={[look.c, "#fff", look.b]} n={6} />
      <Fans step={4} tones={fanTones(game)} size="1.7rem" dark="#160a2c" calm className="!bottom-[-0.4rem]" />
      <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,6,40,0.88),rgba(18,6,40,0.35)_70%,transparent)]" />
      <div className="relative flex h-full items-center gap-3 px-3 lg:px-5"><SlotIcon slot={show} className="h-12 w-12 shrink-0 lg:h-16 lg:w-16" />
        <span className="min-w-0 max-w-[24rem]"><h2 className="font-display text-[1.7rem] font-normal leading-none text-white [text-shadow:0_2px_0_#160c28] lg:text-[2.5rem]">{copy.shows[show].name}</h2><span className="mt-1 block text-[0.82rem] font-semibold leading-snug text-white [text-shadow:0_1px_4px_#000] lg:text-base lg:leading-snug">{copy.shows[show].looks}</span></span></div>
      <span aria-hidden="true" className="absolute right-3 top-2.5 flex items-center gap-1.5"><i className="ms-reclight block h-3 w-3 rounded-full border-2 border-[#160c28] bg-[#ff3f5a]" /></span>
    </div>
  );
  const others = (
    <div>
      <h3 className="text-sm font-extrabold text-[#5b2a86] lg:text-base">{c.rivals}</h3>
      <ul className="mt-1 grid grid-cols-2 gap-2">
        {rivals.map((r, i) => (
          <m.li key={r.act} data-testid="show-rival" data-act={r.act} data-points={r.points} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, transition: { ...SPRING.modal, delay: 0.15 + i * 0.1 } }} className="flex min-w-0 items-center gap-2 rounded-xl border-[3px] border-[#160c28] bg-white p-1.5">
            <ActEmblem act={r.act} className="h-14 w-14 max-[359px]:h-11 max-[359px]:w-11 lg:h-16 lg:w-16" />
            <span className="min-w-0 flex-1 text-[#2a1636]"><b className="block text-sm font-extrabold leading-tight lg:text-[1.05rem]">{copy.acts[r.act].name}</b><span className="block text-xs font-semibold leading-tight text-[#6a4a80] max-[359px]:hidden lg:text-[0.86rem]">{copy.acts[r.act].kind}</span><b className="block whitespace-nowrap font-display text-xl font-normal leading-tight tabular-nums max-[359px]:text-lg" style={{ color: look.hot }}>{copy.week.points(r.points)}</b></span>
          </m.li>
        ))}
      </ul>
    </div>
  );
  // From 30 to 90: the part of the ruler where everything happens.
  const pos = (n: number) => `${Math.max(3, Math.min(97, ((n - 30) / 60) * 100))}%`;
  const ruler = (
    <div className="rounded-xl border-[3px] border-[#160c28] bg-[#f3e9ff] px-3 pb-2 pt-1.5 text-[#2a1636]">
      <p className="flex flex-wrap justify-between gap-x-3 text-[0.8rem] font-extrabold leading-snug lg:text-[0.95rem]"><span style={{ color: look.hot }}>{c.forecast(near)}</span><span>{c.goal(goal)}</span></p>
      <div aria-hidden="true" className="relative mx-3 mb-1 mt-9">
        <span className="block h-4 overflow-hidden rounded-full border-[3px] border-[#160c28] bg-white"><m.i className="block h-full w-full origin-left" animate={{ scaleX: Math.max(0.03, Math.min(1, (near - 30) / 60)) }} transition={SPRING.layout} style={{ background: `linear-gradient(90deg, ${look.b}, ${look.hot})` }} /></span>
        {rivals.map((r) => <span key={r.act} className="absolute bottom-[0.2rem] flex -translate-x-1/2 flex-col items-center" style={{ left: pos(r.points) }}><ActEmblem act={r.act} className="h-7 w-7 !rounded-lg !border-2" /><i className="block h-4 w-[3px] bg-[#160c28]" /></span>)}
        <m.span className="absolute bottom-[-0.3rem] left-0 flex w-full" animate={{ x: pos(near) }} transition={SPRING.layout}><svg viewBox="-12 -12 24 24" className="-ml-4 h-8 w-8"><path d="M0 9.500C-14 0 -10 -9.500 -4.500 -8.500 -2 -8 -0.500 -6 0 -4.500 0.500 -6 2 -8 4.500 -8.500 10 -9.500 14 0 0 9.500Z" fill="#ff3f8e" stroke={INK} strokeWidth="2.200" /></svg></m.span>
      </div>
    </div>
  );
  const dancers = reserves.length ? (
    <button type="button" role="switch" aria-checked={on} data-testid="show-backup" onClick={() => { play("click"); onBackup(!on); }} className={`flex w-full items-center gap-2.5 rounded-xl border-[3px] border-[#160c28] px-2.5 py-1.5 text-left text-[#2a1636] transition-colors ${on ? "bg-[#ffe27a]" : "bg-white hover:bg-[#fff8dc]"}`}>
      <span aria-hidden="true" className="flex shrink-0">{reserves.map((t, i) => <Portrait key={t.id} look={t.look} expression={on ? "excited" : "normal"} className={`h-11 w-11 rounded-full border-[3px] border-[#160c28] bg-[#cdb9f2] transition-transform duration-300 ${i ? "-ml-4" : ""} ${on ? "-translate-y-0.5" : "brightness-90"}`} />)}</span>
      <span className="min-w-0 flex-1"><b className="block text-sm font-extrabold leading-tight lg:text-[1.02rem]">{c.backup}</b><span className="flex flex-wrap gap-x-2 text-xs font-bold leading-snug lg:text-[0.88rem]"><span className="text-[#a3145c]">{c.backupGives(gives)}</span><span className="flex items-center gap-0.5"><IconEnergy size={13} duo={false} />{c.backupCosts(BACKUP.energy)}</span></span></span>
      <span aria-hidden="true" className={`relative block h-8 w-14 shrink-0 rounded-full border-[3px] border-[#160c28] transition-colors ${on ? "bg-[#23b26d]" : "bg-[#cfc2dd]"}`}><i className={`absolute left-0.5 top-0.5 block h-[1.15rem] w-[1.15rem] rounded-full border-2 border-[#160c28] bg-white transition-transform ${on ? "translate-x-[1.45rem]" : ""}`} /></span>
    </button>
  ) : <p className="rounded-xl border-[3px] border-dashed border-[#8a6bb0] px-3 py-2 text-[0.82rem] font-semibold leading-snug text-[#4a2f66] lg:text-[0.95rem]">{c.backupNone}</p>;
  const buttons = asking ? (
    <div role="alertdialog" aria-label={c.skip.ask} className="space-y-2">
      <p className="text-center text-sm font-bold leading-snug text-white lg:text-lg">{c.skip.ask}</p>
      <div className="grid grid-cols-2 gap-2"><button type="button" autoFocus data-testid="show-skip-no" onClick={() => { play("click"); setAsking(false); }} className={`${GO} !min-h-12 !px-3 !text-base`}>{c.skip.no}</button><button type="button" data-testid="show-skip-yes" onClick={() => { play("click"); onSkip(); }} className={`${SKIP} !px-3`}>{c.skip.yes}</button></div>
    </div>
  ) : (
    <div className="grid grid-cols-[1fr_auto] gap-2">
      <button type="button" data-testid="show-go" onClick={() => { play("reveal"); onGo(); }} className={`${GO} col-span-2`}>{c.go}<Arrow /></button>
      <button type="button" data-testid="show-auto" title={c.autoHint} onClick={() => { play("click"); onAuto(); }} className={`${SKIP} !px-3`}>{c.auto}</button>
      <button type="button" data-testid="show-skip" onClick={() => { play("click"); setAsking(true); }} className={`${SKIP} !px-3.5`}>{c.skip.button}</button>
    </div>
  );
  const bubble = said ? (
    <m.p key={said.act} initial={{ opacity: 0, y: 12, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.pop }} className="flex w-fit max-w-full items-center gap-2 rounded-2xl rounded-tl-sm border-[3px] border-[#160c28] bg-white p-1.5 pr-3 text-[0.82rem] font-semibold leading-snug text-[#2a1636] shadow-[0_0.5rem_1.2rem_rgba(6,0,20,0.5)] lg:text-base lg:leading-snug"><ActEmblem act={said.act} className="h-10 w-10" /><span className="min-w-0"><b className="block text-xs font-extrabold text-[#8a2560] lg:text-sm">{copy.acts[said.act].name}</b>{copy.acts[said.act].hello}</span></m.p>
  ) : <Mentor>{showMentor(locale, game)}</Mentor>;

  return (
    <NightFrame part="backstage" testId="show" data-show={show} label={`${c.title}: ${copy.shows[show].name}`} className="flex flex-col bg-[#1d0f3a] lg:block">
      <div className="absolute inset-x-0 top-0 h-[44%] lg:inset-0 lg:h-auto">
        <Painting name="dressing" x={wide ? 0.4 : 0.36} y={0.42} zoom={wide ? 1.06 : 1.1}>
          {BULBS.map(([x, y, r], i) => <Glow key={i} x={x} y={y} r={r} c="#ffd98a" a={0.75} d={(i * 0.7) % 4} />)}
          <i className="ms-softlight absolute left-[22%] top-0 block h-[60%] w-[64%] mix-blend-soft-light" style={{ background: "radial-gradient(60% 90% at 50% 0%, #fff0c0, transparent)" }} />
        </Painting>
        <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(20,8,48,0.62),transparent_26%,transparent_60%,#1d0f3a)] lg:bg-[linear-gradient(rgba(20,8,48,0.55),transparent_24%,transparent_64%,rgba(20,8,48,0.85))]" />
        <Seven game={game} concept={concept} rows={wide ? WIDE : PHONE} half={wide ? "min(12.6cqh, 6.2cqw)" : "min(17cqh, 9cqw)"} loose className="inset-x-0 bottom-0 top-[14%] lg:inset-x-auto lg:left-[1%] lg:top-[10%] lg:w-[57%]" />
        {range(10).map((i) => <i key={i} aria-hidden="true" className="ms-mote absolute block h-[3px] w-[3px] rounded-full bg-[#ffe9b0]" style={{ left: `${(i * 61.8 + 6) % 58}%`, top: `${20 + ((i * 37.7) % 60)}%`, animationDelay: `${-i * 1.3}s` }} />)}
      </div>
      <h1 className="relative z-10 shrink-0 px-3 pt-3 font-display text-2xl font-normal leading-tight [text-shadow:0_2px_0_#160c28,0_3px_10px_rgba(0,0,0,0.75)] lg:absolute lg:left-6 lg:top-4 lg:p-0 lg:text-4xl">{c.title}</h1>
      <div aria-live="off" className="absolute bottom-5 left-6 z-20 hidden w-[52%] max-w-[44rem] lg:block">{bubble}</div>
      <div className="relative z-10 mt-[25dvh] flex min-h-0 flex-1 flex-col lg:absolute lg:inset-y-4 lg:right-5 lg:mt-0 lg:w-[41%] lg:max-w-[42rem]">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-3xl border-t-4 border-[#160c28] bg-[#fffaf0] shadow-[0_-0.8rem_2rem_rgba(6,0,20,0.5)] lg:flex-none lg:rounded-3xl lg:border-4 lg:shadow-[0_1rem_2.4rem_rgba(6,0,20,0.65)]">
          {monitor}
          <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3 pb-4 pt-2.5 lg:px-4 lg:pb-3 short:space-y-2 short:pt-2">
            {others}{ruler}{dancers}
            {warn ? <p role="status" data-testid="show-tired" className="flex items-center gap-2 rounded-xl border-[3px] border-[#160c28] bg-[#ffd9b8] px-3 py-1.5 text-[0.82rem] font-bold leading-snug text-[#5a2408] lg:text-[0.95rem] lg:leading-snug"><IconEnergy size={20} duo={false} className="shrink-0" />{warn}</p> : null}
            <div className="lg:hidden">{bubble}</div>
          </div>
        </div>
        <div className="shrink-0 border-t-[3px] border-[#160c28] bg-[#3a1f68] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:mt-3 lg:border-0 lg:bg-transparent lg:p-0">{buttons}</div>
      </div>
    </NightFrame>
  );
}
