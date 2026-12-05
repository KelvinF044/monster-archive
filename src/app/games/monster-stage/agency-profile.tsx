import { TraineeAttributes } from "./agency-setup";
import type { StageCopy } from "./copy";
import LevelProgress from "./levels";
import { idolLevelXp, managerLevelXp } from "./rehearsal";
import type { Agency, Training } from "./rehearsal";
import { candidates } from "./roster";

export default function AgencyProfile({ copy, agency, xp, active, completed }: {
  copy: StageCopy;
  agency: Agency;
  xp: number;
  active: Training | null;
  completed: Training[];
}) {
  return (
    <div className="space-y-2">
      <div className="rounded-lg border border-[#cda78056] bg-[#35252f] p-2">
        <p className="mb-1.5 break-words text-sm font-bold text-[#f9e4f2]">
          <span className="text-xs font-normal text-[#cdb4d2]">{copy.managerName} · </span>{agency.managerName}
        </p>
        <LevelProgress copy={copy} name={copy.manager} xp={xp} threshold={managerLevelXp} />
        <p className="mt-1 text-xs text-[#ecc3aa]">{copy.totalXp} <strong>{xp}</strong></p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {agency.trainees.map(member => {
          const person = candidates[member.id];
          const status = active?.traineeId === member.id ? copy.running
            : completed.some(session => session.traineeId === member.id) ? copy.rewardAvailable : copy.ready;
          return (
            <article key={member.id} aria-label={person.name} className="min-w-0 space-y-1.5 rounded-lg border border-[#bf93ba52] bg-[#2d2235] p-2">
              <h4 className="text-sm font-extrabold" style={{ color: person.color }}>{person.name}</h4>
              <p className="text-xs text-[#e2cce3]">{status}</p>
              <LevelProgress copy={copy} name={person.name} xp={member.xp} threshold={idolLevelXp} />
              <p className="text-xs text-[#e2cce3]">{copy.totalXp} <strong>{member.xp}</strong></p>
              <TraineeAttributes copy={copy} id={member.id} values={member.attributes} />
            </article>
          );
        })}
      </div>
      <p className="text-xs text-[#cdb4d2]">{copy.reserve} · {candidates[agency.reserve].name}</p>
    </div>
  );
}
