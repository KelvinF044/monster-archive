import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "../backdrops";
import { formatWon } from "../copy";
import type { GameState, StreetRecord } from "../engine";
import CountUp from "../fx/CountUp";
import { STREET_ENERGY, STREET_MAX, STREET_MIN_ENERGY, canStreet, runStreetStage, stageSeed, type Song } from "../phase0";
import Portrait from "../portrait";
import StageBreakdown from "../stage/StageBreakdown";
import StageFlow from "../stage/StageFlow";
import { getStageCopy } from "../stage/stage-copy";
import { getStageExtraCopy } from "../stage/stage-ui-copy";
import RankBadge from "../ui/RankBadge";
import type { Copy } from "../ui/shared";
import LineupPicker, { lineupPower } from "./LineupPicker";

/**
 * Street stage, over the agency: who goes, a short song, what the people passing by thought of it.
 * The agency clock is stopped meanwhile. Leaving or reloading before the end costs nothing.
 */
export default function StreetStageScreen({ game, setGame, copy, locale, onClose }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void;
}) {
  const { street: t, start } = getStageCopy(locale);
  const x = getStageExtraCopy(locale);
  const [song, setSong] = useState<Song>("dance");
  const [picked, setPicked] = useState<string[]>([]);
  const [onStage, setOnStage] = useState(false);
  const [done, setDone] = useState<StreetRecord | null>(null);
  const available = game.trainees.filter(canStreet);
  const toggle = (id: string) => setPicked((l) => (l.includes(id) ? l.filter((p) => p !== id) : l.length >= STREET_MAX ? l : [...l, id]));

  if (done) return <StreetResult record={done} game={game} copy={copy} locale={locale} onClose={onClose} />;

  return (
    <section data-testid="street-setup" className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="street" />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 p-3 lg:p-5">
        <div className="w-fit rounded-xl bg-black/65 px-4 py-2.5">
          <h1 className="font-display text-2xl text-violet-100 lg:text-3xl">{t.name}</h1>
          <p className="text-sm text-zinc-200">{t.description}</p>
          <p className="mt-1 text-xs text-zinc-300">{t.card.gain} · {x.energyEach(STREET_ENERGY)}</p>
        </div>
        <LineupPicker prefix="street" copy={copy} song={song} onSong={setSong} trainees={available} picked={picked} onToggle={toggle} />
        {available.length ? null : <p data-testid="street-nobody" className="w-fit rounded-xl bg-black/70 px-4 py-2 text-sm">{x.nobodyFree(STREET_MIN_ENERGY)}</p>}
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-2">
          <div className="w-full text-right sm:w-auto">
            <span className="inline-block rounded-full bg-black/60 px-3 py-1 text-sm">{picked.length ? `${x.pickUpTo(picked.length, STREET_MAX)} · ${copy.stagePower} ${lineupPower(available, picked, song)}` : t.pick}</span>
          </div>
          <button type="button" data-testid="street-back" onClick={onClose} className="rounded-full border border-white/25 bg-black/60 px-5 py-2.5 font-semibold hover:bg-white/10">{start.back}</button>
          <button type="button" data-testid="street-start" disabled={!picked.length} onClick={() => setOnStage(true)}
            className="rounded-full bg-[#ff2e88] px-6 py-2.5 font-semibold text-white enabled:hover:bg-[#ff4d9b] disabled:opacity-50">{t.card.button}</button>
        </div>
      </div>
      {onStage ? (
        <StageFlow trainees={picked.flatMap((id) => available.filter((p) => p.id === id))} style={song} seed={stageSeed(game)} venue="street"
          onBack={() => setOnStage(false)}
          onDone={(performance) => {
            const next = runStreetStage(game, picked, song, performance);
            setGame(next);
            setDone(next.street ?? null);
          }} />
      ) : null}
    </section>
  );
}

function StreetResult({ record: r, game, copy, locale, onClose }: { record: StreetRecord; game: GameState; copy: Copy; locale: Locale; onClose: () => void }) {
  const t = getStageCopy(locale).street;
  const members = game.trainees.filter((p) => r.lineup.includes(p.id));
  const [who, said] = t.passersBy[r.grade][r.times % t.passersBy[r.grade].length];
  return (
    <section data-testid="street-result" data-grade={r.grade} className="relative flex min-h-0 flex-1 flex-col">
      <Backdrop id="street" />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto p-4">
        <div className="mt-auto flex shrink-0 items-end justify-center">
          {members.map((p) => (
            <Portrait key={p.id} look={p.look} crop="full" cutout title={p.name}
              className="ms-dance block aspect-[336/456] h-auto w-[min(26vw,11rem)] !object-contain drop-shadow-2xl [mask-image:linear-gradient(to_bottom,black_78%,transparent)]" />
          ))}
        </div>
        <div className="mb-auto w-full max-w-[36rem] rounded-2xl border border-white/15 bg-black/85 p-5 text-center">
          <p className="text-xs font-bold text-[#ff7ab8]">{t.name} · {copy.songs[r.song]}</p>
          <p className="mt-2 flex items-center justify-center gap-3">
            <span className="font-display text-5xl text-amber-200"><CountUp value={r.score} duration={0.8} /></span>
            <span className="inline-flex scale-125"><RankBadge rank={r.grade} /></span>
          </p>
          <p className="mt-2 text-sm text-zinc-200">{t.result[r.grade]}</p>
          <div className="mt-3"><StageBreakdown score={r.score} training={r.training} performance={r.performance} /></div>
          <p className="mt-3 text-left text-sm italic text-zinc-200">“{said}” <span className="not-italic text-zinc-400">· {who}</span></p>
          <p className="mt-3 text-sm font-semibold">+{r.fans} {copy.fans.toLowerCase()} · +{r.mood} {copy.mood.toLowerCase()} · +{formatWon(r.money, locale)}</p>
          <button type="button" data-testid="street-done" onClick={onClose} className="mt-4 rounded-full bg-violet-600 px-6 py-2.5 font-semibold hover:bg-violet-500">{copy.backToAgency}</button>
        </div>
      </div>
    </section>
  );
}
