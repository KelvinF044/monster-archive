import type { StageCopy } from "./copy";
import { levelProgress } from "./rehearsal";

export default function LevelProgress({ copy, name, xp, threshold }: { copy: StageCopy; name: string; xp: number; threshold: number }) {
  const rank = levelProgress(xp, threshold);
  return (
    <div className="monster-stage-xp min-w-0 text-xs text-[#e7cee8]">
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <strong className="text-[#fae8f4]">{copy.level(rank.level)}</strong>
        <span className="tabular-nums">{rank.progress}/{threshold} XP</span>
      </div>
      <progress aria-label={name + " · " + copy.nextLevel} value={rank.progress} max={threshold} className="monster-stage-level block h-1.5 w-full overflow-hidden rounded-full" />
    </div>
  );
}
