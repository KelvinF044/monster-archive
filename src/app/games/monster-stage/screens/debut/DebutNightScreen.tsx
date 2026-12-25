import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { debutWork } from "../../debut";
import type { GameState } from "../../engine";
import { prefersReducedMotion } from "../../fx/reduced";
import { answerFans, launchOf, releaseSingle, replied, type Reply } from "../../launch";
import { FILM_LOOK } from "../../mv/scene/look";
import { useSfx } from "../../sfx/useSfx";
import Curtain from "./Curtain";
import DebutStage from "./DebutStage";
import Midnight from "./Midnight";
import { PaperRain, range } from "./night-parts";
import Released from "./Released";
import ReplyDesk from "./ReplyDesk";

/**
 * The night of the debut. The save says which half is missing (no release, no answer, no stage), so closing the page comes
 * back to the start of that half; what is only on this screen (the numbers climbing, the answer being read) is not saved.
 */
export default function DebutNightScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const { play } = useSfx(), launch = launchOf(game), look = FILM_LOOK[debutWork(game).concept ?? "elegant"];
  const [how, setHow] = useState<"pressed" | "late" | "skipped" | null>(null), [asking, setAsking] = useState(false), [sent, setSent] = useState<{ topic: Reply; who?: string } | null>(null), [stage, setStage] = useState(false), [flash, setFlash] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Somebody is explaining the night for the first time (ScreenRouter): the clock waits.
  const held = !(game.helpSeen ?? []).includes("debutNight");

  const release = (by: "pressed" | "late" | "skipped") => {
    const out = () => { setHow(by); setGame(releaseSingle(game)); };
    if (prefersReducedMotion()) { out(); return; }
    play("fanfare"); setFlash(true);
    // Behind the light, the window turns into the street.
    timer.current = window.setTimeout(() => { out(); timer.current = window.setTimeout(() => setFlash(false), 3600); }, 420);
  };
  const send = (topic: Reply, who?: string) => { play("evalGood"); setSent({ topic, ...(who ? { who } : {}) }); setGame(answerFans(game, topic, who)); };

  if (stage) return <DebutStage game={game} setGame={setGame} locale={locale} onBack={() => setStage(false)} />;
  return (
    <>
      {!launch ? <Midnight game={game} locale={locale} held={held} onRelease={release} />
        : sent || (!replied(game) && asking) ? <ReplyDesk game={game} locale={locale} sent={sent} onSend={send} onNext={() => { setSent(null); setAsking(false); }} />
          : !replied(game) ? <Released game={game} locale={locale} fresh={how !== null} late={how === "late"} onNext={() => setAsking(true)} />
            : <Curtain game={game} locale={locale} onStage={() => setStage(true)} />}
      {flash ? (
        <div aria-hidden="true" data-testid="launch-flash" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          <i className="ms-outflash absolute inset-0" style={{ background: `radial-gradient(circle at 60% 50%, #fff 20%, ${look.leaks[0]} 70%, ${look.leaks[1]})` }} />
          {range(3).map((i) => <i key={i} className="ms-outring absolute left-1/2 top-1/2 block aspect-square w-[150vmax] rounded-full border-[1.2rem]" style={{ borderColor: look.pop[i % look.pop.length], animationDelay: `${0.1 + i * 0.16}s` }} />)}
          <PaperRain colors={look.pop} delay={0.35} rain={3} n={110} />
        </div>
      ) : null}
    </>
  );
}
