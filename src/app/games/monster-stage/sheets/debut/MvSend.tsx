import * as m from "motion/react-m";
import { useMemo, useRef } from "react";

import { getMvCopy } from "../../content/mv-copy";
import { formatWon } from "../../copy";
import { IconCheck, IconSkip } from "../../icons";
import { SPRING } from "../../motion-tokens";
import { MV, MV_BUDGETS, mvCost, sceneEnergy, type MvBudget, type MvScene } from "../../mv";
import { filmOf } from "../../mv/film";
import { mvPreviewOf } from "../../mv/scene";
import { useMv } from "../../mv/useMv";
import { useSfx } from "../../sfx/useSfx";
import { getMvExtraCopy } from "./extra-copy";
import { INK, range, Says } from "./mv-parts";
import type { StepProps } from "./MvStudio";
import { PINK, PlayIcon } from "./ui";

/** Step 4: how much is spent, with the chorus already on the monitor: another budget, other lights. Paid only here. */
export default function MvSend({ game, locale, plan, setPlan, warn, onSend }: StepProps & { onSend: () => void }) {
  const copy = getMvCopy(locale), c = copy.studio, x = getMvExtraCopy(locale), { play } = useSfx(), canvas = useRef<HTMLCanvasElement>(null), { budget, scenes } = plan;
  const film = useMemo(() => filmOf({ game, locale, scenes: [scenes[1] as MvScene], moments: ["chorus"], budget }), [game, locale, scenes, budget]), mv = useMv(film, canvas, mvPreviewOf(locale));
  const cost = mvCost(game, budget), poor = game.money < cost, line = c.director.edit[(game.day + 1) % 4];
  const pick = (b: MvBudget) => { play("click"); setPlan((p) => ({ ...p, budget: b })); };
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden px-3 pb-[max(0.8rem,env(safe-area-inset-bottom))] pt-[5.9rem] lg:flex-row lg:items-center lg:gap-[3%] lg:overflow-hidden lg:px-[4%] lg:pb-5 lg:pt-20">
      {/* The monitor of the director. */}
      <div className="lg:flex lg:w-[57%] lg:flex-col">
        <div className="relative rounded-2xl border-[3px] border-[#0c0618] bg-[linear-gradient(#6a4f9c,#33225c)] p-2 shadow-[0_1.4rem_2.6rem_rgba(0,0,0,0.6)] lg:rounded-3xl lg:border-4 lg:p-3.5">
          <button type="button" data-testid="mv-preview" aria-pressed={mv.on} aria-label={mv.on ? x.stopPreview : x.seePreview} onClick={() => { play("click"); if (mv.on) mv.stop(); else mv.restart(); }} className="group relative block aspect-video w-full overflow-hidden rounded-lg border-[3px] border-[#0c0618] bg-black lg:max-h-[56dvh] lg:rounded-xl">
            <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
            {mv.on ? null : <><i aria-hidden="true" className="absolute inset-0 bg-[#160c28]/25" /><span aria-hidden="true" className="absolute inset-0 m-auto grid h-16 w-16 place-items-center rounded-full border-4 border-white bg-[#e01b74] pl-1 text-white shadow-[0_0_2rem_rgba(255,46,136,0.8)] transition-transform group-hover:scale-110 lg:h-24 lg:w-24"><PlayIcon on={false} className="h-8 w-8 lg:h-12 lg:w-12" /></span></>}
            <i aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-1.5 origin-left bg-[#ff5fa2]" style={{ transform: `scaleX(${mv.progress})` }} />
            <i aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.16),transparent_24%)]" />
          </button>
          <p className="flex items-center justify-between gap-3 px-1.5 pt-2 text-sm font-extrabold leading-tight text-white lg:text-lg"><span className="flex items-center gap-2"><i aria-hidden="true" className="ms-reclight h-3 w-3 rounded-full border-2 border-[#0c0618] bg-[#5dff9b]" />{x.preview}</span><span className="truncate text-[#e6d6ff]">{scenes[1].set ? copy.sets[scenes[1].set].name : ""} · {c.energy[sceneEnergy(scenes[1] as MvScene) as 1 | 2 | 3]}</span></p>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-2.5 lg:flex-1 lg:gap-3">
        <Says name={c.director.name} line={line} testId="mv-said" className="hidden lg:-mb-2 lg:flex [&>svg]:!h-[8.6rem] [&>svg]:!w-[8rem] [@media(max-height:560px)]:!hidden" />
        <div role="radiogroup" aria-label={copy.premiere.pieces.budget} className="flex flex-col gap-2 lg:gap-2.5">
          {MV_BUDGETS.map((b, i) => { const on = b === budget, price = mvCost(game, b); return (
            <m.button key={b} type="button" role="radio" aria-checked={on} data-testid={`mv-budget-${b}`} onClick={() => pick(b)} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0, transition: { ...SPRING.modal, delay: 0.06 * i } }} className={`relative flex min-h-[5.6rem] items-stretch overflow-hidden rounded-2xl border-[3px] text-left transition-[border-color] lg:min-h-[clamp(5.4rem,15dvh,9rem)] ${on ? "border-[#ffe27a] bg-[#fffaf0] shadow-[0_0_1.6rem_rgba(255,226,122,0.6)]" : "border-[#160c28] bg-[#efe2ff] hover:border-white"}`}>
              <span className="relative w-[5.4rem] shrink-0 overflow-hidden border-r-[3px] border-[#160c28] lg:w-[clamp(7rem,10vw,12rem)]"><CrewArt level={i} on={on} /></span>
              <span className="flex min-w-0 flex-1 flex-col justify-center px-2.5 py-1.5 text-[#2a1636] lg:px-4"><span className="flex flex-wrap items-baseline justify-between gap-x-2"><b className="font-display text-xl font-normal leading-none lg:text-2xl">{copy.budget[b].name}</b><b className={`text-base font-extrabold tabular-nums lg:text-xl ${game.money < price ? "text-[#b3122a]" : "text-[#7a1450]"}`}>{formatWon(price, locale)}</b></span>
                <span className="mt-0.5 block text-xs font-medium leading-snug lg:text-sm">{copy.budget[b].hint}</span>
                <span className="mt-1 flex flex-wrap gap-1.5 text-xs font-extrabold lg:text-sm"><span className="rounded-full bg-[#dff1ff] px-2 py-0.5 text-[#0a4460]">{c.days(MV[b].days)}</span><span className={`rounded-full px-2 py-0.5 ${MV[b].points ? "bg-[#c9f7dc] text-[#0c4a2a]" : "bg-[#eadff5] text-[#4a3566]"}`}>{c.points(MV[b].points)}</span></span></span>
              {on ? <i aria-hidden="true" className="absolute right-1.5 top-1.5 hidden h-6 w-6 place-items-center rounded-full bg-emerald-600 text-white"><IconCheck size={15} strokeWidth={4} /></i> : null}
            </m.button>
          ); })}
        </div>
        {warn || poor ? <p data-testid="mv-warn" className="rounded-xl border-[3px] border-[#160c28] bg-[#ffd9a0] px-3 py-1.5 text-sm font-bold leading-snug text-[#4a2400] lg:text-base">{warn ?? `${c.poor} ${x.poorBy(formatWon(cost - game.money, locale))}`}</p> : null}
        <button type="button" data-testid="mv-send" disabled={Boolean(warn) || poor} onClick={() => { mv.stop(); onSend(); }} className={PINK}><IconSkip size={22} duo={false} className="shrink-0" /><span className="min-w-0">{c.send}</span><span className="shrink-0 rounded-full bg-black/25 px-3 py-1 text-base tabular-nums">{formatWon(cost, locale)}</span></button>
      </div>
    </div>
  );
}

