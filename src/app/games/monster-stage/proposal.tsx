"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { ATTRS, JOB_ENERGY_PER_DAY, canTakeJob, jobFit, jobRank, jobWouldExhaust, type Attr, type GameState, type JobOffer, type Rank } from "./engine";
import type { getCopy } from "./copy";
import { IconClipboard, IconClose, IconEnergy, IconSparkle } from "./icons";
import Portrait from "./portrait";
import { getR4Copy } from "./r4-copy";
import JobArt from "./modals/JobArt";
import ModalFrame from "./ui/ModalFrame";

type Copy = ReturnType<typeof getCopy>;

/**
 * A company reaching out to the agency: an illustrated card with the terms on the right and the
 * trainee picker below, like a real business proposal. Original layout and art.
 */
export default function ProposalModal({ job, game, copy, money, proactive, onAccept, onDecline, onLater }: {
  job: JobOffer;
  game: GameState;
  copy: Copy;
  money: (n: number) => string;
  /** true when the company came to us (popup); false when opened from the Jobs list. */
  proactive: boolean;
  onAccept: (traineeId: string) => void;
  onDecline: () => void;
  onLater: () => void;
}) {
  const [pick, setPick] = useState<string | null>(null);
  const client = copy.clients[job.client % copy.clients.length];
  const chosen = game.trainees.find((t) => t.id === pick);
  const fit = chosen ? jobFit(chosen, job, game) : 1;
  const { locale } = useLanguage();
  const r4 = getR4Copy(locale);
  const exhaust = chosen ? jobWouldExhaust(chosen, job) : false;

  return (
    <ModalFrame label={copy.proposalTitle} testId="proposal-modal" data={{ "job-id": job.id }} cardClass="flex max-h-full w-full max-w-[56rem]">
      <div className="flex max-h-full w-full flex-col overflow-hidden rounded-2xl border border-[#ff7ab8]/30 bg-[#15101f] shadow-2xl">
        <header className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#ff2e88] to-violet-600 px-4 py-2">
          <p className="flex items-center gap-2 font-display text-lg tracking-wider text-white">
            <RankTag rank={jobRank(job)} />
            {copy.proposalTitle} · {copy.jobKinds[job.kind]}
            {proactive ? <span className="flex animate-pulse items-center gap-1 rounded bg-amber-300 px-2 py-0.5 font-sans text-xs font-black uppercase text-black"><IconEnergy size={14} duo={false} />{copy.urgent}</span> : null}
          </p>
          {!proactive ? <button type="button" data-testid="proposal-close" onClick={onLater} aria-label={copy.cancel} title={copy.cancel} className="grid h-9 w-9 place-items-center rounded-full text-white/90 hover:bg-white/20"><IconClose size={20} duo={false} /></button> : null}
        </header>

        {/* Phone: small cover beside the terms, so the choice of who goes fits on the first screen. */}
        <div className="block min-h-0 flex-1 overflow-y-auto p-4 sm:grid sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-4">
          <JobArt kind={job.kind} client={client} who={chosen ?? null} />
          <div className="min-w-0">
            <p className="text-sm text-zinc-300">{copy.proposalFrom(client)}</p>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <Term label={copy.proposalPay} value={chosen && fit > 1 ? `${money(job.pay * fit)} (×${fit})` : money(job.pay)} accent />
              <Term label={copy.proposalFans} value={`+${job.fans}`} />
              <Term label={copy.proposalFame} value={`+${job.fame}`} />
              <Term label={copy.proposalDays} value={copy.jobDays(job.days)} />
              <Term label={copy.proposalEnergy} value={`−${JOB_ENERGY_PER_DAY}`} />
              <Term label={copy.proposalNeed} value={job.need ? copy.jobNeeds(copy.attrs[job.need.attr], job.need.min) : copy.jobAnyone} />
            </dl>

            <p className="clear-both mb-2 pt-4 text-xs font-semibold uppercase tracking-wider text-[#ff7ab8]">{copy.proposalPick}</p>
            <ul className="grid grid-cols-2 gap-2 lg:grid-cols-3">
              {game.trainees.map((t) => {
                const ok = canTakeJob(t, job, game);
                const on = pick === t.id;
                const tiring = ok && jobWouldExhaust(t, job);
                return (
                  <li key={t.id}>
                    <button type="button" data-testid="proposal-trainee" data-trainee-id={t.id} disabled={!ok} onClick={() => setPick(t.id)} aria-pressed={on}
                      className={`flex w-full items-center gap-2 rounded-xl border p-1.5 text-left transition disabled:opacity-35 ${on ? "border-[#ff2e88] bg-[#ff2e88]/15" : "border-white/10 bg-white/5 enabled:hover:border-violet-400"}`}>
                      <Portrait look={t.look} className="h-10 w-10 shrink-0 rounded-lg bg-violet-500/20" />
                      <span className="min-w-0 flex-1 text-xs">
                        <span className="block truncate font-semibold text-zinc-100">{t.name}</span>
                        <span className="block text-zinc-400">
                          {ok ? `${copy.proposalFit} ×${jobFit(t, job, game)}` : copy.cantNow}
                          {job.need ? ` · ${Math.floor(t.attrs[job.need.attr])}` : ""}
                        </span>
                        {tiring ? <span className="mt-0.5 flex items-center gap-0.5 text-[0.65rem] font-semibold text-orange-300"><IconEnergy size={11} duo={false} />{Math.round(t.energy)} → {Math.max(0, Math.round(t.energy - JOB_ENERGY_PER_DAY * job.days))}</span> : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 bg-black/30 px-4 py-3">
          {/* Beside the buttons: a warning at the end of the list was cut in small windows. */}
          {chosen && exhaust ? (
            <p data-testid="exhaust-warn" role="status" className="flex w-full items-start gap-1.5 rounded-xl border border-orange-400/40 bg-orange-500/15 px-3 py-2 text-sm text-orange-100 sm:w-auto sm:flex-1">
              <IconEnergy size={16} duo={false} className="mt-0.5 shrink-0 text-orange-300" />{r4.exhaustWarn(chosen.name)}
            </p>
          ) : null}
          <button type="button" data-testid="proposal-decline" onClick={onDecline} className="rounded-full border border-red-400/40 px-4 py-2 text-sm text-red-200 hover:bg-red-500/10">{copy.decline}</button>
          {proactive ? <button type="button" data-testid="proposal-later" onClick={onLater} className="rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-300 hover:bg-white/10">{copy.later}</button> : null}
          <button type="button" data-testid="proposal-accept" disabled={!pick} onClick={() => pick && onAccept(pick)}
            className="rounded-full bg-violet-600 px-6 py-2 text-sm font-semibold enabled:hover:bg-violet-500 disabled:opacity-40">
            {pick ? copy.accept : copy.pickFirst}
          </button>
        </footer>
      </div>
    </ModalFrame>
  );
}

function Term({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg bg-white/5 px-3 py-1.5">
      <dt className="text-[0.65rem] uppercase tracking-wider text-zinc-500">{label}</dt>
      <dd className={`font-semibold ${accent ? "text-amber-200" : "text-zinc-100"}`}>{value}</dd>
    </div>
  );
}

const RANK_TAG: Record<Rank, string> = {
  D: "bg-zinc-700 text-zinc-100",
  C: "bg-sky-700 text-white",
  B: "bg-emerald-600 text-white",
  A: "bg-violet-700 text-white",
  S: "bg-amber-400 text-black",
  SS: "bg-gradient-to-r from-[#ff2e88] to-amber-300 text-black",
};

export function RankTag({ rank }: { rank: Rank }) {
  return <span className={`inline-flex min-w-7 justify-center rounded-md px-1.5 py-0.5 font-sans text-xs font-black ${RANK_TAG[rank]}`}>{rank}</span>;
}

/** A teacher's daily training tip, in the same card style as the business proposals. */
export function TipModal({ game, copy, onAccept, onDecline }: {
  game: GameState; copy: Copy; onAccept: () => void; onDecline: () => void;
}) {
  const tip = game.suggestion;
  const teacher = game.teachers.find((t) => t.id === tip?.teacherId);
  const trainee = game.trainees.find((t) => t.id === tip?.traineeId);
  if (!tip || !teacher || !trainee) return null;
  const attr = tip.attr as Attr;
  const now = Math.floor(trainee.attrs[attr]);
  return (
    <ModalFrame label={copy.tipTitle} testId="tip-modal" cardClass="flex max-h-full w-full max-w-[48rem]">
      <div className="flex max-h-full w-full flex-col overflow-hidden rounded-2xl border border-emerald-300/30 bg-[#0f1a1a] shadow-2xl">
        <header className="bg-gradient-to-r from-emerald-500 to-sky-600 px-4 py-2">
          <p className="flex items-center gap-2 font-display text-lg tracking-wider text-white"><IconClipboard size={20} duo={false} />{copy.tipTitle} · {copy.roles[teacher.role]}</p>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 sm:grid-cols-[12rem_1fr]">
          <div className="mx-auto w-40 overflow-hidden rounded-xl bg-emerald-500/10 sm:w-full">
            <Portrait look={teacher.role} crop="full" className="aspect-[448/608] w-full" title={teacher.name} />
            <p className="bg-black/50 px-2 py-1 text-center text-xs font-semibold">{teacher.name}</p>
          </div>
          <div className="min-w-0">
            <p className="rounded-xl bg-white/5 p-3 text-sm italic leading-relaxed text-zinc-100">{copy.tipSpeech(teacher.name, trainee.name, copy.attrs[attr])}</p>
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-2">
              <Portrait look={trainee.look} className="h-16 w-16 shrink-0 rounded-lg" title={trainee.name} />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">{trainee.name}</p>
                <p className="text-xs text-zinc-400">{copy.attrs[attr]}: {copy.tipNow} <b className="text-zinc-100">{now}</b> · {copy.tipPotential} <b className="text-emerald-300">{trainee.potential}</b></p>
                <div className="mt-1 h-1.5 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-emerald-400" style={{ width: `${now}%` }} />
                </div>
                <p className="mt-1 text-[0.65rem] text-zinc-500">{ATTRS.map((a) => `${copy.attrs[a].slice(0, 3)} ${Math.floor(trainee.attrs[a])}`).join(" · ")}</p>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-200"><IconSparkle size={14} duo={false} />{copy.tipBonus}</p>
          </div>
        </div>
        <footer className="flex justify-end gap-2 border-t border-white/10 bg-black/30 px-4 py-3">
          <button type="button" data-testid="tip-decline" onClick={onDecline} className="rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-300 hover:bg-white/10">{copy.tipDecline}</button>
          <button type="button" data-testid="tip-accept" onClick={onAccept} className="rounded-full bg-emerald-600 px-6 py-2 text-sm font-semibold hover:bg-emerald-500">{copy.tipAccept}</button>
        </footer>
      </div>
    </ModalFrame>
  );
}

/** Styled confirmation instead of the browser's grey dialog. */
export function ConfirmModal({ title, text, yes, no, onYes, onNo, yesTestId = "confirm-yes" }: {
  title: string; text: string; yes: string; no: string; onYes: () => void; onNo: () => void; yesTestId?: string;
}) {
  return (
    <ModalFrame label={title} testId="confirm-modal" role="alertdialog" z="z-[120]" onClose={onNo} onBackdrop cardClass="w-full max-w-[26rem]">
      {(close) => (
        <div className="w-full overflow-hidden rounded-2xl border border-white/15 bg-[#15101f] shadow-2xl">
          <div className="flex items-start gap-3 p-5">
            <Portrait look="mentor" className="h-16 w-16 shrink-0 rounded-xl" title="Han Seol" />
            <div>
              <p className="font-display text-xl text-violet-100">{title}</p>
              <p className="mt-1 text-sm text-zinc-300">{text}</p>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-white/10 bg-black/30 px-4 py-3">
            <button type="button" data-testid="confirm-no" autoFocus onClick={close} className="rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-200 hover:bg-white/10">{no}</button>
            <button type="button" data-testid={yesTestId} onClick={onYes} className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-500">{yes}</button>
          </div>
        </div>
      )}
    </ModalFrame>
  );
}
