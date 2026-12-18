import type { Locale } from "@/lib/i18n/config";

import { formatDate } from "../copy";
import { dateOf, type GameState } from "../engine";
import { IconBell, IconBellOff, IconGoals } from "../icons";
import { SPEED_MS, type Copy } from "../ui/shared";
import SoundButton from "./SoundButton";

/** Bottom bar on computers (date, speed, current goal); top strip on phones. */
export default function TimeBar({ game, copy, locale, speed, paused, nextGoalText, onSpeed, onTogglePopups }: {
  game: GameState; copy: Copy; locale: Locale; speed: number; paused: boolean; nextGoalText: string;
  onSpeed: (speed: number) => void; onTogglePopups: () => void;
}) {
  const date = dateOf(game.day);
  return (
    <div data-testid="time-bar" className="order-first flex shrink-0 items-center gap-2 border-b border-white/10 bg-black/50 px-2 py-1.5 text-xs lg:order-last lg:border-b-0 lg:border-t lg:px-3">
      <div className="min-w-0">
        <p className="truncate font-semibold text-violet-200">{game.agencyName}</p>
        <p className="text-zinc-400">{formatDate(date, locale)} · {copy.day} {game.day + 1}</p>
      </div>
      <div data-tut="speed" className="flex items-center gap-1" role="group" aria-label="speed">
        {[0, 1, 2, 3].map((sp) => (
          <button key={sp} type="button" data-testid={`speed-${sp}`} onClick={() => onSpeed(sp)} aria-pressed={speed === sp} aria-label={sp === 0 ? copy.pause : copy.speed(sp)} title={sp === 0 ? copy.pause : copy.speed(sp)}
            className={`h-9 min-w-9 rounded-lg px-1.5 text-xs font-bold ${speed === sp ? "bg-violet-600 text-white" : "bg-white/10 text-zinc-300 hover:bg-white/15"}`}>
            {sp === 0 ? "❚❚" : "▶".repeat(sp)}
          </button>
        ))}
      </div>
      <div className="hidden h-1.5 w-40 overflow-hidden rounded-full bg-white/10 lg:block">
        {!paused ? <div key={game.day} className="ms-day h-full bg-gradient-to-r from-amber-300 to-[#ff7ab8]" style={{ animationDuration: `${SPEED_MS[speed]}ms` }} /> : null}
      </div>
      {paused ? <span className="hidden rounded bg-white/10 px-2 py-0.5 text-zinc-300 sm:inline">{copy.paused}</span> : null}
      <button type="button" data-testid="popups-toggle" onClick={onTogglePopups} aria-pressed={game.popups !== false} title={copy.popupsHint}
        className={`grid h-9 min-w-9 shrink-0 place-items-center rounded-full border px-2 ${game.popups !== false ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200" : "border-white/15 text-zinc-400"}`}>
        <span className="flex items-center gap-1">
          {game.popups !== false ? <IconBell size={16} duo={false} /> : <IconBellOff size={16} duo={false} />}
          <span className="hidden sm:inline">{game.popups !== false ? copy.popupsOn : copy.popupsOff}</span>
        </span>
      </button>
      <SoundButton locale={locale} testId="sound-toggle-strip" className="py-1 lg:hidden" />
      <span className="hidden text-[0.65rem] text-zinc-500 2xl:inline">⌨ {copy.shortcuts}</span>
      <p className="ml-auto hidden min-w-0 items-center gap-1.5 truncate text-zinc-300 md:flex">
        <IconGoals size={16} duo={false} className="shrink-0 text-amber-300" /><span className="truncate">{nextGoalText}</span>
      </p>
      {game.money < 0 ? <p className="hidden rounded bg-red-500/20 px-2 py-0.5 text-red-200 xl:block">{copy.bankrupt}</p> : null}
    </div>
  );
}
