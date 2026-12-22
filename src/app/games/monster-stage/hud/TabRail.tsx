"use client";

import * as m from "motion/react-m";

import type { GameState } from "../engine";
import { TAB_ICONS } from "../icons";
import { SPRING } from "../motion-tokens";
import { streetOpen } from "../phase0";
import { TABS, type Copy, type Tab } from "../ui/shared";

/** Bottom nav on phones (64 px + safe area), icon rail on computers. The active pill slides between tabs. */
export default function TabRail({ game, copy, tab, tutorialDone, onTab }: {
  game: GameState; copy: Copy; tab: Tab; tutorialDone: boolean; onTab: (t: Tab) => void;
}) {
  return (
    <nav data-testid="tab-rail" aria-label="Menu"
      className="order-last grid shrink-0 grid-cols-5 border-t border-white/10 bg-[#0e0a19] pb-[env(safe-area-inset-bottom)] lg:order-first lg:flex lg:w-[4.5rem] lg:flex-col lg:justify-start lg:gap-1 lg:border-r lg:border-t-0 lg:bg-black/60 lg:py-2 lg:pb-2">
      {TABS.map((t) => {
        const Icon = TAB_ICONS[t];
        const on = tab === t;
        return (
          <button key={t} type="button" data-tut={`tab-${t}`} data-testid={`tab-${t}`} onClick={() => onTab(t)} aria-pressed={on}
            className={`group flex h-16 min-w-0 flex-col items-center justify-center gap-1 text-[0.6875rem] lg:h-auto lg:py-1.5 ${on ? "font-semibold text-white" : "text-zinc-400 hover:text-zinc-100"}`}>
            <span className="relative grid h-8 w-14 place-items-center rounded-full lg:w-12">
              {on ? <m.span layoutId="ms-tab-pill" transition={SPRING.layout} className="absolute inset-0 rounded-full bg-violet-600" /> : null}
              {!on ? <span className="absolute inset-0 rounded-full group-hover:bg-white/10" /> : null}
              <span className="relative"><Icon size={22} duo={on} /></span>
              {t === "goals" && !tutorialDone ? <span className="absolute right-1.5 top-0 h-2.5 w-2.5 rounded-full bg-[#ff2e88] ring-2 ring-[#0e0a19]" /> : null}
              {t === "jobs" && streetOpen(game) ? <span data-testid="tab-jobs-street" className="absolute left-1.5 top-0 h-2.5 w-2.5 rounded-full bg-[#ff2e88] ring-2 ring-[#0e0a19]" /> : null}
              {t === "jobs" && game.jobs.length ? (
                <span className="absolute -right-0.5 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-amber-400 px-1 text-[0.625rem] font-bold leading-none text-black ring-2 ring-[#0e0a19]">{game.jobs.length}</span>
              ) : null}
            </span>
            <span className="max-w-full truncate px-0.5 leading-none">{copy.tabs[t]}</span>
          </button>
        );
      })}
    </nav>
  );
}
