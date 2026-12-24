import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { PARTS } from "../../debut";
import type { GameState } from "../../engine";
import { backupReady, playShow, type ShowId } from "../../promo";
import { fanTones } from "../../road";
import { single as singleOf } from "../../sheets/debut/data";
import type { Performer } from "../../stage/contract";
import { sevenShow, type SevenShow } from "../../stage/seven";
import StageFlow from "../../stage/StageFlow";

/**
 * The single on a music show, on the set of that show and with the seats full. Like DebutStage: nothing is written in the save
 * before the end of the song, so leaving before it begins, or reloading the page, comes back to the dressing room.
 * `backup`: ids of the reserves behind the seven. They have no lane, and the notes are the same without them.
 */
export default function ShowStage({ game, setGame, locale, show, backup, onBack }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; show: ShowId; backup: string[]; onBack: () => void }) {
  // The same object while the song plays: the Stage starts again when it changes.
  const [on] = useState(() => {
    const made = singleOf(game, locale), { parts } = getDebutCopy(locale).single;
    const seven = made && sevenShow(game, made.sheet, Object.fromEntries(PARTS.map((p) => [p, parts[p].name])) as SevenShow["parts"], false);
    const behind: Performer[] = backupReady(game).filter((t) => backup.includes(t.id)).map(({ id, name, look, energy, mood }) => ({ id, name, look, energy, mood }));
    return seven && { single: made.single, show: { ...seven, ...(behind.length ? { backup: behind } : {}) } };
  });
  if (!on) return null;
  return (
    <div data-testid="show-stage" data-show={show} className="fixed inset-0 z-50 bg-[#07040f]">
      <StageFlow trainees={[]} style={on.single.style} seed={on.single.seed} venue={show} seven={on.show} sticks={fanTones(game)} onBack={onBack} onDone={(performance) => setGame(playShow(game, backup, performance))} />
    </div>
  );
}
