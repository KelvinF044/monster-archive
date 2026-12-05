"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import NavigationLink from "@/components/NavigationLink";
import AgencySetup, { TraineeAttributes } from "./agency-setup";
import { stageCopy } from "./copy";
import OfficeCanvas from "./office-canvas";
import { candidates } from "./roster";
import TrainingPanel from "./training-panel";
import { claimTraining, createAgency, startTraining } from "./training-store";
import useStudio from "./use-studio";
import "./office.css";

type OfficeArea = "desk" | "rehearsal";

const markerClass = "inline-flex max-w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 rounded-md border border-[#ebc2e073] bg-[#211827f5] px-2.5 py-1.5 text-center text-xs leading-tight font-bold text-[#f9e4f2] shadow-md data-[selected=true]:border-[#f4c2e0] data-[selected=true]:bg-[#512f4c]";

export default function MonsterStage({ signedIn }: { signedIn: boolean }) {
  const { locale } = useLanguage();
  const copy = stageCopy[locale];
  const { progress, pending, storageError, running, remaining, clock, complete, save, refresh } = useStudio();
  const [sceneError, setSceneError] = useState(false);
  const [selectedArea, setSelectedArea] = useState<OfficeArea | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const panelToggle = useRef<HTMLButtonElement>(null);
  const reportSceneError = useCallback(() => setSceneError(true), []);

  const agency = progress?.agency ?? null;
  const session = progress?.training ?? null;
  const activity = useMemo(() => ({
    roster: agency?.trainees.map(member => member.id) ?? [],
    rehearsal: session?.traineeId ?? null,
    running,
  }), [agency, session, running]);
  const xp = progress ? new Intl.NumberFormat(locale).format(progress.xp) : "—";
  const isDesk = selectedArea === "desk";

  function selectArea(area: OfficeArea) {
    setPanelOpen(selectedArea !== area || !panelOpen);
    setSelectedArea(area);
  }

  const dashboard = (
    <div className="flex flex-wrap items-center justify-end gap-1.5 text-xs sm:gap-2">
      {running && session && (
        <div className="flex items-center gap-1.5 rounded-lg border border-[#bf93ba52] bg-[#291e34] px-2 py-1.5 text-[#f4deef] sm:gap-2 sm:px-3">
          <span>{candidates[session.traineeId].name} · {copy.running}</span>
          <span role="timer" aria-label={copy.remaining} className="font-mono font-bold tabular-nums text-[#faecf7]">{clock}</span>
        </div>
      )}
      <div className="flex items-center gap-1.5 rounded-lg border border-[#ce9e7f57] bg-[#38272f] px-2 py-1.5 text-[#ecc3aa] sm:gap-2 sm:px-3">
        <span>{copy.totalXp}</span>
        <strong aria-live="polite" className="tabular-nums text-[#f8d5ad]">{xp}</strong>
      </div>
    </div>
  );

  const trainingControls = progress && (
    <TrainingPanel copy={copy} progress={progress} remaining={remaining} pending={pending}
      onStart={(id, attribute) => {
        panelToggle.current?.focus({ preventScroll: true });
        void save(() => startTraining(id, attribute));
      }}
      onClaim={id => void save(() => claimTraining(id))}
    />
  );

  return (
    <main className="mx-auto w-full max-w-[100rem] px-3 pb-5 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-x-2 border-b border-[#e4b8ed1f] py-2 sm:min-h-15 sm:gap-x-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 sm:gap-x-3">
          <h1 className="text-sm leading-tight font-black tracking-[.06em] text-[#f9f0f5] sm:text-xl">
            MONSTER <span className="text-[#e7a4c0]">STAGE</span>
          </h1>
          <span className="rounded-md border border-[#c3896740] bg-[#38252f] px-1.5 py-0.5 text-[0.68rem] font-semibold text-[#f0bd99]">Alpha</span>
        </div>
        <div className="ms-auto flex shrink-0 items-center gap-2 sm:gap-4">
          {signedIn ? (
            <span className="max-w-22 text-end text-xs leading-tight font-medium text-[#c9bed2] sm:max-w-none sm:text-sm">{copy.connected}</span>
          ) : (
            <NavigationLink href="/login?next=monster-stage" prefetch={false} className="rounded-sm py-2 text-xs font-bold text-[#e4c5e9] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc] sm:text-sm">
              {copy.signIn}
            </NavigationLink>
          )}
          <NavigationLink
            href="/"
            aria-label={copy.home}
            title={copy.home}
            className="grid size-11 place-items-center rounded-xl border border-[#c897da4d] bg-[#281b31] text-[#f5d4e9] hover:bg-[#412849] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eca8cc]"
          >
            <span className="relative mt-1 size-3.5 rounded-xs border-2 border-t-0" aria-hidden="true">
              <span className="absolute -top-1.5 -left-[2px] size-[13px] translate-x-px rotate-45 rounded-tl-xs border-s-2 border-t-2" />
              <span className="absolute bottom-0 left-1/2 h-1.5 w-1 -translate-x-1/2 bg-current" />
            </span>
          </NavigationLink>
        </div>
      </header>

      {!progress ? (
        <div className="mx-auto mt-5 max-w-5xl">
          {storageError ? <button type="button" onClick={() => void refresh()} className="min-h-11 rounded-lg border border-[#ce98c7] px-4 text-sm font-bold hover:bg-[#3e2a45]">{copy.retry}</button>
            : <p role="status" className="text-sm text-[#e5cce5]">{copy.loading}</p>}
        </div>
      ) : !agency ? (
        <>
          <div className="mx-auto mt-3 max-w-5xl">{dashboard}</div>
          {session ? (
            <section aria-labelledby="legacy-training" className="mx-auto mt-4 max-w-lg rounded-2xl border border-[#c899b84d] bg-[#221829] p-4 sm:p-6">
              <h2 id="legacy-training" className="text-xl font-extrabold text-[#fae9f5]">{copy.legacyTraining}</h2>
              <p className="mt-1 mb-4 text-sm text-[#dbc4df]">{copy.legacyHelp}</p>
              {trainingControls}
            </section>
          ) : <AgencySetup copy={copy} pending={pending} lastClaim={progress.lastClaim} onCreate={(name, selection) => void save(() => createAgency(name, selection))} />}
        </>
      ) : (
        <section aria-labelledby="studio-heading" className="monster-stage-office">
          <div className="flex min-h-12 items-center justify-between gap-2 py-1.5">
            <h2 id="studio-heading" className="text-sm font-bold text-[#f6e2f2] sm:text-base">{copy.office}</h2>
            <p role="status" className="sr-only">{complete ? copy.rewardAvailable : ""}</p>
            {dashboard}
          </div>
          <div className="relative">
            <div className="rounded-xl border border-[#bf93ba59] bg-[#211725] shadow-[0_14px_38px_#08071066]">
              <div className="relative aspect-video overflow-hidden rounded-[inherit] bg-[url('/monster-stage/office.webp')] bg-cover bg-center">
                <OfficeCanvas activity={activity} onError={reportSceneError} />
                <button type="button" className="monster-stage-hotspot monster-stage-desk" aria-expanded={isDesk && panelOpen} aria-controls={selectedArea ? "studio-actions" : undefined} onClick={() => selectArea("desk")}>
                  <span className={markerClass} data-selected={isDesk && panelOpen}>
                    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#edb386]" />
                    {copy.desk}
                  </span>
                </button>
                <button type="button" className="monster-stage-hotspot monster-stage-rehearsal" aria-label={copy.trainingArea} aria-describedby={complete ? "rehearsal-reward" : undefined} aria-expanded={selectedArea === "rehearsal" && panelOpen} aria-controls={selectedArea ? "studio-actions" : undefined} onClick={() => selectArea("rehearsal")}>
                  <span className="flex max-w-full flex-col items-center gap-1">
                    <span className={markerClass} data-selected={selectedArea === "rehearsal" && panelOpen}>
                      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#d4a2eb]" />
                      {copy.trainingArea}
                    </span>
                    {complete && <span id="rehearsal-reward" className="rounded-md border border-[#b5efd0]/60 bg-[#21382d] px-2 py-1 text-center text-[0.68rem] leading-tight font-bold text-[#cbf6dc]">{copy.rewardAvailable}</span>}
                  </span>
                </button>
              </div>
            </div>

            {selectedArea !== null && (
              <section aria-labelledby="studio-actions-heading" className="monster-stage-actions mt-2 overflow-hidden rounded-xl border border-[#be94bb69] bg-[#1c1423fa] shadow-[0_12px_32px_#100d17a6] lg:mt-0" onKeyDown={(event) => {
                if (event.key !== "Escape" || !panelOpen) return;
                setPanelOpen(false);
                panelToggle.current?.focus();
              }}>
                <div className="flex items-center justify-between gap-3 px-3 sm:px-4">
                  <h3 id="studio-actions-heading" className="text-sm font-extrabold text-[#fae9f5]">{isDesk ? copy.agencyProfile : copy.training}</h3>
                  <button ref={panelToggle} type="button" aria-label={panelOpen ? copy.collapseActions : copy.expandActions} aria-controls="studio-actions" aria-expanded={panelOpen} onClick={() => setPanelOpen(!panelOpen)} className="grid size-11 shrink-0 place-items-center rounded-lg text-[#edc9e7] hover:bg-[#3a2745] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#eca8cc]">
                    <span aria-hidden="true" className={`size-2 border-e-2 border-b-2 ${panelOpen ? "-translate-y-0.5 rotate-45" : "translate-y-0.5 rotate-225"}`} />
                  </button>
                </div>
                <div id="studio-actions" hidden={!panelOpen} className="border-t border-[#bf93ba40] px-3 pt-2 pb-3 sm:px-4">
                  {isDesk ? (
                    <div className="space-y-2">
                      <p className="break-words text-sm font-bold text-[#f9e4f2]">
                        <span className="text-xs font-normal text-[#cdb4d2]">{copy.managerName} · </span>{agency.managerName}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {agency.trainees.map(member => {
                          const status = session?.traineeId === member.id ? (running ? copy.running : copy.rewardAvailable) : copy.ready;
                          return (
                            <article key={member.id} aria-label={candidates[member.id].name} className="min-w-0 rounded-lg border border-[#bf93ba52] bg-[#2d2235] p-2">
                              <h4 className="text-sm font-extrabold" style={{ color: candidates[member.id].color }}>{candidates[member.id].name}</h4>
                              <p className="mb-1 text-xs text-[#e2cce3]">{status}</p>
                              <TraineeAttributes copy={copy} id={member.id} values={member.attributes} />
                            </article>
                          );
                        })}
                      </div>
                      <p className="text-xs text-[#cdb4d2]">{copy.reserve} · {candidates[agency.reserve].name}</p>
                    </div>
                  ) : trainingControls}
                </div>
              </section>
            )}
          </div>
          {sceneError && <p className="mt-2 text-sm text-[#f4b5c5]" role="status">{copy.officeError}</p>}
        </section>
      )}
      <div className="mx-auto max-w-5xl">
        <p className="mt-2.5 text-xs text-[#d2bdd7]">{copy.local}</p>
        {storageError && <p className="mt-2 text-sm text-[#f4b5c5]" role="alert">{copy.storageError}</p>}
      </div>
    </main>
  );
}
