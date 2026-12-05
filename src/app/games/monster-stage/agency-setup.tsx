"use client";

import { useEffect, useRef, useState } from "react";
import { characterHeight, characterWidth, paintCharacter } from "./character-art";
import type { StageCopy } from "./copy";
import { attributes, candidateIds, candidates, initialAttributes, managerNameLimit, specialtyAdvantage } from "./roster";
import type { Attributes, TraineeId } from "./roster";
import type { TrainingReceipt } from "./training-store";

export function TraineeAttributes({ id, values, copy }: { id: TraineeId; values: Attributes; copy: StageCopy }) {
  return (
    <dl className="grid grid-cols-3 gap-1 text-center">
      {attributes.map(attribute => (
        <div key={attribute} className={`rounded-md px-1 py-1.5 ${candidates[id].specialty === attribute ? "bg-[#48324e] text-[#ffdcf4]" : "bg-[#221928] text-[#f2e4f0]"}`}>
          <dt className="text-xs">{copy.attributes[attribute]}</dt>
          <dd className="font-bold tabular-nums">{values[attribute]}</dd>
        </div>
      ))}
    </dl>
  );
}

function Portrait({ id }: { id: TraineeId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, characterWidth, characterHeight);
    paintCharacter(ctx, id);
  }, [id]);
  return <canvas ref={canvas} width={characterWidth} height={characterHeight} className="h-[3.7rem] w-auto [image-rendering:pixelated]" aria-hidden="true" />;
}

export default function AgencySetup({ copy, pending, lastClaim, onCreate }: {
  copy: StageCopy;
  pending: boolean;
  lastClaim: TrainingReceipt | null;
  onCreate: (managerName: string, selected: readonly TraineeId[]) => void;
}) {
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<TraineeId[]>([]);

  function toggle(id: TraineeId) {
    setSelected(current => {
      if (current.includes(id)) return current.filter(member => member !== id);
      return current.length < 2 ? [...current, id] : current;
    });
  }

  return (
    <section aria-labelledby="agency-creation" className="mx-auto mt-5 max-w-5xl rounded-2xl border border-[#c899b84d] bg-[#221829] p-4 shadow-[0_14px_38px_#08071066] sm:mt-8 sm:p-7">
      <h2 id="agency-creation" className="text-2xl font-black tracking-tight text-[#fff1f7] sm:text-4xl">{copy.createAgency}</h2>
      <p className="mt-1.5 text-sm text-[#dbc4df]">{copy.creationHelp}</p>
      {lastClaim && !lastClaim.change && (
        <p role="status" className="mt-3 text-sm font-bold text-[#bcf0ce]">{copy.previousReward(candidates[lastClaim.traineeId].name, lastClaim.xp)}</p>
      )}

      <form className="mt-5 space-y-5" onSubmit={event => {
        event.preventDefault();
        if (!pending && name.trim() && selected.length === 2) onCreate(name, selected);
      }}>
        <label className="block max-w-md text-sm font-semibold text-[#f4deef]">
          {copy.managerName}
          <input value={name} onChange={event => setName(event.target.value)} autoComplete="off" required maxLength={managerNameLimit} className="mt-2 block min-h-11 w-full rounded-lg border border-[#dfb5d46b] bg-[#150f1b] px-3 text-base text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ecacd4]" />
        </label>
        <fieldset disabled={pending} className="min-w-0">
          <legend className="text-base font-extrabold text-[#f8e6f2]">{copy.candidates}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3 sm:gap-3">
            {candidateIds.map(id => {
              const candidate = candidates[id];
              const checked = selected.includes(id);
              return (
                <label key={id} className="relative block cursor-pointer">
                  <input type="checkbox" aria-label={candidate.name} checked={checked} disabled={!checked && selected.length >= 2} onChange={() => toggle(id)} className="peer sr-only" />
                  <div className="h-full rounded-xl border border-[#cf9db858] bg-[#2c2034] p-2.5 transition-colors peer-checked:border-[#f6b9e0] peer-checked:bg-[#3e2a45] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#f9c5e8] peer-disabled:opacity-65 sm:p-3">
                    <div className="flex items-center gap-2.5 pb-2">
                      <div style={{ backgroundColor: candidate.background }} className="grid size-[3.7rem] shrink-0 place-items-center overflow-hidden rounded-lg">
                        <Portrait id={id} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-black text-[#fbebf6]">{candidate.name}</p>
                        <p className="text-xs font-semibold" style={{ color: candidate.color }}>{copy.specialty} · {copy.attributes[candidate.specialty]} +{specialtyAdvantage}</p>
                      </div>
                      <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-md border border-[#dfb0d299] text-sm text-[#ffd6ee]">{checked ? "✓" : ""}</span>
                    </div>
                    <TraineeAttributes id={id} values={initialAttributes(id)} copy={copy} />
                  </div>
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p aria-live="polite" className="text-sm font-semibold text-[#e5cce5]">{copy.selected(selected.length)}</p>
          <button type="submit" disabled={pending || !name.trim() || selected.length !== 2} className="min-h-11 rounded-lg bg-[#dfaad7] px-4 text-sm font-black text-[#29162f] hover:bg-[#f1c4e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f9c5e8] disabled:bg-[#3e2e49] disabled:text-[#d8c6dd]">{copy.confirm}</button>
        </div>
      </form>
    </section>
  );
}
