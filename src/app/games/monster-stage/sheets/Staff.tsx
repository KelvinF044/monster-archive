"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState, type CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getFacilitiesCopy, STAFF_CANDIDATES, type StaffId } from "../content/facilities-copy";
import { formatWon } from "../copy";
import { RANKS, type GameState, type Rank } from "../engine";
import { dismissStaff, hireStaff, STAFF_ROLES, staffCandidates, staffIn, VETERAN_FAME, type StaffCandidate, type StaffRole } from "../facilities";
import { IconCheck, IconLock, IconMoney, IconSparkle } from "../icons";
import { DUR, EASE, SPRING } from "../motion-tokens";
import { useSfx } from "../sfx/useSfx";
import { givenName } from "../stage/cast";
import RankBadge from "../ui/RankBadge";
import type { Copy } from "../ui/shared";
import { ROLE_LOOK, roomUrl } from "./look";
import { fill } from "./scene-lines";
import { getSheetCopy } from "./sheet-copy";
import SheetFrame, { CashChip, SheetHead } from "./SheetFrame";
import StaffPortrait from "./StaffPortrait";

type Asking = { kind: "replace"; id: StaffId } | { kind: "dismiss" } | null;

/** Casting day at the office: four jobs, and for each one the person who has it and the two who want it. */
export default function Staff({ game, setGame, copy, locale, first, onClose }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; first?: StaffRole; onClose: () => void;
}) {
  const c = getFacilitiesCopy(locale).staff, x = getSheetCopy(locale);
  const { play } = useSfx();
  const [role, setRole] = useState<StaffRole>(first ?? STAFF_ROLES.find((r) => !staffIn(game, r)) ?? "choreographer");
  const [pick, setPick] = useState<StaffId | null>(null);
  const [asking, setAsking] = useState<Asking>(null);
  /** Someone just left: the last line stays on the empty chair for a moment. */
  const [bye, setBye] = useState<{ role: StaffRole; id: StaffId } | null>(null);
  const money = (n: number) => formatWon(n, locale);
  const hired = staffIn(game, role), look = ROLE_LOOK[role], area = c.roles[role];
  const list = staffCandidates(game, role);
  // One candidate left: on computers the card of who has the job takes the room of the other.
  const wide = Boolean(hired) && list.length < 2;
  const chosen = list.find((p) => p.id === pick) ?? null;
  const go = (r: StaffRole) => { setRole(r); setPick(null); setAsking(null); setBye(null); };
  const hire = (id: StaffId) => { const next = hireStaff(game, id); if (next === game) return; play("hire"); setGame(next); setPick(null); setAsking(null); setBye(null); };
  const dismiss = () => { if (!hired) return; setBye({ role, id: hired.id }); setGame(dismissStaff(game, role)); setAsking(null); };
  const why = (p: StaffCandidate) => (p.blocked === "phase" ? x.phaseLocked : p.blocked === "fame" ? x.wantsFame(VETERAN_FAME) : p.blocked === "gone" ? x.gone : p.blocked === "money" ? fill(getFacilitiesCopy(locale).renovations.noMoney, { cost: money(p.salary - game.money) }) : null);
  const line = (id: StaffId) => { const work = c.people[id].work; return fill(work[game.day % work.length], { n: game.trainees.length ? givenName(game.trainees[game.day % game.trainees.length]) : "" }); };

  return (
    <SheetFrame id="staff" label={c.title} onClose={onClose} style={{ "--role": look.colour, "--role-deep": look.deep } as CSSProperties}>
      <div aria-hidden="true" className="absolute inset-0 scale-105 bg-cover bg-center blur-[3px]" style={{ backgroundImage: roomUrl("office-night") }} />
      <div aria-hidden="true" className="ms-role-wash absolute inset-0" />
      <SheetHead title={c.title} hint={c.hint} onClose={onClose}><CashChip money={game.money} /></SheetHead>
      <div role="tablist" aria-label={c.title} className="relative z-10 mt-2.5 grid grid-cols-4 gap-1.5 px-3 lg:mt-4 lg:max-w-[52rem] lg:gap-3 lg:px-6">
        {STAFF_ROLES.map((r) => {
          const { Icon, colour } = ROLE_LOOK[r], on = r === role, person = staffIn(game, r);
          return (
            <button key={r} type="button" role="tab" aria-selected={on} data-testid={`staff-role-${r}`} onClick={() => go(r)}
              className={`relative flex min-h-[4.4rem] flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-1.5 text-center transition-colors ${on ? "border-white bg-black/70" : "border-white/15 bg-black/45 hover:border-white/50"}`}>
              <Icon size={24} style={{ color: colour }} />
              <span className="text-[0.72rem] font-semibold leading-[1.05] text-white lg:text-sm">{c.roles[r].area}</span>
              <span className={`absolute -right-1 -top-1.5 grid h-5 w-5 place-items-center rounded-full ring-2 ring-[#0b0716] ${person ? "bg-emerald-500 text-white" : "bg-zinc-600 text-white"}`}>{person ? <IconCheck size={12} strokeWidth={3.4} /> : <b className="text-xs leading-none">+</b>}</span>
            </button>
          );
        })}
      </div>

      <div className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-3 lg:flex lg:items-stretch lg:gap-6 lg:px-6 lg:pb-6 lg:pt-5">
        {/* Who has the job now. */}
        <m.section key={role} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.panel, ease: EASE.out } }} data-testid="staff-now" className={`lg:flex lg:flex-col ${wide ? "lg:min-w-0 lg:flex-1" : "lg:w-[27rem] lg:shrink-0"}`}>
          {hired ? (
            <div className={`ms-idcard relative flex overflow-hidden rounded-3xl lg:flex-1 ${wide ? "" : "lg:flex-col"}`}>
              <span className={`relative w-[43%] shrink-0 self-stretch ${wide ? "lg:w-1/2" : "lg:min-h-0 lg:w-full lg:flex-1"}`}><StaffPortrait id={hired.id} className="absolute inset-0 h-full w-full" /></span>
              <span className={`relative flex min-w-0 flex-1 flex-col gap-1.5 p-3 ${wide ? "lg:justify-center lg:gap-4 lg:p-8" : "lg:flex-none lg:p-4"}`}>
                <span className="flex items-start justify-between gap-2"><span className="min-w-0"><b className="block font-display font-normal text-xl leading-none text-white lg:text-3xl">{STAFF_CANDIDATES[hired.id].name}</b><span className="text-[0.78rem] text-zinc-200 lg:text-sm">{c.people[hired.id].job}</span></span><RankBadge rank={hired.level} /></span>
                <span className="rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-[0.84rem] font-medium leading-snug text-violet-950 lg:text-base">{line(hired.id)}</span>
                <LevelBar level={hired.level} />
                <span className="flex flex-wrap items-center justify-between gap-x-2">
                  <span className="whitespace-nowrap text-[0.78rem] font-semibold tabular-nums text-amber-200">{fill(c.salary, { salary: money(hired.salary) })}</span>
                  <button type="button" data-testid="staff-dismiss" onClick={() => setAsking({ kind: "dismiss" })} className="min-h-11 rounded-full px-2 text-[0.75rem] font-semibold leading-tight text-red-200 underline decoration-red-300/50 underline-offset-4 hover:text-red-100">{c.dismiss}</button>
                </span>
              </span>
            </div>
          ) : (
            <div className="ms-idcard relative flex min-h-[8.5rem] items-center gap-4 overflow-hidden rounded-3xl p-4 lg:flex-1 lg:flex-col lg:justify-center lg:text-center">
              <span className="ms-chair relative grid h-24 w-24 shrink-0 place-items-center rounded-full lg:h-52 lg:w-52"><look.Icon className="h-14 w-14 lg:h-28 lg:w-28" style={{ color: look.colour }} /></span>
              <span className="min-w-0"><b className="block font-display font-normal text-2xl leading-tight text-white lg:text-4xl">{c.empty}</b><span className="mt-1 block text-sm leading-snug text-zinc-100 lg:text-lg">{bye?.role === role ? `“${c.people[bye.id].bye}”` : area.missing}</span></span>
            </div>
          )}
          <p className="mt-2.5 flex items-start gap-2 rounded-xl bg-[#fff2a8] px-3 py-2 text-sm font-semibold leading-snug text-[#4a3200]"><IconSparkle size={18} className="mt-px shrink-0" />{area.effect}</p>
        </m.section>

        {/* Who wants it. */}
        <div className={`mt-4 grid gap-2.5 lg:mt-0 lg:min-w-0 lg:flex-1 lg:gap-5 ${list.length > 1 ? "grid-cols-2" : "grid-cols-1 lg:max-w-[26rem]"}`}>
          {list.map((p, i) => {
            const text = c.people[p.id], on = pick === p.id, no = why(p), one = list.length === 1;
            return (
              <m.button key={p.id} type="button" data-testid={`staff-card-${p.id}`} data-blocked={p.blocked ?? undefined} aria-pressed={on} onClick={() => { setPick(on ? null : p.id); setAsking(null); if (!on) play("reveal"); }}
                initial={{ opacity: 0, y: 26, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: on || one ? 0 : i ? 1.1 : -1.1, scale: on ? 1.015 : 1, transition: { ...SPRING.layout, delay: on ? 0 : i * 0.07 } }}
                className={`ms-casting relative flex min-w-0 overflow-hidden rounded-2xl p-1.5 text-left lg:flex-col lg:p-2.5 ${one ? "flex-row" : "flex-col"} ${on ? "ms-casting-on" : ""}`}>
                <span className={`relative block shrink-0 overflow-hidden rounded-xl ${one ? "w-[42%] self-stretch lg:h-auto lg:w-full lg:flex-1" : "h-36 lg:h-auto lg:min-h-40 lg:flex-1"}`}>
                  <StaffPortrait id={p.id} className={`absolute inset-0 h-full w-full ${p.blocked === "gone" ? "grayscale" : ""}`} />
                  <span className="absolute left-1.5 top-1.5"><RankBadge rank={p.level} /></span>
                </span>
                <span className="flex min-w-0 flex-col gap-1 px-1.5 pb-1 pt-2 max-lg:flex-1 lg:px-2 lg:pt-3">
                  <b className="font-display font-normal text-lg leading-none text-[#2b1240] lg:text-2xl">{STAFF_CANDIDATES[p.id].name}</b>
                  <span className="text-[0.75rem] font-semibold text-[#8a4a6c] lg:text-sm">{text.job}</span>
                  <span className="text-[0.8rem] leading-snug text-[#3b2350] lg:text-[0.95rem]">{on ? `“${text.hello}”` : text.personality}</span>
                  <LevelBar level={p.level} dark />
                  <span className="mt-auto pt-0.5 text-[0.82rem] font-bold tabular-nums text-[#7a4300] lg:text-base">{fill(c.salary, { salary: money(p.salary) })}</span>
                  <span className="text-[0.72rem] leading-tight text-[#6b5478] lg:text-xs">{p.veteran ? c.veteran : c.beginner}</span>
                  {no ? <span className="mt-0.5 flex items-center gap-1 rounded-lg bg-[#2b1240] px-2 py-1.5 text-[0.75rem] font-semibold leading-tight text-amber-100"><IconLock size={14} className="shrink-0" />{no}</span> : null}
                </span>
              </m.button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {chosen || asking ? (
          <m.footer key="act" initial={{ y: "100%" }} animate={{ y: 0, transition: SPRING.modal }} exit={{ y: "100%", transition: { duration: DUR.exit } }} className="relative z-20 shrink-0 border-t border-white/15 bg-[#120b1c] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:flex lg:items-center lg:justify-end lg:gap-5 lg:px-6">
            {asking ? <p role="alert" className="mb-2 text-center text-sm font-medium text-white lg:mb-0 lg:text-base">{asking.kind === "dismiss" ? fill(c.dismissConfirm, { name: hired ? STAFF_CANDIDATES[hired.id].name : "" }) : fill(c.replace, { name: hired ? STAFF_CANDIDATES[hired.id].name : "" })}</p> : null}
            <div className="flex gap-2 lg:w-[30rem]">
              {asking ? <button type="button" data-testid="staff-cancel" onClick={() => setAsking(null)} className="h-12 shrink-0 rounded-full border border-white/30 px-5 font-semibold hover:bg-white/10">{copy.cancel}</button> : null}
              {asking?.kind === "dismiss" ? <button type="button" data-testid="staff-dismiss-yes" onClick={dismiss} className="h-12 min-w-0 flex-1 rounded-full bg-red-600 font-semibold text-white hover:bg-red-500">{c.dismiss}</button>
                : chosen ? <button type="button" data-testid={asking ? "staff-replace-yes" : "staff-hire"} disabled={chosen.blocked !== null} onClick={() => (hired && !asking ? setAsking({ kind: "replace", id: chosen.id }) : hire(chosen.id))} className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#ff2e88] font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:bg-white/10 disabled:text-zinc-300">{chosen.blocked ? <IconLock size={18} /> : <IconMoney size={20} />}{c.hire}{chosen.blocked ? "" : ` · ${money(chosen.salary)}`}</button> : null}
            </div>
          </m.footer>
        ) : null}
      </AnimatePresence>
    </SheetFrame>
  );
}

/** Six steps, D to SS. */
function LevelBar({ level, dark = false }: { level: Rank; dark?: boolean }) {
  const n = RANKS.indexOf(level) + 1;
  return <span aria-hidden="true" className="flex gap-1">{RANKS.map((r, i) => <i key={r} className={`h-2 flex-1 -skew-x-12 rounded-[2px] ${i < n ? "bg-[var(--role)]" : dark ? "bg-[#2b1240]/15" : "bg-white/20"}`} style={i < n && dark ? { boxShadow: "inset 0 0 0 1px rgba(43,18,64,0.35)" } : undefined} />)}</span>;
}
