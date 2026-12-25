import type { Locale } from "@/lib/i18n/config";

import { getLaunchCopy } from "../content/launch-copy";
import { getPromoCopy } from "../content/promo-copy";
import { theSeven } from "../debut";
import { IconLock, IconMic } from "../icons";
import { RANKS, jobRank, type GameState, type JobOffer } from "../engine";
import { getMeetingLines } from "../hud/meeting-text";
import { missesDebut } from "../launch";
import { missesMeeting } from "../meeting";
import { canStreet, streetDay, streetOpen } from "../phase0";
import { shortName } from "../phone";
import { missesShow } from "../promo";
import Portrait from "../portrait";
import { RankTag } from "../proposal";
import { getStageCopy } from "../stage/stage-copy";
import type { Copy, MoneyFn } from "../ui/shared";
import PanelFade from "../ui/PanelFade";

/** Jobs tab: the street stage, an offer for one of the seven by name, open offers (best rank first), jobs in progress and locked job kinds. */
export default function JobsPanel({ game, copy, locale, money, onPick, onStreet }: {
  game: GameState; copy: Copy; locale: Locale; money: MoneyFn; onPick: (j: JobOffer) => void; onStreet: () => void;
}) {
  const solo = game.jobs.find((j) => j.solo), past = getLaunchCopy(locale).pastDebut, lead = theSeven(game)[0]?.id;
  const active = game.trainees.filter((t) => t.activity.kind === "job");
  return (
    <PanelFade>
      <StreetCard game={game} locale={locale} onStreet={onStreet} />
      {solo ? <SoloOffer job={solo} game={game} copy={copy} locale={locale} money={money} onPick={onPick} /> : null}
      <p className="mb-3 text-xs text-zinc-400">{copy.jobsIntro}</p>
      {game.jobs.every((j) => j.solo) ? <p className="text-sm text-zinc-500">{copy.noJobs}</p> : null}
      <ul className="space-y-2">
        {game.jobs.filter((j) => !j.solo).sort((a, b) => RANKS.indexOf(jobRank(b)) - RANKS.indexOf(jobRank(a))).map((job) => (
          <li key={job.id}>
            <button type="button" data-testid="job-offer" data-job-id={job.id} onClick={() => onPick(job)} className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-left hover:border-violet-400/70">
              <span className="flex items-baseline justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[0.65rem] uppercase tracking-wider text-[#ff7ab8]"><RankTag rank={jobRank(job)} />{copy.jobKinds[job.kind]}</span>
                <span className="font-bold text-amber-200">{money(job.pay)}</span>
              </span>
              <span className="block text-sm font-semibold">{copy.clients[job.client % copy.clients.length]}</span>
              <span className="block text-xs text-zinc-400">
                {copy.jobDays(job.days)} · {job.need ? copy.jobNeeds(copy.attrs[job.need.attr], job.need.min) : copy.jobAnyone}
                {job.fans ? ` · +${job.fans} ${copy.fans.toLowerCase()}` : ""}
              </span>
              <span className="block text-[0.65rem] text-zinc-500">{copy.jobExpires(job.expiresDay - game.day)}</span>
              {lead && missesDebut(game, lead, job) ? <span data-testid="job-past-debut" title={past.hint} className="mt-1 inline-block rounded-full bg-amber-300/15 px-2 py-0.5 text-[0.7rem] font-semibold text-amber-200">{past.short}</span> : lead && missesShow(game, lead, job) ? <span data-testid="job-clash" className="mt-1 inline-block rounded-full bg-amber-300/15 px-2 py-0.5 text-[0.7rem] font-semibold text-amber-200">{getPromoCopy(locale).jobClash.short}</span> : lead && missesMeeting(game, lead, job) ? <span data-testid="job-clash" data-with="meeting" className="mt-1 inline-block rounded-full bg-amber-300/15 px-2 py-0.5 text-[0.7rem] font-semibold text-amber-200">{getMeetingLines(locale).clash.short}</span> : null}
            </button>
          </li>
        ))}
      </ul>
      {active.length ? (
        <div className="mt-4">
          <h3 className="mb-1 text-xs font-semibold text-zinc-300">{copy.inProgress}</h3>
          <ul className="space-y-1 text-xs text-zinc-400">
            {active.map((t) => <li key={t.id}>{t.name} · {t.activity.kind === "job" ? copy.onJob(t.activity.daysLeft) : ""}</li>)}
          </ul>
        </div>
      ) : null}
      <div className="mt-4 rounded-xl border border-dashed border-white/15 p-3 text-xs text-zinc-500">
        <p className="flex items-center gap-1.5 font-semibold text-zinc-400"><IconLock size={14} duo={false} />{copy.lockedJobs}</p>
        <p className="mt-1">{copy.lockedJobList}</p>
      </div>
    </PanelFade>
  );
}

