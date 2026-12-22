import type { Locale } from "@/lib/i18n/config";

import { IconLock, IconMic } from "../icons";
import { RANKS, jobRank, type GameState, type JobOffer } from "../engine";
import { canStreet, streetDay, streetOpen } from "../phase0";
import { RankTag } from "../proposal";
import { getStageCopy } from "../stage/stage-copy-temp";
import type { Copy, MoneyFn } from "../ui/shared";
import PanelFade from "../ui/PanelFade";

/** Jobs tab: the street stage, open offers (best rank first), jobs in progress and locked job kinds. */
export default function JobsPanel({ game, copy, locale, money, onPick, onStreet }: {
  game: GameState; copy: Copy; locale: Locale; money: MoneyFn; onPick: (j: JobOffer) => void; onStreet: () => void;
}) {
  const active = game.trainees.filter((t) => t.activity.kind === "job");
  return (
    <PanelFade>
      <StreetCard game={game} locale={locale} onStreet={onStreet} />
      <p className="mb-3 text-xs text-zinc-400">{copy.jobsIntro}</p>
      {game.jobs.length === 0 ? <p className="text-sm text-zinc-500">{copy.noJobs}</p> : null}
      <ul className="space-y-2">
        {[...game.jobs].sort((a, b) => RANKS.indexOf(jobRank(b)) - RANKS.indexOf(jobRank(a))).map((job) => (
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
