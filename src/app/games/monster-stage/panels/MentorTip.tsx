import type { Locale } from "@/lib/i18n/config";

import { monthlyCost, trainedAttr, type GameState } from "../engine";
import { getGuideCopy } from "../content/guide-copy";
import { guideNew } from "../guide";
import { IconHelp } from "../icons";
import Portrait from "../portrait";
import type { Copy } from "../ui/shared";

/** Han Seol's one-line advice above the management panel, and the door to her guide. */
export default function MentorTip({ game, copy, locale, onGuide, evalTip, climb }: { game: GameState; copy: Copy; locale: Locale; /** Opens her guide. */ onGuide: () => void; evalTip?: string | null; /** What she says when the hype has just climbed a step. */ climb?: string | null }) {
  const t = copy.mentorTips;
  const tired = game.trainees.find((x) => x.energy < 25 && trainedAttr(x.activity));
  const idle = game.trainees.find((x) => x.energy >= 95 && x.activity.kind === "rest");
  // A solo offer has its own card: letting it go costs nothing.
  const expiring = game.jobs.find((j) => !j.solo && j.expiresDay - game.day <= 1);
  const text = climb ? climb : evalTip ? evalTip : tired ? t.tired(tired.name)
    : !game.teachers.length ? t.teacher
      : expiring ? t.expiring(copy.clients[expiring.client % copy.clients.length])
        : game.money < monthlyCost(game) ? t.broke
          : idle ? t.idle(idle.name) : t.fine;
  const g = getGuideCopy(locale), fresh = guideNew(game).length;
  return (
    <div data-tut="mentor" data-testid="mentor-tip" className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-violet-950/40 px-3 py-1.5">
      <Portrait look="mentor" className="h-8 w-8 shrink-0 rounded-full" title="Han Seol" />
      <p className="min-w-0 flex-1 text-[0.7rem] leading-snug text-zinc-200"><b className="text-[#ff7ab8]">Han Seol:</b> {text}</p>
      <button type="button" data-testid="open-guide" onClick={onGuide} title={g.tip} aria-label={fresh ? `${g.title}. ${g.unread(fresh)}` : g.title}
        className="relative flex h-9 shrink-0 items-center gap-1 rounded-full border-2 border-[#ff7ab8] bg-[#3b1250] px-2.5 text-xs font-bold text-white hover:bg-[#d81b78]">
        <IconHelp size={16} duo={false} />{g.open}
        {fresh ? <i aria-hidden="true" className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#160c28] bg-[#ffe27a]" /> : null}
      </button>
    </div>
  );
}