/** One of the seven, asked for by name: her face is on the card, so nobody has to open it to know who. */
function SoloOffer({ job, game, copy, locale, money, onPick }: { job: JobOffer; game: GameState; copy: Copy; locale: Locale; money: MoneyFn; onPick: (j: JobOffer) => void }) {
  const c = getLaunchCopy(locale).solo, her = game.trainees.find((t) => t.id === job.solo!.who), { name, client } = c.list[job.solo!.type];
  if (!her) return null;
  return (
    <button type="button" data-testid="job-offer" data-job-id={job.id} data-solo={job.solo!.type} onClick={() => onPick(job)}
      className="mb-3 flex w-full gap-3 overflow-hidden rounded-xl border border-[#ff7ab8]/60 bg-gradient-to-br from-[#ff2e88]/25 to-violet-600/25 p-2.5 text-left hover:border-[#ff9cc9]">
      <Portrait look={her.look} expression="happy" title={her.name} className="h-20 w-16 shrink-0 rounded-lg bg-violet-500/25" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2"><span className="text-xs font-semibold text-[#ff9cc9]">{c.tag} · {name}</span><span className="shrink-0 font-bold text-amber-200">{money(job.pay)}</span></span>
        <span className="mt-0.5 block text-pretty text-sm font-semibold leading-snug text-white">{c.asked(shortName(her.name), client)}</span>
        <span className="mt-0.5 block text-xs text-zinc-200">{c.days(job.days)} · {copy.jobExpires(job.expiresDay - game.day)}</span>
      </span>
    </button>
  );
}

/** The street stage: always in the same place, so the player learns when the next one opens. */
function StreetCard({ game, locale, onStreet }: { game: GameState; locale: Locale; onStreet: () => void }) {
  const t = getStageCopy(locale).street;
  const open = streetOpen(game);
  const left = streetDay(game) - game.day;
  const someone = game.trainees.some(canStreet);
  return (
    <section data-testid="street-card" data-open={open} className={`mb-3 rounded-xl border p-3 ${open ? "border-[#ff2e88]/60 bg-gradient-to-br from-[#ff2e88]/20 to-violet-600/20" : "border-white/10 bg-white/5"}`}>
      <h3 className={`flex items-center gap-1.5 font-semibold ${open ? "text-pink-100" : "text-zinc-300"}`}><IconMic size={18} duo={open} />{t.name}</h3>
      {open ? (
        <>
          <p className="mt-1 text-xs text-zinc-300">{t.available} {t.card.who} · {t.card.gain}</p>
          <p className="text-xs text-zinc-400">{someone ? t.card.cost : t.tooTired}</p>
          <button type="button" data-testid="street-open" disabled={!someone} onClick={onStreet}
            className="mt-2 h-11 w-full rounded-full bg-[#ff2e88] text-sm font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:opacity-50">{t.card.button}</button>
        </>
      ) : <p className="mt-1 text-xs text-zinc-400">{game.street ? t.wait(left) : t.locked(left)}</p>}
    </section>
  );
}
