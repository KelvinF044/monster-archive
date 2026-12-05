import type { StageCopy } from "./copy";
import { candidates } from "./roster";
import { applyRehearsals } from "./rehearsal";
import type { StudioProgress, Training } from "./rehearsal";

export default function RehearsalReport({ copy, progress, completed, pending, onClaim, embedded = false }: {
  copy: StageCopy;
  progress: StudioProgress;
  completed: Training[];
  pending: boolean;
  embedded?: boolean;
  onClaim: (ids: string[]) => void;
}) {
  const projected = applyRehearsals(progress, completed).receipts;
  const rows = [
    ...progress.receipts.map(receipt => ({ receipt, claimed: true })),
    ...projected.map(receipt => ({ receipt, claimed: false })),
  ];
  if (!rows.length) return null;

  return (
    <section aria-label={copy.report} className={embedded ? "space-y-2" : "mt-3 space-y-2 border-t border-[#bf93ba40] pt-3"}>
      {!embedded && <h4 className="text-sm font-extrabold text-[#fae9f5]">{copy.report}</h4>}
      <ol className="space-y-1.5">
        {rows.map(({ receipt, claimed }) => {
          const { change, levels, xp } = receipt;
          const name = candidates[receipt.traineeId].name;
          const managerUp = levels && levels.manager.after > levels.manager.before;
          const idolUp = levels?.idol && levels.idol.after > levels.idol.before;
          return (
            <li key={receipt.id} className="space-y-1 rounded-lg bg-[#2d2235] px-2.5 py-2 text-xs text-[#e7cee8]">
              <div className="flex flex-wrap items-center justify-between gap-x-2">
                <strong className="text-[#fae9f5]">{name}{change && " · " + copy.attributeResult(copy.attributes[change.attribute], change.before, change.after)}</strong>
                <span className={claimed ? "text-[#b9ebce]" : "text-[#f2c4e2]"}>{claimed ? copy.claimed : copy.unclaimed}</span>
              </div>
              <p>{copy.rewardXp(xp, levels?.idol ? name : null)}</p>
              {claimed && levels && (
                <p className="text-[#f3d1eb]">
                  {copy.manager} {copy.level(levels.manager.after)}{levels.idol && ` · ${name} ${copy.level(levels.idol.after)}`}
                </p>
              )}
              {claimed && managerUp && <p className="font-bold text-[#b9ebce]">{copy.levelUp(copy.manager, levels.manager.after)}</p>}
              {claimed && idolUp && levels.idol && <p className="font-bold text-[#b9ebce]">{copy.levelUp(name, levels.idol.after)}</p>}
            </li>
          );
        })}
      </ol>
      {projected.length > 0 && (
        <button type="button" disabled={pending} onClick={() => onClaim(projected.map(receipt => receipt.id))} className="min-h-11 w-full rounded-lg bg-[#b5efd0] px-3 text-sm font-extrabold text-[#14271f] hover:bg-[#d4f6e1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b5efd0] disabled:opacity-60">
          {copy.claimRewards}
        </button>
      )}
    </section>
  );
}
