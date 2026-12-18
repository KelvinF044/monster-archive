import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "../backdrops";
import { formatWon } from "../copy";
import type { GameState } from "../engine";
import Portrait from "../portrait";
import { renderShowcaseCard, shareButton, shareOrDownload } from "../share-card";
import RankBadge from "../ui/RankBadge";
import type { Copy } from "../ui/shared";

/** Showcase result: score, grade, prize and the share card. */
export default function ShowcaseResultScreen({ game, copy, locale, onDone }: { game: GameState; copy: Copy; locale: Locale; onDone: () => void }) {
  const [sharing, setSharing] = useState(false);
  const r = game.showcase;
  if (!r) return null;
  const members = game.trainees.filter((t) => r.lineup.includes(t.id));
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
    <section data-testid="showcase-result" className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="showcase" />
      {r.grade === "S" || r.grade === "SS" || r.grade === "A" ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} className="ms-spark absolute bottom-[10%] h-2.5 w-2.5 rounded-sm"
              style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.31) % 2.6}s`, background: ["#ff2e88", "#fde68a", "#a78bfa", "#7dd3fc"][i % 4] }} />
          ))}
        </div>
      ) : null}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-end gap-4 overflow-y-auto p-4">
        <div className="flex items-end justify-center">
          {members.map((t, i) => (
            <Portrait key={t.id} look={t.look} crop="full" cutout title={t.name}
              className={`ms-dance aspect-[448/608] w-[min(22vw,13rem)] object-contain drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_75%,transparent)] ${i === 1 ? "z-10 -mx-4 scale-110" : ""}`} />
          ))}
        </div>
        <div className="ms-fade w-full max-w-[40rem] rounded-2xl border border-white/15 bg-black/80 p-5 text-center backdrop-blur">
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff7ab8]">{copy.showcaseResult} · {copy.songs[r.song]}</p>
          <p className="mt-2 flex items-center justify-center gap-3">
            <span className="font-display text-5xl text-amber-200">{r.score}</span>
            <RankBadge rank={r.grade} />
          </p>
          <p className="mt-2 text-sm text-zinc-200">{copy.showcaseLines[r.grade]}</p>
          <p className="mt-3 text-xs text-zinc-400">{copy.showcasePrize}</p>
          <p className="text-sm font-semibold">+{formatWon(r.money, locale)} · +{r.fans} {copy.fans.toLowerCase()} · +{r.fame} {copy.fame.toLowerCase()}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button type="button" data-testid="showcase-share" disabled={sharing} onClick={() => void share()} className="rounded-full border border-[#ff7ab8]/60 px-5 py-2.5 font-semibold text-[#ffb3d6] hover:bg-white/10 disabled:opacity-50">
              {sharing ? "…" : shareButton(locale)}
            </button>
            <button type="button" data-testid="showcase-back" onClick={onDone} className="rounded-full bg-violet-600 px-6 py-2.5 font-semibold hover:bg-violet-500">{copy.backToAgency}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
