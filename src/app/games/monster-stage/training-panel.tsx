"use client";

import { useState } from "react";
import type { StageCopy } from "./copy";
import { attributeGain, attributes, candidates, isAttribute, isTraineeId } from "./roster";
import type { Attribute, TraineeId } from "./roster";
import { trainingReward, trainingSeconds } from "./rehearsal";
import type { StudioProgress, Training } from "./rehearsal";
import { formatClock } from "./use-studio";
import RehearsalReport from "./rehearsal-report";

const fieldClass = "mt-1 block min-h-11 w-full rounded-lg border border-[#cf9db875] bg-[#21182a] px-2 text-base text-[#f9e9f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ecacd4] lg:text-sm";

export default function TrainingPanel({ copy, progress, active, completed, remaining, recordingRemaining, pending, onStart, onClaim }: {
  copy: StageCopy;
  progress: StudioProgress;
  active: Training | null;
  completed: Training[];
  remaining: number;
  recordingRemaining: number;
  pending: boolean;
  onStart: (traineeId: TraineeId, attribute: Attribute) => void;
  onClaim: (ids: string[]) => void;
}) {
  const [selectedId, setSelectedId] = useState<TraineeId | null>(null);
  const [selectedAttribute, setSelectedAttribute] = useState<Attribute | null>(null);
  const { agency, mode, queue } = progress;
  const training = active ?? completed[0];
  const legacy = !agency && training;
  const chosen = agency?.trainees.find(member => member.id === selectedId) ?? agency?.trainees[0];
  const attribute = selectedAttribute ?? (chosen ? candidates[chosen.id].specialty : null);
  const running = Boolean(active);
  const gain = chosen && attribute ? attributeGain(chosen.id, attribute) : null;
  const canStart = !queue.length && chosen && attribute;

  return (
    <>
      {training ? (
        <p className="text-sm font-bold text-[#f4deef]">
          {candidates[training.traineeId].name}{training.attribute && ` · ${copy.attributes[training.attribute]}`} · {running ? copy.running : copy.complete}
        </p>
      ) : canStart && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-bold text-[#e7cee8]">
              {copy.rehearsalTrainee}
              <select value={chosen.id} disabled={pending} className={fieldClass} onChange={event => {
                if (isTraineeId(event.target.value)) {
                  setSelectedId(event.target.value);
                  setSelectedAttribute(null);
                }
              }}>
                {agency?.trainees.map(member => <option key={member.id} value={member.id}>{candidates[member.id].name}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-[#e7cee8]">
              {copy.rehearsalAttribute}
              <select value={attribute} disabled={pending} className={fieldClass} onChange={event => {
                if (isAttribute(event.target.value)) setSelectedAttribute(event.target.value);
              }}>
                {attributes.map(skill => <option key={skill} value={skill}>{copy.attributes[skill]}</option>)}
              </select>
            </label>
          </div>
          <p className="mt-2 text-xs font-semibold text-[#f6daeb]">
            {copy.attributes[attribute]} +{gain} · {trainingSeconds} s · +{trainingReward} XP
          </p>
          <p className="mt-0.5 text-xs text-[#cdb4d2]">{copy.gainRule}</p>
        </>
      )}

      {running && (
        <div role="progressbar" aria-label={copy.training} aria-valuemin={0} aria-valuemax={trainingSeconds} aria-valuenow={trainingSeconds - remaining} className="mt-3 h-2 rounded-full bg-[#40304b]">
          <div className="h-full rounded-full bg-[#dc9bbb] motion-safe:transition-[width]" style={{ width: `${(trainingSeconds - remaining) / trainingSeconds * 100}%` }} />
        </div>
      )}
      {mode === "agenda" && <p className="mt-2 text-xs text-[#cdb4d2]">{copy.useSchedule}</p>}
      {progress.recording && <p className="mt-2 text-xs text-[#f3cfb1]">{copy.rehearsalAvailable(formatClock(recordingRemaining))}</p>}
      {canStart && chosen && (
        <button type="button" disabled={pending || Boolean(progress.recording)} onClick={() => onStart(chosen.id, canStart)}
          className="mt-2.5 min-h-11 w-full rounded-lg bg-[#d9a0d4] px-3 text-sm font-extrabold text-[#2e1739] hover:bg-[#edb9e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc] disabled:opacity-60">
          {copy.start}
        </button>
      )}
      {legacy && !running ? (
        <button type="button" disabled={pending} onClick={() => onClaim([legacy.id])}
          className="mt-2.5 min-h-11 w-full rounded-lg bg-[#b5efd0] px-3 text-sm font-extrabold text-[#14271f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b5efd0] disabled:opacity-60">
          {copy.claim(trainingReward)}
        </button>
      ) : <RehearsalReport copy={copy} progress={progress} completed={completed} pending={pending} onClaim={onClaim} />}
    </>
  );
}
