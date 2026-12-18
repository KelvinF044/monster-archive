import type { GameState } from "../engine";
import { TABS, TAB_ICON, type Copy, type Tab } from "../ui/shared";

/** Icon rail on computers, bottom nav on phones. */
export default function TabRail({ game, copy, tab, tutorialDone, onTab }: {
  game: GameState; copy: Copy; tab: Tab; tutorialDone: boolean; onTab: (t: Tab) => void;
}) {
  return (
    <nav data-testid="tab-rail" className="order-last flex shrink-0 justify-around border-t border-white/10 bg-black/60 lg:order-first lg:w-[4.5rem] lg:flex-col lg:justify-start lg:gap-1 lg:border-r lg:border-t-0 lg:py-2">
      {TABS.map((t) => (
        <button key={t} type="button" data-tut={`tab-${t}`} data-testid={`tab-${t}`} onClick={() => onTab(t)} aria-pressed={tab === t}
          className={`relative flex flex-1 flex-col items-center gap-0.5 px-1 py-1.5 text-[0.65rem] lg:mx-1.5 lg:flex-none lg:rounded-xl lg:py-2 ${tab === t ? "bg-violet-600/80 text-white" : "text-zinc-400 hover:bg-white/10 hover:text-zinc-100"}`}>
          <span className="text-lg leading-none" aria-hidden="true">{TAB_ICON[t]}</span>
          <span className="max-w-full truncate">{copy.tabs[t]}</span>
          {t === "goals" && !tutorialDone ? <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-[#ff2e88]" /> : null}
          {t === "jobs" && game.jobs.length ? <span className="absolute right-1.5 top-0.5 rounded-full bg-amber-400 px-1 text-[0.6rem] font-bold text-black">{game.jobs.length}</span> : null}
        </button>
      ))}
    </nav>
  );
}
