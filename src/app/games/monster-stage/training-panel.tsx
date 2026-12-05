"use client";

import { useState } from "react";
import type { StageCopy } from "./copy";
import { attributeGain, attributes, candidates, isAttribute, isTraineeId } from "./roster";
import type { Attribute, TraineeId } from "./roster";
import { trainingReward, trainingSeconds } from "./training-store";
import type { StudioProgress } from "./training-store";

const fieldClass = "mt-1 block min-h-11 w-full rounded-lg border border-[#cf9db875] bg-[#21182a] px-2 text-base text-[#f9e9f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ecacd4] lg:text-sm";

export default function TrainingPanel({ copy, progress, remaining, pending, onStart, onClaim }: {
  copy: StageCopy;
  progress: StudioProgress;
  remaining: number;
  pending: boolean;
  onStart: (traineeId: TraineeId, attribute: Attribute) => void;
  onClaim: (id: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<TraineeId | null>(null);
  const [selectedAttribute, setSelectedAttribute] = useState<Attribute | null>(null);
  const { agency, training, lastClaim } = progress;
  const chosen = agency?.trainees.find(member => member.id === selectedId) ?? agency?.trainees[0];
  const attribute = selectedAttribute ?? (chosen ? candidates[chosen.id].specialty : null);
  const running = training !== null && remaining > 0;
  const complete = training !== null && remaining === 0;
  const gain = chosen && attribute ? attributeGain(chosen.id, attribute) : null;
  const change = lastClaim?.change;

  return (
    <>
      {training ? (
        <p className="text-sm font-bold text-[#f4deef]">
          {candidates[training.traineeId].name}{training.attribute && ` · ${copy.attributes[training.attribute]}`} · {complete ? copy.complete : copy.running}
        </p>
      ) : chosen && attribute && (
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
      {!running && (
        <button type="button" disabled={pending || (!complete && (!chosen || !attribute))} onClick={() => {
          if (training) onClaim(training.id);
          else if (chosen && attribute) onStart(chosen.id, attribute);
        }} className={`mt-2.5 min-h-11 w-full rounded-lg px-3 text-center text-sm font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc] disabled:opacity-60 ${complete ? "bg-[#b5efd0] text-[#14271f] hover:bg-[#d4f6e1]" : "bg-[#d9a0d4] text-[#2e1739] hover:bg-[#edb9e8]"}`}>
          {complete ? copy.claim(trainingReward) : copy.start}
        </button>
      )}
      <p role="status" className="mt-1 text-xs font-bold text-[#b5efd0] empty:hidden">
        {!training && lastClaim && change &&
          `${candidates[lastClaim.traineeId].name} · ${copy.attributeResult(copy.attributes[change.attribute], change.before, change.after)} · +${lastClaim.xp} XP`}
      </p>
    </>
  );
}
