import type { CSSProperties, MouseEvent } from "react";
import type { CharacterId } from "./character-art";
import type { Recording } from "./demo";
import type { StageCopy } from "./copy";
import { characterName, managerColors, traineeStatus } from "./formation";
import LevelProgress from "./levels";
import Portrait from "./portrait";
import { idolLevelXp, managerLevelXp } from "./rehearsal";
import type { Agency, Training } from "./rehearsal";
import { candidates } from "./roster";

export default function FormationRoster({ copy, agency, xp, active, upcoming, completed, recording, gains, selected, controls, onSelect }: {
  copy: StageCopy;
  agency: Agency;
  xp: number;
  active: Training | null;
  upcoming: Training[];
  completed: Training[];
  recording: Recording | null;
  gains: Partial<Record<CharacterId, number>>;
  selected: CharacterId | null;
  controls: string;
  onSelect: (id: CharacterId, event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const members: { id: CharacterId; xp: number }[] = [{ id: "manager", xp }, ...agency.trainees];
  return (
    <aside aria-label={copy.agencyProfile} className="monster-stage-roster">
      <ul className="monster-stage-roster-list">
        {members.map(({ id, xp: characterXp }) => {
          const isManager = id === "manager";
          const name = characterName(id, agency.managerName);
          const colors = isManager ? managerColors : candidates[id];
          const status = isManager ? copy.manager : traineeStatus(copy, id, active, upcoming, completed, recording);
          const isWorking = active?.traineeId === id || recording?.lead.traineeId === id || recording?.support.traineeId === id;
          const gained = gains[id] ?? 0;
          return (
            <li key={id} data-character={id} data-active={isWorking} data-selected={selected === id}
              className="monster-stage-character"
              style={{ "--character-accent": colors.color, "--portrait-background": colors.background } as CSSProperties}>
              <div className="monster-stage-portrait">
                <Portrait id={id} className="h-[82%]" />
              </div>
              <div className="min-w-0">
                <p className="monster-stage-character-name">{name}</p>
                <p className="monster-stage-character-status">
                  {!isManager && <span aria-hidden="true" />}
                  {status}
                </p>
                <LevelProgress copy={copy} name={name} xp={characterXp} threshold={isManager ? managerLevelXp : idolLevelXp} />
                <p aria-live="polite" className="mt-0.5 text-xs font-bold text-[#c6efdb] empty:mt-0">{gained > 0 ? copy.levelsGained(gained) : null}</p>
              </div>
              <button type="button" aria-label={copy.openProfile(name)} aria-controls={controls} aria-expanded={selected === id}
                className="absolute inset-0 cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7cbe6]"
                onClick={event => onSelect(id, event)} />
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
