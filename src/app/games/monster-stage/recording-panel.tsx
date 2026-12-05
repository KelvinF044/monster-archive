"use client";

import { useState } from "react";
import type { StageCopy } from "./copy";
import { arrangements, demoScore, recordingSeconds } from "./demo";
import type { Arrangement, Demo, Recording } from "./demo";
import type { Agency } from "./rehearsal";
import { candidates, isTraineeId } from "./roster";
import type { TraineeId } from "./roster";
import { formatClock } from "./use-studio";

const fieldClass = "mt-1 block min-h-11 w-full rounded-lg border border-[#cf9db875] bg-[#21182a] px-2 text-base text-[#f9e9f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ecacd4] lg:text-sm";
const pad = "rounded-lg border border-[#bf93ba45] bg-[#2d2235] p-2.5 text-xs text-[#ead9eb]";

function scoreLine(lead: number, support: number, score: number, label: string) {
  return (
    <p className="font-bold tabular-nums text-[#f6d3e9]">
      {label} <span className="ms-1">2 × {lead} + {support} = {score}</span>
    </p>
  );
}

function Cast({ copy, take }: { copy: StageCopy; take: Pick<Recording, "arrangement" | "lead" | "support"> }) {
  return (
    <dl className="mt-2 grid grid-cols-2 gap-1.5">
      {(["lead", "support"] as const).map(role => {
        const { traineeId, attribute } = take[role];
        return (
          <div key={role} className="rounded-md bg-[#23192b] px-2 py-1.5">
            <dt className="text-[#d7bdd9]">{copy[role]}</dt>
            <dd className="font-bold" style={{ color: candidates[traineeId].color }}>{candidates[traineeId].name}</dd>
            <dd className="tabular-nums">{copy.attributes[take.arrangement]} {attribute} × {role === "lead" ? 2 : 1} = {attribute * (role === "lead" ? 2 : 1)}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export default function RecordingPanel({ copy, agency, recording, demo, rehearsalRemaining, pending, onStart }: {
  copy: StageCopy;
  agency: Agency;
  recording: Recording | null;
  demo: Demo | null;
  rehearsalRemaining: number;
  pending: boolean;
  onStart: (arrangement: Arrangement, lead: TraineeId, support: TraineeId) => void;
}) {
  const [arrangement, setArrangement] = useState<Arrangement>("vocal");
  const [selectedLead, setSelectedLead] = useState<TraineeId | null>(null);
  const [first, second] = agency.trainees;
  const lead = selectedLead === second.id ? second : first;
  const support = lead === first ? second : first;
  const preview = { arrangement, lead: { traineeId: lead.id, attribute: lead.attributes[arrangement] },
    support: { traineeId: support.id, attribute: support.attributes[arrangement] } };

  function pickRole(role: "lead" | "support", id: TraineeId) {
    setSelectedLead(role === "lead" ? id : id === first.id ? second.id : first.id);
  }

  return (
    <div className="space-y-3">
      {recording ? (
        <section aria-label={copy.recording} className={pad}>
          <p className="font-bold text-[#fae6f4]">{copy.recording} · {copy.attributes[recording.arrangement]}</p>
          <Cast copy={copy} take={recording} />
        </section>
      ) : (
        <>
          <div role="group" aria-label={copy.arrangement} className="grid grid-cols-2 gap-1.5">
            {arrangements.map(option => (
              <button key={option} type="button" aria-pressed={arrangement === option} onClick={() => setArrangement(option)}
                className="min-h-11 rounded-lg border border-[#cf9db875] px-2 text-sm font-bold text-[#fae9f5] aria-pressed:bg-[#503454] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ecacd4]">{copy.attributes[option]}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(["lead", "support"] as const).map(role => (
              <label key={role} className="text-xs font-bold text-[#ead9eb]">
                {copy[role]}
                <select value={preview[role].traineeId} className={fieldClass} onChange={event => {
                  if (isTraineeId(event.target.value)) pickRole(role, event.target.value);
                }}>
                  {agency.trainees.map(member => <option key={member.id} value={member.id}>{candidates[member.id].name}</option>)}
                </select>
              </label>
            ))}
          </div>
          <div className={pad}>
            {scoreLine(preview.lead.attribute, preview.support.attribute, demoScore(preview.lead.attribute, preview.support.attribute), copy.score)}
            <Cast copy={copy} take={preview} />
          </div>
          {rehearsalRemaining > 0 && <p className="text-xs text-[#f3cfb1]">{copy.studioAvailable(formatClock(rehearsalRemaining))}</p>}
          <button type="button" disabled={pending || rehearsalRemaining > 0} onClick={() => onStart(arrangement, lead.id, support.id)}
            className="min-h-11 w-full rounded-lg bg-[#dfaad7] px-3 text-sm font-extrabold text-[#29162f] hover:bg-[#f1c4e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ecacd4] disabled:opacity-50">
            {copy.recordDemo} · {copy.recordingDuration(recordingSeconds)}
          </button>
        </>
      )}

      <section aria-label={copy.activeDemo} aria-live="polite" className={pad}>
        <h4 className="text-sm font-extrabold text-[#fae9f5]">{copy.activeDemo}</h4>
        {demo ? (
          <>
            <p className="mt-1 font-semibold text-[#fae6f4]">{copy.arrangement} · {copy.attributes[demo.arrangement]}</p>
            {scoreLine(demo.lead.attribute, demo.support.attribute, demo.score, copy.score)}
            <Cast copy={copy} take={demo} />
            <p className="mt-2 text-[#e7cee8]">
              {demo.support.attribute > demo.lead.attribute ? copy.swapAdvice(candidates[demo.support.traineeId].name)
                : copy.trainingAdvice(candidates[demo.support.traineeId].name, copy.attributes[demo.arrangement])}
            </p>
          </>
        ) : <p className="mt-1 text-[#dbc4df]">{copy.noDemo}</p>}
      </section>
    </div>
  );
}
