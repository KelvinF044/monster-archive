import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import Backdrop from "../backdrops";
import { getP5Copy } from "../content/p5-copy";
import { PHASE1_SCENES, type SceneLine } from "../content/phase1-scenes";
import { sceneText } from "../content/scene-text";
import type { GameState } from "../engine";
import { finishScene, plotOf, sceneVersion } from "../plot";

/**
 * PROVISIONAL (package P5): a dated scene of Fase 1, full screen. The Visual team replaces the look; the
 * contract stays: it reads plot.now, and calls finishScene once, at the end of the follow-up.
 */
export default function Phase1Scene({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const c = getP5Copy(locale).scene, now = plotOf(game).now;
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<{ choice: 0 | 1; version: number } | null>(null);
  if (!now) return null;
  const text = sceneText(game, now, locale), lines: SceneLine[] = picked ? text.choices![picked.choice].after[picked.version] : text.lines;
  const bg = PHASE1_SCENES[now.id].bg, choosing = !picked && step >= lines.length;
  const next = () => {
    if (step + 1 < lines.length || (!picked && text.choices)) return setStep(step + 1);
    setGame(finishScene(game, picked?.choice, picked?.version));
  };
  const choose = (choice: 0 | 1) => { setPicked({ choice, version: sceneVersion(game, now.id, choice, text.choices![choice].after.length) }); setStep(0); };
  return (
    <section data-testid="p1-scene" data-scene={now.id} className="relative flex min-h-0 flex-1 flex-col justify-end overflow-hidden p-4">
      <Backdrop id={bg[Math.min(picked ? bg.length : step, bg.length - 1)]} />
      <div className="relative mx-auto w-full max-w-3xl space-y-2 rounded-2xl bg-black/80 p-4">
        <h1 className="font-display text-xl">{text.title}</h1>
        {choosing ? text.choices!.map((o, i) => (
          <button key={o.label} type="button" data-testid={`p1-choice-${i}`} onClick={() => choose(i as 0 | 1)} className="block w-full rounded-xl border border-white/30 p-3 text-left"><b>{o.label}</b><span className="block text-sm">{o.hint}</span></button>
        )) : (
          <button type="button" data-testid="p1-next" onClick={next} className="block w-full text-left"><b>{lines[step][0]}</b> {lines[step][1]} <span className="block text-sm">{c.next} ▸</span></button>
        )}
      </div>
    </section>
  );
}
