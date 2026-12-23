import { useLanguage } from "@/components/LanguageProvider";

import { IconLock } from "../icons";
import { ECONOMY, ROSTER_MAX, auditionLocked, openAudition, rosterRoom, type AuditionKind, type GameState } from "../engine";
import { getR4Copy } from "../r4-copy";
import { getP5StageCopy } from "../stage/p5-stage-copy";
import type { Copy, MoneyFn } from "../ui/shared";
import PanelFade from "../ui/PanelFade";

/** Auditions tab: local, national and global calls with their lock reason. */
export default function AuditionsPanel({ game, setGame, copy, money }: { game: GameState; setGame: (g: GameState) => void; copy: Copy; money: MoneyFn }) {
  const kinds: AuditionKind[] = ["local", "national", "global"];
  const { locale } = useLanguage();
  const r4 = getR4Copy(locale), locks = getP5StageCopy(locale).locks;
  const full = rosterRoom(game) === 0;
  return (
    <PanelFade>
      <p className="mb-3 text-sm text-zinc-400">{copy.auditionsIntro}</p>
      <p className="mb-1 text-sm font-semibold text-violet-200">{copy.groupProgress(game.trainees.length)}</p>
      <p data-testid="roster-count" className="mb-3 text-xs text-zinc-400">{r4.rosterCount(game.trainees.length, ROSTER_MAX)}</p>
      {full ? <p data-testid="roster-full" role="status" className="mb-3 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">{r4.rosterFull(ROSTER_MAX)}</p> : null}
      <div className="space-y-2">
        {kinds.map((kind) => {
          const lock = auditionLocked(kind, game);
          return (
            <article key={kind} className={`rounded-2xl border p-4 ${lock === "phase" ? "border-dashed border-white/15 opacity-60" : "border-white/10 bg-white/5"}`}>
              <p className="font-display text-xl text-zinc-100">{copy.auditionKinds[kind]}</p>
              <p className="mt-1 text-xs text-zinc-400">{copy.auditionDesc[kind]}</p>
              {kind === "national" && lock === "phase" ? <p data-testid="national-locked" className="mt-1 text-xs font-semibold text-amber-200">{r4.nationalLocked}</p> : null}
              {kind === "global" ? <p data-testid="global-note" className="mt-1 text-xs font-semibold text-amber-200">{lock === "phase" ? locks.global : locks.globalOpen}</p> : null}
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
