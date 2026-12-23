import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { formatWon } from "../copy";
import { traitsOf, type GameState } from "../engine";
import { RESOURCE_ICONS } from "../icons";
import { stageSeed } from "../phase0";
import Portrait from "../portrait";
import { renderShowcaseCard, shareButton, shareOrDownload } from "../share-card";
import { givenName } from "../stage/cast";
import { getStageCopy } from "../stage/stage-copy";
import type { Copy } from "../ui/shared";
import StageResult from "./StageResult";

/** Showcase result: score, grade, prize and the share card. */
export default function ShowcaseResultScreen({ game, copy, locale, onDone }: { game: GameState; copy: Copy; locale: Locale; onDone: () => void }) {
  const [sharing, setSharing] = useState(false);
  const r = game.showcase;
  if (!r) return null;
  const members = r.lineup.flatMap((id) => game.trainees.filter((t) => t.id === id));
  const star = members.find((t) => t.id === r.killing);
  const words = star ? getStageCopy(locale).killingReaction[traitsOf(star)[0]] : [];
  const share = async () => {
    setSharing(true);
    try {
      const blob = await renderShowcaseCard({
        locale,
        agency: game.agencyName,
        grade: r.grade,
        score: r.score,
        song: copy.songs[r.song],
        prize: `${copy.showcasePrize}: +${formatWon(r.money, locale)} · +${r.fans} ${copy.fans.toLowerCase()} · +${r.fame} ${copy.fame.toLowerCase()}`,
        line: copy.showcaseLines[r.grade],
        members: members.map((t) => ({ name: t.name, look: t.look })),
      });
      await shareOrDownload(blob, locale);
    } finally {
      setSharing(false);
    }
  };
  return (
    <StageResult testId="showcase" venue="showcase" style={r.song} seed={stageSeed(game)} members={members} killing={r.killing} locale={locale}
      score={r.score} grade={r.grade} training={r.training} performance={r.performance}
      kicker={copy.showcaseResult} line={copy.showcaseLines[r.grade]} caption={members.map(givenName).join(", ")}
      prizes={[
        { Icon: RESOURCE_ICONS.money, value: `+${formatWon(r.money, locale)}`, label: copy.money, tone: "text-amber-300" },
        { Icon: RESOURCE_ICONS.fans, value: `+${r.fans}`, label: copy.fans, tone: "text-pink-300" },
        { Icon: RESOURCE_ICONS.fame, value: `+${r.fame}`, label: copy.fame, tone: "text-violet-300" },
      ]}
      quote={star ? (
        <p data-testid="showcase-reaction" className="flex items-center gap-2.5 text-left text-sm italic text-zinc-200">
          <Portrait look={star.look} title={star.name} className="h-10 w-10 shrink-0 rounded-full border border-amber-300/60" />“{words[r.score % words.length]}”
        </p>
      ) : null}
      actions={(
        <>
          <button type="button" data-testid="showcase-share" disabled={sharing} onClick={() => void share()} className="h-12 min-w-0 flex-1 rounded-full border border-[#ff7ab8]/60 px-2 text-sm font-semibold leading-tight lg:text-base text-[#ffb3d6] hover:bg-white/10 disabled:opacity-50">
            {sharing ? "…" : shareButton(locale)}
          </button>
          <button type="button" data-testid="showcase-back" onClick={onDone} className="h-12 min-w-0 flex-1 rounded-full bg-violet-600 px-2 text-sm font-semibold leading-tight lg:text-base hover:bg-violet-500">{copy.backToAgency}</button>
        </>
      )} />
  );
}
