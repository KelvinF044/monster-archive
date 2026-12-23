import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP4Copy } from "../content/p4-copy";
import { formatWon } from "../copy";
import type { GameState, StreetRecord } from "../engine";
import { IconFlame, IconMood, RESOURCE_ICONS } from "../icons";
import { STREET_ENERGY, STREET_MAX, STREET_MIN_ENERGY, canStreet, runStreetStage, stageSeed, type Song } from "../phase0";
import { fanTones, seedFor } from "../road";
import { givenName } from "../stage/cast";
import { ownSongView } from "../stage/own-song";
import StageFlow from "../stage/StageFlow";
import { getStageCopy } from "../stage/stage-copy";
import { getStageExtraCopy } from "../stage/stage-ui-copy";
import type { Copy } from "../ui/shared";
import LineupScreen from "./LineupScreen";
import StageResult from "./StageResult";

/**
 * Street stage, over the agency: who goes, a short song, what the people passing by thought of it.
 * The agency clock is stopped meanwhile. Leaving or reloading before the end costs nothing.
 */
export default function StreetStageScreen({ game, setGame, copy, locale, onClose }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; onClose: () => void;
}) {
  const { street: t, start } = getStageCopy(locale);
  const x = getStageExtraCopy(locale);
  const ours = ownSongView(game, locale);
  const [song, setSong] = useState<Song>(ours?.style ?? "dance");
  /** P4: once it is out, the group sings its own song unless the player picks another. */
  const [own, setOwn] = useState(ours !== null);
  const [picked, setPicked] = useState<string[]>([]);
  const [onStage, setOnStage] = useState(false);
  const [done, setDone] = useState<StreetRecord | null>(null);
  const available = game.trainees.filter(canStreet);

  if (done) return <StreetResult record={done} game={game} copy={copy} locale={locale} onClose={onClose} />;

  return (
    <LineupScreen prefix="street" venue="street" copy={copy} title={t.name} seed={stageSeed(game)}
      hint={<><p>{t.description}</p><p className="mt-0.5 text-zinc-300">{t.card.gain} · {x.energyEach(STREET_ENERGY)}</p></>}
      trainees={available} max={STREET_MAX} song={song} onSong={(s) => { setSong(s); setOwn(false); }}
      own={ours && { view: ours, on: own, onPick: () => { setSong(ours.style); setOwn(true); } }} picked={picked} onPicked={setPicked}
      status={picked.length ? x.pickUpTo(picked.length, STREET_MAX) : t.pick} start={t.card.button} ready={picked.length > 0} onStart={() => setOnStage(true)}
      back={start.back} onBack={onClose}
      empty={available.length ? null : <p data-testid="street-nobody" className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">{x.nobodyFree(STREET_MIN_ENERGY)}</p>}>
      {onStage ? (
        <StageFlow trainees={picked.flatMap((id) => available.filter((p) => p.id === id))} style={song} seed={seedFor(game, own)} venue="street"
          own={own && ours ? ours : undefined} sticks={fanTones(game)}
          onBack={() => setOnStage(false)}
          onDone={(performance) => {
            const next = runStreetStage(game, picked, song, performance, own ? ours?.seed : undefined);
            setGame(next);
            setDone(next.street ?? null);
          }} />
      ) : null}
    </LineupScreen>
  );
}

function StreetResult({ record: r, game, copy, locale, onClose }: { record: StreetRecord; game: GameState; copy: Copy; locale: Locale; onClose: () => void }) {
  const t = getStageCopy(locale).street;
  const members = r.lineup.flatMap((id) => game.trainees.filter((p) => p.id === id));
  const [who, said] = t.passersBy[r.grade][r.times % t.passersBy[r.grade].length];
  return (
    <StageResult testId="street" venue="street" style={r.song} seed={r.own ?? stageSeed(game)} own={r.own ? ownSongView(game, locale) : null} sticks={fanTones(game)} members={members} locale={locale}
      score={r.score} grade={r.grade} training={r.training} performance={r.performance}
      kicker={t.name} line={t.result[r.grade]} caption={members.map(givenName).join(", ")}
      prizes={[
        { Icon: RESOURCE_ICONS.fans, value: `+${r.fans}`, label: copy.fans, tone: "text-pink-300" },
        { Icon: IconMood, value: `+${r.mood}`, label: copy.mood, tone: "text-sky-300" },
        { Icon: RESOURCE_ICONS.money, value: `+${formatWon(r.money, locale)}`, label: copy.money, tone: "text-amber-300" },
        ...(r.hype ? [{ Icon: IconFlame, value: `+${r.hype.toLocaleString(locale)}`, label: getP4Copy(locale).road.hype, tone: "text-orange-300" }] : []),
      ]}
      quote={<p className="text-sm italic text-zinc-200">“{said}” <span className="not-italic text-zinc-400">· {who}</span></p>}
      actions={<button type="button" data-testid="street-done" onClick={onClose} className="h-12 flex-1 rounded-full bg-violet-600 px-6 font-semibold hover:bg-violet-500">{copy.backToAgency}</button>} />
  );
}
