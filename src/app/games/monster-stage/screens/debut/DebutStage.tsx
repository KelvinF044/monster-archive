import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { PARTS } from "../../debut";
import type { GameState } from "../../engine";
import { firstStage } from "../../launch";
import { fanTones } from "../../road";
import { single as singleOf } from "../../sheets/debut/data";
import { sevenShow, type SevenShow } from "../../stage/seven";
import StageFlow from "../../stage/StageFlow";

/**
 * The first stage of the seven: the Stage of the full rehearsal, with the seats full and the lightsticks of the fan club.
 * Nothing is written in the save before the end of the song: leaving before it begins, or reloading the page, comes back to
 * the curtain, and the night waits.
 */
export default function DebutStage({ game, setGame, locale, onBack }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onBack: () => void }) {
  // The same object while the song plays: the Stage starts again when it changes.
  const [on] = useState(() => {
    const made = singleOf(game, locale), { parts } = getDebutCopy(locale).single;
    return made && { single: made.single, show: sevenShow(game, made.sheet, Object.fromEntries(PARTS.map((p) => [p, parts[p].name])) as SevenShow["parts"], false) };
  });
  if (!on?.show) return null;
  return (
    <div data-testid="debut-stage" className="fixed inset-0 z-50 bg-[#07040f]">
      <StageFlow trainees={[]} style={on.single.style} seed={on.single.seed} venue="hall" seven={on.show} sticks={fanTones(game)} onBack={onBack} onDone={(performance) => setGame(firstStage(game, performance))} />
    </div>
  );
}
