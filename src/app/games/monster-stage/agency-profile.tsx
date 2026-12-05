import type { CSSProperties } from "react";
import { TraineeAttributes } from "./agency-setup";
import type { CharacterId } from "./character-art";
import type { Recording } from "./demo";
import type { StageCopy } from "./copy";
import { managerColors, traineeStatus } from "./formation";
import LevelProgress from "./levels";
import Portrait from "./portrait";
import { idolLevelXp, managerLevelXp } from "./rehearsal";
import type { Agency, Training } from "./rehearsal";
import { candidates } from "./roster";

export default function AgencyProfile({ copy, agency, xp, active, upcoming, completed, recording, character }: {
  copy: StageCopy;
  agency: Agency;
  xp: number;
  active: Training | null;
  upcoming: Training[];
  completed: Training[];
  recording: Recording | null;
  character?: CharacterId;
}) {
  const members = character ? agency.trainees.filter(member => member.id === character) : agency.trainees;
  const showManager = !character || character === "manager";
  return (
    <div className="space-y-2">
      {showManager && (
        <article aria-label={agency.managerName} className="rounded-lg border border-[#a7c8e94d] bg-[#273140] p-3"
          style={{ "--character-accent": managerColors.color } as CSSProperties}>
          <div className="mb-2 flex items-center gap-2.5">
            <div className="monster-stage-profile-portrait" style={{ background: managerColors.background }}>
              <Portrait id="manager" className="h-[85%]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#c8dae9]">{copy.manager}</p>
              <h4 className="monster-stage-full-name text-base font-extrabold text-[#faeff8]">{agency.managerName}</h4>
            </div>
          </div>
          <LevelProgress copy={copy} name={agency.managerName} xp={xp} threshold={managerLevelXp} />
          <p className="mt-1.5 text-xs text-[#e7cee8]">{copy.totalXp} <strong>{xp}</strong></p>
        </article>
      )}
      {members.length > 0 && (
        <div className={character ? "" : "grid grid-cols-2 gap-2"}>
          {members.map(member => {
            const person = candidates[member.id];
            return (
              <article key={member.id} aria-label={person.name} className="min-w-0 space-y-2 rounded-lg border border-[#bf93ba52] bg-[#2d2235] p-2"
                style={{ "--character-accent": person.color } as CSSProperties}>
                <div className="flex items-center gap-2">
                  <div className="monster-stage-profile-portrait" style={{ background: person.background }}>
                    <Portrait id={member.id} className="h-[85%]" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="monster-stage-full-name text-sm font-extrabold" style={{ color: person.color }}>{person.name}</h4>
                    <p className="text-xs text-[#e2cce3]">{traineeStatus(copy, member.id, active, upcoming, completed, recording)}</p>
                  </div>
                </div>
                <LevelProgress copy={copy} name={person.name} xp={member.xp} threshold={idolLevelXp} />
                <p className="text-xs text-[#e2cce3]">{copy.totalXp} <strong>{member.xp}</strong></p>
                <TraineeAttributes copy={copy} id={member.id} values={member.attributes} />
              </article>
            );
          })}
        </div>
      )}
      {!character && <p className="text-xs text-[#cdb4d2]">{copy.reserve} · {candidates[agency.reserve].name}</p>}
    </div>
  );
}