/** One van; a truck with its lamps; the crane over everything. */
function CrewArt({ level, on }: { level: number; on: boolean }) {
  const lamp = (x: number, y: number, s: number) => <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0V70M0 40L-18 70M0 40L18 70" stroke={INK} strokeWidth="6" /><path d="M-22 -18L14 -26V20L-22 10Z" fill="#fff3c4" stroke={INK} strokeWidth="6" /></g>;
  const wheels = (list: number[]) => list.map((x) => <g key={x}><circle cx={x} cy="124" r="12" fill="#2a1f45" stroke={INK} strokeWidth="6" /><circle cx={x} cy="124" r="4" fill="#cdb8ff" /></g>);
  return (
    <svg viewBox="0 0 160 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full" strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 0H160V150H0Z" fill={["#7a62c8", "#e0608f", "#2a1b5c"][level]} /><path d="M0 128H160V150H0Z" fill={["#4a3488", "#8a2f5c", "#150b34"][level]} />
      {level === 2 ? range(12).map((i) => <circle key={i} cx={(i * 53) % 160} cy={(i * 31) % 80} r="2" fill="#fff" className="ms-twinkle" style={{ animationDelay: `${-i * 0.4}s` }} />) : null}
      {level === 0 ? <g className={on ? "ms-idle-van" : ""}><path d="M22 66Q24 52 38 52H96L126 82 142 90V122H22Z" fill="#ffe27a" stroke={INK} strokeWidth="7" /><path d="M36 62H62V84H36ZM72 62H92L110 84H72Z" fill="#bfe8ff" stroke={INK} strokeWidth="5" /><path d="M46 52V40H78V52" fill="#cdb8ff" stroke={INK} strokeWidth="6" />{wheels([48, 116])}</g>
        : level === 1 ? <><path d="M30 30L4 128H70Z" fill="#fff3c4" opacity="0.4" className="ms-softlight" />{lamp(26, 58, 0.9)}{lamp(140, 50, 0.9)}<g><path d="M44 66H104V122H44Z" fill="#fff" stroke={INK} strokeWidth="7" /><path d="M104 82H124L136 100V122H104Z" fill="#5fe0c0" stroke={INK} strokeWidth="7" /><path d="M52 80H96M52 94H84" stroke="#e0608f" strokeWidth="7" />{wheels([62, 118])}</g></>
          : <><path d="M96 46L20 150H150Z" fill="#fff3c4" opacity="0.32" className="ms-softlight" /><g className={on ? "ms-lampswing" : ""} style={{ transformBox: "fill-box", transformOrigin: "14% 100%" }}><path d="M36 116L118 26" stroke={INK} strokeWidth="17" /><path d="M36 116L118 26" stroke="#ffe27a" strokeWidth="8" strokeDasharray="9 7" /><path d="M104 14H140V40H104ZM140 20L154 14V40L140 34Z" fill="#cdb8ff" stroke={INK} strokeWidth="6" /></g><path d="M14 100H64V122H14Z" fill="#ff5f7a" stroke={INK} strokeWidth="7" />{wheels([26, 54])}{lamp(136, 78, 0.7)}</>}
    </svg>
  );
}
