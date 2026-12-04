"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import NavigationLink from "@/components/NavigationLink";
import OfficeCanvas from "./office-canvas";
import { stageCopy } from "./copy";
import "./office.css";
import { claimTraining, loadStudioProgress, progressChannel, startTraining, trainingReward, trainingSeconds } from "./training-store";
import type { StudioProgress } from "./training-store";

type OfficeArea = "desk" | "rehearsal";

export default function MonsterStage({ signedIn }: { signedIn: boolean }) {
  const { locale } = useLanguage();
  const copy = stageCopy[locale];
  const [progress, setProgress] = useState<StudioProgress | null>(null);
  const [now, setNow] = useState(0);
  const [storageError, setStorageError] = useState(false);
  const [sceneError, setSceneError] = useState(false);
  const [pending, setPending] = useState(false);
  const [awarded, setAwarded] = useState(false);
  const [selectedArea, setSelectedArea] = useState<OfficeArea | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const panelToggle = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const revision = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);
  const reportSceneError = useCallback(() => setSceneError(true), []);
  const beginRequest = useCallback(() => ++revision.current, []);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    const request = beginRequest();
    try {
      const result = await loadStudioProgress();
      if (request !== revision.current) return;
      setProgress(result.progress);
      setNow(Date.now());
      setStorageError(false);
    } catch {
      if (request === revision.current) setStorageError(true);
    }
  }, [beginRequest]);

  useEffect(() => {
    const initialRead = window.setTimeout(refresh, 0);
    let updates: BroadcastChannel | null = null;
    if (typeof BroadcastChannel === "function") {
      try {
        updates = new BroadcastChannel(progressChannel);
      } catch {
        // IndexedDB still keeps rewards atomic when tab notifications are unavailable.
      }
    }
    channel.current = updates;
    if (updates) updates.onmessage = () => void refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(initialRead);
      beginRequest();
      channel.current = null;
      updates?.close();
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [beginRequest, refresh]);

  const endsAt = progress?.endsAt ?? null;
  const remaining = endsAt === null ? trainingSeconds : Math.min(trainingSeconds, Math.max(0, Math.ceil((endsAt - now) / 1000)));
  const training = endsAt !== null && remaining > 0;
  const complete = endsAt !== null && remaining === 0;
  const atRehearsal = selectedArea === "rehearsal" || endsAt !== null;

  useEffect(() => {
    if (!training) return;
    const interval = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(interval);
  }, [training]);

  async function handleTraining() {
    if (busy.current || !progress || training) return;
    busy.current = true;
    const request = beginRequest();
    setPending(true);
    setAwarded(false);
    setStorageError(false);
    try {
      const result = endsAt === null ? await startTraining() : await claimTraining(endsAt);
      if (request !== revision.current) return;
      setProgress(result.progress);
      setNow(Date.now());
      setAwarded(result.awarded);
      channel.current?.postMessage("updated");
    } catch {
      if (request === revision.current) setStorageError(true);
    } finally {
      busy.current = false;
      if (request === revision.current) setPending(false);
    }
  }

  const clock = `${Math.floor(remaining / 60).toString().padStart(2, "0")}:${(remaining % 60).toString().padStart(2, "0")}`;
  const status = progress ? (complete ? copy.complete : training ? copy.running : copy.ready) : copy.loading;
  const xp = progress ? new Intl.NumberFormat(locale).format(progress.xp) : "—";
  const isDesk = selectedArea === "desk";
  const markerClass = "inline-flex max-w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 rounded-md border border-[#ebc2e073] bg-[#211827f5] px-2.5 py-1.5 text-center text-xs leading-tight font-bold text-[#f9e4f2] shadow-md data-[selected=true]:border-[#f4c2e0] data-[selected=true]:bg-[#512f4c]";

  function selectArea(area: OfficeArea) {
    setPanelOpen(selectedArea !== area || !panelOpen);
    setSelectedArea(area);
  }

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

      <section aria-labelledby="studio-heading" className="monster-stage-office">
        <div className="flex min-h-12 items-center justify-between gap-2 py-1.5">
          <h2 id="studio-heading" className="text-sm font-bold text-[#f6e2f2] sm:text-base">{copy.office}</h2>
          <p role="status" className="sr-only">{complete ? copy.rewardAvailable : ""}</p>
          <div className="flex flex-wrap items-center justify-end gap-1.5 text-xs sm:gap-2">
            {training && (
              <div className="flex items-center gap-1.5 rounded-lg border border-[#bf93ba52] bg-[#291e34] px-2 py-1.5 text-[#f4deef] sm:gap-2 sm:px-3">
                <span>{copy.running}</span>
                <span role="timer" aria-label={copy.remaining} className="font-mono font-bold tabular-nums text-[#faecf7]">{clock}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 rounded-lg border border-[#ce9e7f57] bg-[#38272f] px-2 py-1.5 text-[#ecc3aa] sm:gap-2 sm:px-3">
              <span>{copy.totalXp}</span>
              <strong aria-live="polite" className="tabular-nums text-[#f8d5ad]">{xp}</strong>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="rounded-xl border border-[#bf93ba59] bg-[#211725] shadow-[0_14px_38px_#08071066]">
            <div className="relative aspect-video overflow-hidden rounded-[inherit] bg-[url('/monster-stage/office.webp')] bg-cover bg-center">
              <OfficeCanvas atRehearsal={atRehearsal} training={training} onError={reportSceneError} />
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
                <h3 id="studio-actions-heading" className="text-sm font-extrabold text-[#fae9f5]">{isDesk ? copy.traineeProfile : copy.training}</h3>
                <button ref={panelToggle} type="button" aria-label={panelOpen ? copy.collapseActions : copy.expandActions} aria-controls="studio-actions" aria-expanded={panelOpen} onClick={() => setPanelOpen(!panelOpen)} className="grid size-11 shrink-0 place-items-center rounded-lg text-[#edc9e7] hover:bg-[#3a2745] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#eca8cc]">
                  <span aria-hidden="true" className={`size-2 border-e-2 border-b-2 ${panelOpen ? "-translate-y-0.5 rotate-45" : "translate-y-0.5 rotate-225"}`} />
                </button>
              </div>
              <div id="studio-actions" hidden={!panelOpen} className="border-t border-[#bf93ba40] px-3 pt-2 pb-3 sm:px-4">
                {isDesk ? (
                  <dl className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <dt className="text-xs text-[#d3b9d1]">{copy.trainee}</dt>
                      <dd className="text-xl font-black text-[#fbebf5]">Nari</dd>
                    </div>
                    <div className="rounded-lg bg-[#38272f] px-3 py-1.5 text-end text-[#f8d5ad]">
                      <dt className="text-xs text-[#ecc3aa]">{copy.totalXp}</dt>
                      <dd className="text-sm font-extrabold tabular-nums">{xp} XP</dd>
                    </div>
                  </dl>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-[#e4c9e5]">
                      <p role="status" className={complete ? "font-bold text-[#b5efd0]" : "font-bold"}>{status}</p>
                      <span>{trainingSeconds} s · +{trainingReward} XP</span>
                    </div>
                    {training ? (
                      <div role="progressbar" aria-label={copy.training} aria-valuemin={0} aria-valuemax={trainingSeconds} aria-valuenow={trainingSeconds - remaining} className="mt-3 h-2 rounded-full bg-[#40304b]">
                        <div className="h-full rounded-full bg-[#dc9bbb] motion-safe:transition-[width]" style={{ width: `${(trainingSeconds - remaining) / trainingSeconds * 100}%` }} />
                      </div>
                    ) : (
                      <button type="button" disabled={pending || (!progress && !storageError)} onClick={(event) => {
                        if (event.detail === 0) panelToggle.current?.focus();
                        void (progress ? handleTraining() : refresh());
                      }} className={`mt-2.5 min-h-11 w-full rounded-lg px-3 text-center text-sm font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eca8cc] disabled:cursor-default disabled:bg-[#3b2b46] disabled:text-[#d9c8df] ${complete ? "bg-[#b5efd0] text-[#14271f] hover:bg-[#d4f6e1]" : "bg-[#d9a0d4] text-[#2e1739] hover:bg-[#edb9e8]"}`}>
                        {!progress && storageError ? copy.retry : complete ? copy.claim(trainingReward) : copy.start}
                      </button>
                    )}
                    {awarded && <p className="mt-2 text-xs font-bold text-[#b5efd0]" role="status">{copy.reward(trainingReward)}</p>}
                  </>
                )}
              </div>
            </section>
          )}
        </div>
        <p className="mt-2.5 text-xs text-[#d2bdd7]">{copy.local}</p>
        {storageError && <p className="mt-2 text-sm text-[#f4b5c5]" role="alert">{copy.storageError}</p>}
        {sceneError && <p className="mt-2 text-sm text-[#f4b5c5]" role="status">{copy.officeError}</p>}
      </section>
    </main>
  );
}
