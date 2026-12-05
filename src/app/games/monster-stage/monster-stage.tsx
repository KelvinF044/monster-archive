"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import NavigationLink from "@/components/NavigationLink";
import AgencyProfile from "./agency-profile";
import AgencySetup from "./agency-setup";
import AgendaPanel from "./agenda-panel";
import type { CharacterId } from "./character-art";
import { stageCopy } from "./copy";
import { characterName } from "./formation";
import FormationRoster from "./formation-roster";
import LevelProgress from "./levels";
import OfficeCanvas from "./office-canvas";
import RecordingPanel from "./recording-panel";
import RehearsalReport from "./rehearsal-report";
import { roomBackgrounds, rooms } from "./rooms";
import type { StageRoom } from "./rooms";
import { managerLevelXp } from "./rehearsal";
import { candidates, isTraineeId } from "./roster";
import TrainingPanel from "./training-panel";
import { claimRehearsals, createAgency, startAgenda, startRecording, startTraining, updateAgenda } from "./training-store";
import useStudio, { formatClock } from "./use-studio";
import "./office.css";

type OfficeArea = "agenda" | "rehearsal" | "recording" | "report" | CharacterId;

const markerClass = "monster-stage-scene-label";

export default function MonsterStage({ signedIn }: { signedIn: boolean }) {
  const { locale } = useLanguage();
  const copy = stageCopy[locale];
  const { progress, pending, storageError, remaining, recordingRemaining, agendaRemaining, timeline, save, refresh } = useStudio();
  const { active, upcoming, completed } = timeline;
  const complete = completed.length > 0;
  const [room, setRoom] = useState<StageRoom>("office");
  const [sceneError, setSceneError] = useState(false);
  const [selectedArea, setSelectedArea] = useState<OfficeArea | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [levelGains, setLevelGains] = useState<Partial<Record<CharacterId, number>>>({});
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const panelTrigger = useRef<HTMLButtonElement>(null);
  const roomTrigger = useRef<HTMLButtonElement>(null);
  const rehearsalTrigger = useRef<HTMLButtonElement>(null);
  const recordingTrigger = useRef<HTMLButtonElement>(null);
  const reportSceneError = useCallback(() => setSceneError(true), []);

  const agency = progress?.agency ?? null;
  const recording = progress?.recording ?? null;
  const session = active ?? completed[0];
  const activity = useMemo(() => ({
    roster: (agency?.trainees ?? []).map(member => member.id).filter(id => room === "office" ? !recording : id !== active?.traineeId),
    rehearsal: room === "studio" ? recording?.lead.traineeId ?? null : active?.traineeId ?? null,
    support: room === "studio" ? recording?.support.traineeId ?? null : null,
  }), [agency, active, recording, room]);
  const xp = progress ? new Intl.NumberFormat(locale).format(progress.xp) : "—";
  const character = selectedArea === "manager" || isTraineeId(selectedArea) ? selectedArea : null;
  const panelTitle = character && agency ? characterName(character, agency.managerName)
    : selectedArea === "agenda" ? copy.agenda
    : selectedArea === "recording" ? copy.demoControls
    : selectedArea === "report" ? copy.report
    : copy.training;

  useEffect(() => {
    if (panelOpen) panelHeading.current?.focus({ preventScroll: true });
  }, [panelOpen, selectedArea]);

  async function claim(ids: string[]) {
    panelHeading.current?.focus({ preventScroll: true });
    const result = await save(() => claimRehearsals(ids));
    if (!result) return;
    const gains: Partial<Record<CharacterId, number>> = {};
    for (const receipt of result.receipts) {
      if (!receipt.levels || !ids.includes(receipt.id)) continue;
      const { manager, idol } = receipt.levels;
      gains.manager = (gains.manager ?? 0) + manager.after - manager.before;
      if (idol) gains[receipt.traineeId] = (gains[receipt.traineeId] ?? 0) + idol.after - idol.before;
    }
    setLevelGains(gains);
  }

  function closePanel() {
    setPanelOpen(false);
    const trigger = panelTrigger.current;
    (trigger?.isConnected ? trigger : rehearsalTrigger.current ?? recordingTrigger.current ?? roomTrigger.current)
      ?.focus({ preventScroll: true });
  }

  function selectArea(area: OfficeArea, trigger: HTMLButtonElement) {
    if (selectedArea === area && panelOpen) {
      closePanel();
      return;
    }
    panelTrigger.current = trigger;
    setSelectedArea(area);
    setPanelOpen(true);
  }

  function changeRoom(next: StageRoom) {
    if (room === next) return;
    setRoom(next);
    setSceneError(false);
    setPanelOpen(false);
    setSelectedArea(null);
  }

  const dashboard = (
    <div className="monster-stage-live">
      {active && (
        <div className="monster-stage-live-pill monster-stage-live-active">
          <span>{candidates[active.traineeId].name} · {copy.running}</span>
          <span role="timer" aria-label={copy.remaining} className="font-mono text-[0.82rem] font-bold tabular-nums">{formatClock(remaining)}</span>
        </div>
      )}
      {recording && (
        <div className="monster-stage-live-pill monster-stage-live-active">
          <span>{copy.recording} · {candidates[recording.lead.traineeId].name}</span>
          <span role="timer" aria-label={copy.recordingTime} className="font-mono text-[0.82rem] font-bold tabular-nums">{formatClock(recordingRemaining)}</span>
        </div>
      )}
      {progress?.mode === "agenda" && upcoming.length > 0 && (
        <span className="monster-stage-live-pill">{copy.queueCount(upcoming.length)}</span>
      )}
      {agency && complete && (
        <button type="button" aria-expanded={panelOpen && selectedArea === "report"} aria-controls="studio-actions" onClick={event => selectArea("report", event.currentTarget)}
          className="monster-stage-live-pill monster-stage-live-reward focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6efdb]">{copy.rewardAvailable}</button>
      )}
      {progress && !agency && (
        <div className="min-w-28 rounded-lg border border-[#ce9e7f57] bg-[#38272f] px-2 py-1.5 sm:px-3">
          <p className="mb-1 text-[#ecc3aa]">{copy.manager} · <span>{copy.totalXp} <strong aria-live="polite">{xp}</strong></span></p>
          <LevelProgress copy={copy} name={copy.manager} xp={progress.xp} threshold={managerLevelXp} />
        </div>
      )}
    </div>
  );

  const trainingControls = progress && (
    <TrainingPanel copy={copy} progress={progress} active={active} completed={completed} remaining={remaining} recordingRemaining={recordingRemaining} pending={pending}
      onStart={(id, attribute) => {
        panelHeading.current?.focus({ preventScroll: true });
        void save(() => startTraining(id, attribute));
      }}
      onClaim={ids => void claim(ids)}
    />
  );

  return (
    <main className="monster-stage-app mx-auto w-full max-w-[108rem] px-3 pb-4 sm:px-4" data-playing={Boolean(agency)}>
      <header className="monster-stage-titlebar flex min-h-14 items-center justify-between gap-x-2 border-b border-[#e4b8ed1f] py-2 sm:min-h-15 sm:gap-x-4">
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
          ) : <AgencySetup copy={copy} pending={pending} lastClaim={progress.receipts.at(-1) ?? null} onCreate={(name, selection) => void save(() => createAgency(name, selection))} />}
        </>
      ) : (
        <section aria-labelledby="studio-heading" className="monster-stage-office">
          <div className="monster-stage-office-header">
            <h2 id="studio-heading" className="sr-only">{room === "office" ? copy.office : copy.studioRoom}</h2>
            <div role="group" aria-label={copy.shortcuts} className="monster-stage-rooms">
              {rooms.map(option => (
                <button key={option} ref={room === option ? roomTrigger : undefined} type="button" aria-pressed={room === option} onClick={() => changeRoom(option)}
                  className="monster-stage-room focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc]">
                  {option === "office" ? copy.officeRoom : copy.studioRoom}
                </button>
              ))}
              <button type="button" aria-expanded={selectedArea === "agenda" && panelOpen} aria-controls="studio-actions" onClick={event => selectArea("agenda", event.currentTarget)}
                className="monster-stage-room monster-stage-agenda focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc]">
                {copy.agenda}
              </button>
            </div>
            <p role="status" className="sr-only">{complete ? copy.rewardAvailable : ""}</p>
            {dashboard}
          </div>
          <div className="monster-stage-workspace">
            <FormationRoster copy={copy} agency={agency} xp={progress.xp} active={active} upcoming={upcoming} completed={completed} recording={recording}
              gains={levelGains} selected={panelOpen ? character : null} controls="studio-actions"
              onSelect={(id, event) => selectArea(id, event.currentTarget)} />

            <div className="monster-stage-scene" data-room={room}>
              <div className="monster-stage-world" style={{ backgroundImage: `url(${roomBackgrounds[room]})` }}>
                <OfficeCanvas key={room} room={room} activity={activity} onError={reportSceneError} />
                {room === "office" ? (
                  <>
                    <button type="button" className="monster-stage-hotspot monster-stage-desk" aria-expanded={selectedArea === "agenda" && panelOpen} aria-controls="studio-actions" onClick={event => selectArea("agenda", event.currentTarget)}>
                      <span className={markerClass} data-selected={selectedArea === "agenda" && panelOpen}>
                        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#edb386]" />
                        {copy.desk}
                      </span>
                    </button>
                    <button ref={rehearsalTrigger} type="button" className="monster-stage-hotspot monster-stage-rehearsal" aria-expanded={selectedArea === "rehearsal" && panelOpen} aria-controls="studio-actions" onClick={event => selectArea("rehearsal", event.currentTarget)}>
                      <span className={markerClass} data-selected={selectedArea === "rehearsal" && panelOpen}>
                        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#d4a2eb]" />
                        {copy.trainingArea}
                      </span>
                    </button>
                  </>
                ) : (
                  <>
                    {recording && <div className="monster-stage-rec" aria-hidden="true">REC</div>}
                    <button ref={recordingTrigger} type="button" className="monster-stage-hotspot monster-stage-microphone" aria-expanded={selectedArea === "recording" && panelOpen} aria-controls="studio-actions" onClick={event => selectArea("recording", event.currentTarget)}>
                      <span className={markerClass} data-selected={selectedArea === "recording" && panelOpen}>
                        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#e7a1bd]" />
                        {copy.recordDemo}
                      </span>
                    </button>
                  </>
                )}
              </div>
              {sceneError && <p className="absolute inset-x-2 bottom-2 rounded-lg bg-[#211827] p-2 text-sm text-[#f4b5c5]" role="status">{copy.officeError}</p>}
            </div>

            <section id="studio-actions" hidden={!panelOpen} aria-labelledby="studio-actions-heading" className="monster-stage-actions" onKeyDown={event => {
              if (event.key === "Escape") closePanel();
            }}>
              <header className="flex items-center justify-between gap-2 px-2.5 sm:px-3">
                <h3 ref={panelHeading} id="studio-actions-heading" tabIndex={-1} className="monster-stage-full-name min-w-0 py-2 text-sm font-extrabold text-[#fae9f5] focus:outline-none">{panelTitle}</h3>
                <button type="button" aria-label={copy.collapseActions} className="grid size-11 shrink-0 place-items-center rounded-lg text-[#edc9e7] hover:bg-[#3a2745] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#eca8cc]" onClick={closePanel}>
                  <span aria-hidden="true" className="monster-stage-collapse-icon size-2 border-e-2 border-b-2" />
                </button>
              </header>
              {panelOpen && (
                <div className="monster-stage-contents border-t border-[#bf93ba40] px-2.5 pt-2 pb-3 sm:px-3">
                  {selectedArea === "agenda" ? (
                    <AgendaPanel copy={copy} agency={agency} progress={progress} active={active} upcoming={upcoming} completed={completed} recordingRemaining={recordingRemaining} pending={pending}
                      onEdit={draft => void save(() => updateAgenda(progress.draft, draft))}
                      onStart={() => {
                        panelHeading.current?.focus({ preventScroll: true });
                        void save(() => startAgenda(progress.draft));
                      }}
                      onClaim={ids => void claim(ids)}
                    />
                  ) : selectedArea === "recording" ? (
                    <RecordingPanel copy={copy} agency={agency} recording={recording} demo={progress.demo} rehearsalRemaining={agendaRemaining} pending={pending}
                      onStart={(arrangement, lead, support) => {
                        panelHeading.current?.focus({ preventScroll: true });
                        void save(() => startRecording(arrangement, lead, support));
                      }}
                    />
                  ) : selectedArea === "report" ? (
                    <>
                      {room === "studio" && (
                        <button type="button" className="monster-stage-room mb-2 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc]"
                          onClick={() => recordingTrigger.current && selectArea("recording", recordingTrigger.current)}>
                          {copy.backToRecording}
                        </button>
                      )}
                      <RehearsalReport copy={copy} progress={progress} completed={completed} pending={pending} onClaim={ids => void claim(ids)} embedded />
                    </>
                  ) : character ? (
                    <AgencyProfile copy={copy} agency={agency} xp={progress.xp} active={active} upcoming={upcoming} completed={completed} recording={recording} character={character ?? undefined} />
                  ) : trainingControls}
                </div>
              )}
            </section>
          </div>
        </section>
      )}
      <div className="monster-stage-storage mx-auto max-w-5xl">
        <p className="text-xs text-[#e7d5ed]">{copy.local}</p>
        {storageError && (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#f4b5c5]">
            <p role="alert">{copy.storageError}</p>
            {progress && <button type="button" onClick={() => void refresh()} className="min-h-10 rounded-lg border border-[#ce98c7] px-3 font-bold hover:bg-[#3e2a45]">{copy.retry}</button>}
          </div>
        )}
      </div>
    </main>
  );
}
