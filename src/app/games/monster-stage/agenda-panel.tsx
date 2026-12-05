import type { StageCopy } from "./copy";
import { agendaLimit } from "./rehearsal";
import type { Agency, StudioProgress, Training, TrainingPlan } from "./rehearsal";
import { attributes, candidates, isAttribute, isTraineeId } from "./roster";
import { formatClock } from "./use-studio";
import RehearsalReport from "./rehearsal-report";

const actionClass = "min-h-10 min-w-10 rounded-lg border border-[#c899b86b] text-sm font-bold text-[#f4d5ec] hover:bg-[#46304d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc] disabled:opacity-45";
const fieldClass = "mt-1 block min-h-10 w-full rounded-md border border-[#cf9db875] bg-[#221928] px-1.5 text-base text-[#f9e9f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc] lg:text-sm";

export default function AgendaPanel({ copy, agency, progress, upcoming, active, completed, recordingRemaining, pending, onEdit, onStart, onClaim }: {
  copy: StageCopy;
  agency: Agency;
  progress: StudioProgress;
  upcoming: Training[];
  active: Training | null;
  completed: Training[];
  pending: boolean;
  recordingRemaining: number;
  onEdit: (draft: TrainingPlan[]) => void;
  onStart: () => void;
  onClaim: (ids: string[]) => void;
}) {
  const { draft, mode, queue } = progress;
  const first = agency.trainees[0].id;

  function editItem(index: number, update: Partial<TrainingPlan>) {
    onEdit(draft.map((plan, i) => i === index ? { ...plan, ...update } : plan));
  }

  function moveItem(index: number, target: number) {
    const reordered = draft.slice();
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    onEdit(reordered);
  }

  return (
    <>
      {mode === "single" && <p className="text-sm text-[#e7cee8]">{copy.claimToSchedule}</p>}
      {mode === "agenda" && upcoming.length > 0 && (
        <ol aria-label={copy.agenda} className="space-y-1.5">
          {upcoming.map(rehearsal => (
            <li key={rehearsal.id} className="flex flex-wrap items-center justify-between gap-x-2 rounded-lg bg-[#2d2235] px-2.5 py-2 text-xs text-[#e7cee8]">
              <strong className="text-[#fae9f5]">{candidates[rehearsal.traineeId].name}{rehearsal.attribute && " · " + copy.attributes[rehearsal.attribute]}</strong>
              <span>{active?.id === rehearsal.id ? copy.running : copy.queued}</span>
            </li>
          ))}
        </ol>
      )}

      {progress.recording && <p className="mb-2 text-xs text-[#f3cfb1]">{copy.rehearsalAvailable(formatClock(recordingRemaining))}</p>}
      {queue.length === 0 && (
        <>
          <p className="mb-2 text-xs text-[#e7cee8]">{copy.agendaInstructions}</p>
          <div className="mb-2 flex flex-wrap gap-2">
            <button type="button" className={actionClass + " px-2.5 text-xs"} disabled={pending || draft.length >= agendaLimit} onClick={() => onEdit([...draft, { traineeId: first, attribute: candidates[first].specialty }])}>{copy.addRehearsal}</button>
            <button type="button" className="min-h-10 rounded-lg bg-[#dfaad7] px-2.5 text-xs font-extrabold text-[#29162f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc] disabled:opacity-45" disabled={pending || !draft.length || Boolean(progress.recording)} onClick={onStart}>{copy.startAgenda}</button>
          </div>
          <ol className="space-y-2">
            {draft.map((plan, index) => (
              <li key={index}>
                <fieldset disabled={pending} className="min-w-0 rounded-lg border border-[#bf93ba52] bg-[#2d2235] px-2 pb-2">
                  <legend className="px-1 text-xs font-bold text-[#f9e9f4]">{copy.planRow(index + 1)}</legend>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="min-w-0 text-xs font-semibold text-[#e7cee8]">
                      {copy.rehearsalTrainee}
                      <select value={plan.traineeId} className={fieldClass} onChange={event => {
                        if (isTraineeId(event.target.value)) editItem(index, { traineeId: event.target.value });
                      }}>
                        {agency.trainees.map(member => <option key={member.id} value={member.id}>{candidates[member.id].name}</option>)}
                      </select>
                    </label>
                    <label className="min-w-0 text-xs font-semibold text-[#e7cee8]">
                      {copy.rehearsalAttribute}
                      <select value={plan.attribute} className={fieldClass} onChange={event => {
                        if (isAttribute(event.target.value)) editItem(index, { attribute: event.target.value });
                      }}>
                        {attributes.map(attribute => <option key={attribute} value={attribute}>{copy.attributes[attribute]}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="mt-1.5 flex justify-end gap-1.5">
                    <button type="button" className={actionClass} disabled={index === 0} aria-label={copy.moveEarlier(index + 1)} onClick={() => moveItem(index, index - 1)}>↑</button>
                    <button type="button" className={actionClass} disabled={index === draft.length - 1} aria-label={copy.moveLater(index + 1)} onClick={() => moveItem(index, index + 1)}>↓</button>
                    <button type="button" className={actionClass} aria-label={copy.removeRehearsal(index + 1)} onClick={() => onEdit(draft.filter((_, i) => i !== index))}>×</button>
                  </div>
                </fieldset>
              </li>
            ))}
          </ol>
        </>
      )}
      <RehearsalReport copy={copy} progress={progress} completed={completed} pending={pending} onClaim={onClaim} />
    </>
  );
}
