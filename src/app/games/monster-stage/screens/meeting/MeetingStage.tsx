import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { getP4Copy } from "../../content/p4-copy";
import { PARTS } from "../../debut";
import type { GameState } from "../../engine";
import { bsideTrio, meetingOf, playMeetingSong } from "../../meeting";
import { fanTones } from "../../road";
import { single as singleOf } from "../../sheets/debut/data";
import { ownSongView } from "../../stage/own-song";
import type { SongPart, SongRole } from "../../stage/RhythmStage";
import { sevenShow, type SevenShow } from "../../stage/seven";
import StageFlow from "../../stage/StageFlow";

const ROLES: SongRole[] = ["verse", "chorus", "killing"];

/**
 * The song of the meeting, in the theatre with the fans close by: the single, the single with the seats singing the chorus,
 * or the pre-debut song by whoever sang it. Like ShowStage: nothing is written in the save before the end of the song, so
 * leaving before it begins, or reloading the page, comes back to the afternoon.
 */
export default function MeetingStage({ game, setGame, locale, onBack }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onBack: () => void }) {
  // The same object while the song plays: the Stage starts again when it changes.
  const [on] = useState(() => {
    const song = meetingOf(game)?.plan.song ?? "single", view = song === "bside" ? ownSongView(game, locale) : null;
    if (view) {
      const trio = bsideTrio(game), { voices } = getP4Copy(locale).studio;
      const parts: SongPart[] = trio.map((t, i) => { const role = ROLES[i + ROLES.length - trio.length]; return { id: t.id, role, label: voices[ROLES.indexOf(role)] }; });
      return { song, style: view.style, seed: view.seed, trio, parts, own: view };
    }
    const made = singleOf(game, locale), { parts } = getDebutCopy(locale).single;
    const seven = made && sevenShow(game, made.sheet, Object.fromEntries(PARTS.map((p) => [p, parts[p].name])) as SevenShow["parts"], false);
    return seven && { song, style: made.single.style, seed: made.single.seed, trio: [], seven: { ...seven, ...(song === "together" ? { crowd: true } : {}) } };
  });
  if (!on) return null;
  return (
    <div data-testid="meeting-stage" data-song={on.song} className="fixed inset-0 z-50 bg-[#07040f]">
      <StageFlow trainees={on.trio} style={on.style} seed={on.seed} venue="meeting" own={on.own} parts={on.parts} seven={on.seven} sticks={fanTones(game)} onBack={onBack} onDone={(performance) => setGame(playMeetingSong(game, performance))} />
    </div>
  );
}
