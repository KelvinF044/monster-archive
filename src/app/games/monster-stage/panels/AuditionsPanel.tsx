import { IconLock } from "../icons";
import { ECONOMY, auditionLocked, openAudition, type AuditionKind, type GameState } from "../engine";
import type { Copy, MoneyFn } from "../ui/shared";
import PanelFade from "../ui/PanelFade";

/** Auditions tab: local, national and global calls with their lock reason. */
export default function AuditionsPanel({ game, setGame, copy, money }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; money: MoneyFn }) {
  const kinds: AuditionKind[] = ["local", "national", "global"];
  return (
    <PanelFade>
      <p className="mb-3 text-sm text-zinc-400">{copy.auditionsIntro}</p>
      <p className="mb-3 text-sm font-semibold text-violet-200">{copy.groupProgress(game.trainees.length)}</p>
      <div className="space-y-2">
        {kinds.map((kind) => {
          const lock = auditionLocked(kind, game);
          return (
            <article key={kind} className={`rounded-2xl border p-4 ${lock === "phase" ? "border-dashed border-white/15 opacity-60" : "border-white/10 bg-white/5"}`}>
              <p className="font-display text-xl text-zinc-100">{copy.auditionKinds[kind]}</p>
              <p className="mt-1 text-xs text-zinc-400">{copy.auditionDesc[kind]}</p>
              <button type="button" data-testid={`audition-open-${kind}`} disabled={Boolean(lock)} onClick={() => setGame(openAudition(game, kind))}
                className="mt-3 w-full rounded-full bg-violet-600 py-2 text-sm font-semibold enabled:hover:bg-violet-500 disabled:bg-white/10 disabled:text-zinc-400">
                {lock === "phase" ? <span className="inline-flex items-center justify-center gap-1.5"><IconLock size={16} duo={false} />{copy.lockedPhase}</span>
                  : lock === "cooldown" ? copy.lockedCooldown(game.auditionCooldown[kind] - game.day)
                    : lock === "money" ? copy.lockedMoney
                      : copy.open(money(ECONOMY.auditionCost[kind]))}
              </button>
            </article>
          );
        })}
      </div>
    </PanelFade>
  );
}
