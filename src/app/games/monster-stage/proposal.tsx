"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { ATTRS, JOB_ENERGY_PER_DAY, canTakeJob, jobFit, jobRank, jobWouldExhaust, type Attr, type GameState, type JobKind, type JobOffer, type Rank } from "./engine";
import type { getCopy } from "./copy";
import { IconClipboard, IconClose, IconEnergy, IconSparkle } from "./icons";
import Portrait from "./portrait";
import { getR4Copy } from "./r4-copy";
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
          <JobArt kind={job.kind} client={client} />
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
            {chosen && exhaust ? (
              <p data-testid="exhaust-warn" role="status" className="mt-3 flex items-start gap-1.5 rounded-xl border border-orange-400/40 bg-orange-500/10 px-3 py-2 text-xs text-orange-100">
                <IconEnergy size={14} duo={false} className="mt-0.5 shrink-0 text-orange-300" />{r4.exhaustWarn(chosen.name)}
              </p>
            ) : null}
          </div>
        </div>

        <footer className="flex flex-wrap justify-end gap-2 border-t border-white/10 bg-black/30 px-4 py-3">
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

/** Illustrated "cover" for each kind of job: magazine, recording booth, stage, phone video. */
function JobArt({ kind, client }: { kind: JobKind; client: string }) {
  const title = client.toUpperCase();
  return (
    <svg viewBox="0 0 150 190" className="float-left mr-3 h-auto w-24 rounded-xl shadow-lg sm:float-none sm:mx-auto sm:w-full sm:max-w-[15rem]" role="img" aria-label={client}>
      <defs>
        <linearGradient id={`ja-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={kind === "model" ? "#fbcfe8" : kind === "backing" ? "#1e293b" : kind === "dancer" ? "#312e81" : "#0f766e"} />
          <stop offset="1" stopColor={kind === "model" ? "#f472b6" : kind === "backing" ? "#0f172a" : kind === "dancer" ? "#db2777" : "#134e4a"} />
        </linearGradient>
      </defs>
      <rect width="150" height="190" fill={`url(#ja-${kind})`} />
      {kind === "model" ? (
        <g>
          <text x="75" y="30" textAnchor="middle" fontSize="20" fontWeight="900" fill="#831843" fontFamily="serif" letterSpacing="2">{title.split(" ")[0]}</text>
          <circle cx="75" cy="92" r="26" fill="#fde2cf" />
          <path d="M47 92 Q45 58 75 56 Q105 58 103 92 L106 140 Q75 146 44 140 Z" fill="#3b1f2b" />
          <circle cx="75" cy="94" r="22" fill="#fde2cf" />
          <path d="M53 90 Q56 66 75 66 Q94 66 97 90 Q86 76 75 78 Q64 76 53 90 Z" fill="#3b1f2b" />
          <path d="M40 190 Q42 130 75 126 Q108 130 110 190 Z" fill="#f9fafb" />
          <rect x="10" y="150" width="60" height="5" fill="#831843" /><rect x="10" y="160" width="44" height="4" fill="#9d174d" opacity="0.7" />
          <text x="140" y="178" textAnchor="end" fontSize="9" fill="#831843" fontWeight="700">SPRING ISSUE</text>
        </g>
      ) : null}
      {kind === "backing" ? (
        <g>
          <rect x="20" y="30" width="110" height="70" rx="4" fill="#0b1220" stroke="#334155" />
          <g fill="#38bdf8" opacity="0.8">{Array.from({ length: 18 }, (_, i) => <rect key={i} x={26 + i * 5.6} y={65 - (Math.sin(i * 1.3) + 1.2) * 12} width="3.4" height={(Math.sin(i * 1.3) + 1.2) * 24} rx="1" />)}</g>
          <line x1="75" y1="118" x2="75" y2="176" stroke="#94a3b8" strokeWidth="3" />
          <rect x="64" y="104" width="22" height="30" rx="11" fill="#e2e8f0" />
          <path d="M58 122 Q58 142 75 142 Q92 142 92 122" stroke="#94a3b8" strokeWidth="3" fill="none" />
          <text x="75" y="20" textAnchor="middle" fontSize="10" fill="#e2e8f0" fontWeight="700">{title}</text>
        </g>
      ) : null}
      {kind === "dancer" ? (
        <g>
          <path d="M0 0 L50 0 L90 150 L60 150 Z" fill="#fff" opacity="0.12" /><path d="M150 0 L100 0 L60 150 L90 150 Z" fill="#fff" opacity="0.12" />
          <rect x="0" y="150" width="150" height="40" fill="#1e1b4b" />
          {[35, 75, 115].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i === 1 ? 92 : 102})`}>
              <circle r="9" fill="#fde2cf" /><path d="M-9 -2 Q-9 -14 0 -14 Q9 -14 9 -2" fill="#111" />
              <path d="M-8 10 L8 10 L10 44 L-10 44 Z" fill={i === 1 ? "#f472b6" : "#a78bfa"} />
              <line x1="-8" y1="14" x2={i === 1 ? -20 : -16} y2={i === 1 ? -6 : 30} stroke="#fde2cf" strokeWidth="4" strokeLinecap="round" />
              <line x1="8" y1="14" x2={i === 1 ? 20 : 18} y2={i === 1 ? -6 : 2} stroke="#fde2cf" strokeWidth="4" strokeLinecap="round" />
            </g>
          ))}
          <text x="75" y="22" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">{title}</text>
        </g>
      ) : null}
      {kind === "cover" ? (
        <g>
          <rect x="38" y="20" width="74" height="150" rx="12" fill="#111827" />
          <rect x="43" y="30" width="64" height="122" rx="4" fill="#fbcfe8" />
          <circle cx="75" cy="82" r="16" fill="#fde2cf" /><path d="M59 82 Q59 62 75 62 Q91 62 91 82 L93 110 Q75 114 57 110 Z" fill="#4c1d95" /><circle cx="75" cy="84" r="13" fill="#fde2cf" />
          <path d="M55 152 Q57 112 75 110 Q93 112 95 152 Z" fill="#8b5cf6" />
          <g fill="#ef4444"><path d="M96 120 q4 -6 8 0 q-4 6 -8 10 q-4 -4 -8 -10 q4 -6 8 0z" /></g>
          <rect x="48" y="138" width="40" height="4" rx="2" fill="#fff" opacity="0.8" />
          <text x="75" y="182" textAnchor="middle" fontSize="9" fill="#ccfbf1" fontWeight="700">{title}</text>
        </g>
      ) : null}
    </svg>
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
