import { useMemo } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getFeedbackCopy } from "../content/feedback-copy";
import { useLoanInfo } from "../hooks/useLoanInfo";
import { ECONOMY, hireTeacher, monthlyCost, takeBankLoan, teacherOffers, toggleClasses, type GameState } from "../engine";
import { IconCalendar, IconCap } from "../icons";
import { getSystemCopy } from "../system-copy";
import type { Copy, MoneyFn } from "../ui/shared";
import { teacherLockDays } from "../plot";
import { getP5StageCopy } from "../stage/p5-stage-copy";
import AgencyDoors from "../sheets/AgencyDoors";
import type { Sheet } from "../sheets/Sheets";
import PanelFade from "../ui/PanelFade";

/** Agency tab: staff (hire teachers, open classes), finances, tutorial replay; save/load and new game on phones. */
export default function AgencyPanel({ game, setGame, copy, locale, money, reset, openSave, openFeedback, onOpen }: {
  openFeedback?: () => void;
  onOpen: (sheet: Sheet) => void;
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; money: MoneyFn; reset: () => void; openSave?: () => void;
}) {
  const offers = useMemo(() => teacherOffers(game), [game]);
  const loanInfo = useLoanInfo(game, locale);
  return (
    <PanelFade className="space-y-3">
      <AgencyDoors game={game} copy={copy} locale={locale} onOpen={onOpen} />
      <section data-tut="staff" className="rounded-xl border border-white/10 bg-white/5 p-3">
        <h2 className="font-semibold text-violet-200">{copy.staffTitle}</h2>
        <ul className="mt-3 space-y-3">
          {game.teachers.map((t) => (
            <li key={t.id} className="rounded-xl bg-black/30 p-3 text-sm">
              <p className="font-semibold">{t.name} · {copy.roles[t.role]}</p>
              <p className="text-xs text-zinc-400">{copy.level(t.level)} · {copy.salary(money(t.salary))}</p>
              <label className="mt-2 flex items-center gap-2 text-xs text-zinc-300">
                <input type="checkbox" data-testid={`teacher-classes-${t.role}`} checked={t.teaching} onChange={() => setGame(toggleClasses(game, t.id))} className="h-4 w-4 accent-violet-500" />
                {copy.classes}
              </label>
              <p className="text-[11px] text-zinc-500">{copy.classesHint(money(ECONOMY.classIncomeWeek))}</p>
            </li>
          ))}
          {offers.map((o) => (
            <li key={o.id} className="rounded-xl border border-dashed border-white/15 p-3 text-sm">
              <p className="font-semibold">{o.name} · {copy.roles[o.role]}</p>
              <p className="text-xs text-zinc-400">{copy.level(o.level)} · {copy.salary(money(o.salary))}</p>
              <button type="button" data-testid={`teacher-hire-${o.role}`} disabled={game.money < ECONOMY.teacherHire || teacherLockDays(game, o.role) > 0} onClick={() => setGame(hireTeacher(game, o))}
                className="mt-2 rounded-full bg-violet-600 px-4 py-1.5 text-xs font-semibold enabled:hover:bg-violet-500 disabled:opacity-40">
                {copy.hireTeacher(money(ECONOMY.teacherHire))}
              </button>
              {teacherLockDays(game, o.role) ? <p data-testid={`teacher-lock-${o.role}`} className="mt-1.5 text-xs font-semibold text-amber-200">{getP5StageCopy(locale).locks.teacher(teacherLockDays(game, o.role))}</p> : null}
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
          <h2 className="font-semibold text-violet-200">{copy.financeTitle}</h2>
          <p className="mt-2 flex justify-between"><span className="text-zinc-400">{copy.monthly}</span><span>{money(monthlyCost(game))}</span></p>
          <p className="flex justify-between"><span className="text-zinc-400">{copy.loan}</span><span>{money(game.loan)}</span></p>
          <div data-testid="loan-installment" data-warn={loanInfo.warn ? "true" : undefined}
            className={`mt-2 rounded-xl border px-3 py-2 ${loanInfo.warn ? "border-amber-300/50 bg-amber-400/10" : "border-white/10 bg-black/30"}`}>
            <p className="flex items-center justify-between gap-2">
              <span className={`flex items-center gap-2 ${loanInfo.warn ? "text-amber-200" : "text-zinc-300"}`}><IconCalendar size={18} duo={false} />{loanInfo.label}</span>
              <span className={`font-semibold tabular-nums ${loanInfo.warn ? "text-amber-200" : "text-zinc-100"}`}>{loanInfo.value}</span>
            </p>
            <p className={`mt-1 text-xs ${loanInfo.warn ? "text-amber-200/90" : "text-zinc-400"}`}>{loanInfo.note}</p>
          </div>
          <button type="button" data-testid="take-loan" onClick={() => setGame(takeBankLoan(game))} className="mt-3 rounded-full border border-white/20 px-4 py-1.5 text-xs hover:bg-white/10">
            {copy.takeLoan(money(ECONOMY.bankLoan))}
          </button>
          <p className="mt-1 text-[11px] text-zinc-500">{copy.loanHint}</p>
          <button type="button" data-testid="tutorial-replay" onClick={() => setGame({ ...game, tutorial: 0 })} title={copy.tut.replayHint}
            className="mt-3 rounded-full border border-white/20 px-4 py-1.5 text-xs hover:bg-white/10"><span className="inline-flex items-center gap-1.5"><IconCap size={14} duo={false} />{copy.tut.replay}</span></button>
        </div>
        {openFeedback ? (
          <button type="button" data-testid="agency-feedback" onClick={openFeedback} className="relative w-full overflow-hidden rounded-2xl border-2 border-[#ff8fc4]/70 bg-cover bg-center px-3.5 py-3 text-left hover:border-white" style={{ backgroundImage: "linear-gradient(100deg, rgba(40,10,70,0.94), rgba(120,16,80,0.6)), url(/games/monster-stage/bg/showcase.webp)" }}>
            <b className="block font-display text-xl font-normal leading-tight text-white">{getFeedbackCopy(locale).open}</b>
            <span className="mt-0.5 block text-[0.8rem] leading-snug text-zinc-100">{getFeedbackCopy(locale).openHint}</span>
          </button>
        ) : null}
        {openSave ? (
          <button type="button" data-testid="agency-save" onClick={openSave} className="w-full rounded-full border border-white/15 py-2 text-xs text-zinc-300 lg:hidden">💾 {getSystemCopy(locale).save.open}</button>
        ) : null}
        <button type="button" data-testid="agency-new-game" onClick={reset} className="w-full rounded-full border border-white/15 py-2 text-xs text-zinc-400 lg:hidden">{copy.newGame}</button>
      </section>
    </PanelFade>
  );
}
