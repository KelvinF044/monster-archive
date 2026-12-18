import { IconLock } from "../icons";
import { RANKS, jobRank, type GameState, type JobOffer } from "../engine";
import { RankTag } from "../proposal";
import type { Copy, MoneyFn } from "../ui/shared";
import PanelFade from "../ui/PanelFade";

/** Jobs tab: open offers (best rank first), jobs in progress and locked job kinds. */
export default function JobsPanel({ game, copy, money, onPick }: { game: GameState; copy: Copy; money: MoneyFn; onPick: (j: JobOffer) => void }) {
  const active = game.trainees.filter((t) => t.activity.kind === "job");
  return (
    <PanelFade>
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
