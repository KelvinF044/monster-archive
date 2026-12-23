import { monthlyCost, trainedAttr, type GameState } from "../engine";
import Portrait from "../portrait";
import type { Copy } from "../ui/shared";

/** Han Seol's one-line advice above the management panel. */
export default function MentorTip({ game, copy, evalTip, climb }: { game: GameState; copy: Copy; evalTip?: string | null; /** What she says when the hype has just climbed a step. */ climb?: string | null }) {
  const t = copy.mentorTips;
  const tired = game.trainees.find((x) => x.energy < 25 && trainedAttr(x.activity));
  const idle = game.trainees.find((x) => x.energy >= 95 && x.activity.kind === "rest");
  const expiring = game.jobs.find((j) => j.expiresDay - game.day <= 1);
  const text = climb ? climb : evalTip ? evalTip : tired ? t.tired(tired.name)
    : !game.teachers.length ? t.teacher
      : expiring ? t.expiring(copy.clients[expiring.client % copy.clients.length])
        : game.money < monthlyCost(game) ? t.broke
          : idle ? t.idle(idle.name) : t.fine;
  return (
    <div data-tut="mentor" data-testid="mentor-tip" className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-violet-950/40 px-3 py-1.5">
      <Portrait look="mentor" className="h-8 w-8 shrink-0 rounded-full" title="Han Seol" />
      <p className="min-w-0 text-[0.7rem] leading-snug text-zinc-200"><b className="text-[#ff7ab8]">Han Seol:</b> {text}</p>
    </div>
  );
}
