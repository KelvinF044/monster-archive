"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import NavigationLink from "@/components/NavigationLink";
import OfficeCanvas from "./office-canvas";
import { stageCopy } from "./copy";
import { claimTraining, loadStudioProgress, progressChannel, startTraining, trainingReward, trainingSeconds } from "./training-store";
import type { StudioProgress } from "./training-store";

export default function MonsterStage({ signedIn }: { signedIn: boolean }) {
  const { locale } = useLanguage();
  const copy = stageCopy[locale];
  const [progress, setProgress] = useState<StudioProgress | null>(null);
  const [now, setNow] = useState(0);
  const [storageError, setStorageError] = useState(false);
  const [sceneError, setSceneError] = useState(false);
  const [pending, setPending] = useState(false);
  const [awarded, setAwarded] = useState(false);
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

  return (
    <main className="mx-auto w-full max-w-[89rem] px-4 pb-8 sm:px-7 lg:px-10">
      <header className="flex min-h-[5rem] flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-[#e4b8ed1f] py-4 sm:min-h-[6rem]">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
          <h1 className="text-lg font-black tracking-[.09em] text-[#f9f0f5] sm:text-2xl">
            MONSTER <span className="text-[#e7a4c0]">STAGE</span>
          </h1>
          <span className="rounded-md border border-[#c3896740] bg-[#38252f] px-2 py-1 text-xs font-semibold text-[#f0bd99]">Alpha</span>
        </div>
        <div className="ms-auto flex items-center gap-2.5 sm:gap-4">
          {signedIn ? (
            <span className="text-sm font-medium text-[#c9bed2]">{copy.connected}</span>
          ) : (
            <NavigationLink href="/login?next=monster-stage" prefetch={false} className="px-2 py-2 text-sm font-bold text-[#e4c5e9] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eca8cc]">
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

      <div className="grid gap-4 pt-5 sm:gap-5 sm:pt-7 lg:grid-cols-[minmax(0,1fr)_minmax(18.5rem,22rem)]">
        <section aria-labelledby="studio-heading" className="self-start overflow-hidden rounded-2xl border border-[#bf93ba45] bg-[#1d1725] shadow-[0_14px_38px_#08071066]">
          <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[#ab7f9b33] px-4 py-3 sm:px-5">
            <h2 id="studio-heading" className="text-lg font-extrabold">{copy.office}</h2>
            <span className="text-sm text-[#d3b8d1]">{copy.trainingArea}</span>
          </div>
          <div className="relative aspect-video overflow-hidden bg-[#211725] bg-[url('/monster-stage/office.webp')] bg-cover bg-center">
            <OfficeCanvas training={training} onError={reportSceneError} />
          </div>
          {sceneError && <p className="px-4 py-2 text-sm text-[#f4b5c5]" role="status">{copy.officeError}</p>}
        </section>

        <section aria-labelledby="rehearsal-heading" className="self-start rounded-2xl border border-[#bf93ba45] bg-gradient-to-b from-[#291d32] to-[#1a1523] p-4 shadow-[0_14px_38px_#08071066] sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-[#b78caf32] pb-4">
            <div>
              <p className="text-sm text-[#d3b9d1]">{copy.trainee}</p>
              <p className="text-2xl font-black text-[#fbebf5]">Nari</p>
            </div>
            <div className="rounded-xl border border-[#ce9e7f4d] bg-[#38272f] px-3 py-2 text-end">
              <p className="text-xs font-medium text-[#ecc3aa]">{copy.totalXp}</p>
              <p className="text-lg font-extrabold tabular-nums text-[#f8d5ad]" aria-live="polite">{progress ? new Intl.NumberFormat(locale).format(progress.xp) : "—"} XP</p>
            </div>
          </div>

          <h2 id="rehearsal-heading" className="mt-5 text-xl font-extrabold">{copy.training}</h2>
          <div className="mt-3 rounded-xl border border-[#bd90c52f] bg-[#17131f] px-4 py-4">
            <p className={`text-sm font-bold ${complete ? "text-[#aef0cf]" : "text-[#d0b4dc]"}`} role="status">{status}</p>
            <p role="timer" aria-label={copy.remaining} className="mt-1 font-mono text-[2.65rem] leading-tight font-black tracking-tight tabular-nums text-[#f9effb]">{clock}</p>
            <div
              role="progressbar"
              aria-label={copy.training}
              aria-valuemin={0}
              aria-valuemax={trainingSeconds}
              aria-valuenow={trainingSeconds - remaining}
              className="mt-3 h-2 rounded-full bg-[#40304b]"
            >
              <div className={`h-full rounded-full motion-safe:transition-[width] ${complete ? "bg-[#a7e9c1]" : "bg-[#dc9bbb]"}`} style={{ width: `${(trainingSeconds - remaining) / trainingSeconds * 100}%` }} />
            </div>
          </div>

          {storageError && <p className="mt-3 text-sm text-[#f4b5c5]" role="alert">{copy.storageError}</p>}
          <button
            type="button"
            disabled={pending || training || (!progress && !storageError)}
            onClick={() => void (progress ? handleTraining() : refresh())}
            className={`mt-4 flex min-h-12 w-full items-center justify-center rounded-xl px-3 text-center text-sm font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eca8cc] disabled:cursor-default disabled:bg-[#3b2b46] disabled:text-[#d9c8df] ${complete ? "bg-[#b5efd0] text-[#14271f] hover:bg-[#d4f6e1]" : "bg-[#d9a0d4] text-[#2e1739] hover:bg-[#edb9e8]"}`}
          >
            {!progress && storageError ? copy.retry : training ? copy.running : complete ? copy.claim(trainingReward) : copy.start}
          </button>
          {awarded && <p className="mt-2 text-sm font-bold text-[#b5efd0]" role="status">{copy.reward(trainingReward)}</p>}
          <p className="mt-4 text-sm text-[#c3aec9]">{copy.local}</p>
        </section>
      </div>
    </main>
  );
}
