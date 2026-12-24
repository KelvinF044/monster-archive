import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getDebutCopy } from "../../content/debut-copy";
import { singleStep } from "../../debut";
import type { GameState } from "../../engine";
import { DUR, EASE } from "../../motion-tokens";
import { promoStarted } from "../../promo";
import { useSfx } from "../../sfx/useSfx";
import type { Copy } from "../../ui/shared";
import SheetFrame, { SheetHead } from "../SheetFrame";
import type { Sheet } from "../Sheets";
import ConceptChooser from "./ConceptChooser";
import CountdownWall from "./CountdownWall";
import MvPremiere from "./MvPremiere";
import MvStudio from "./MvStudio";
import Rehearsal from "./Rehearsal";
import SingleDesk from "./SingleDesk";
import SingleMade from "./SingleMade";
import Wall from "./Wall";

export type DebutPlace = "wall" | "concept" | "single" | "rehearsal" | "video" | "premiere" | "countdown";

/** Fase 2: the room of the debut. Everything happens inside it: the wall, the clothes and the light, the song, and the way to the stage. */
export default function DebutRoom({ game, setGame, copy, locale, at = "wall", onClose, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; at?: DebutPlace; onClose: () => void; onOpen: (s: Sheet | null) => void;
}) {
  const c = getDebutCopy(locale), { play } = useSfx(), step = singleStep(game);
  const [place, setPlace] = useState<DebutPlace>(at);
  const go = (p: DebutPlace) => { play("click"); setPlace(p); };
  // While the song plays, Esc belongs to the stage: it pauses there.
  const back = () => { if (!document.querySelector("[data-testid=rhythm-stage]")) go("wall"); };
  return (
    <SheetFrame id="debut" label={c.room.title} onClose={place === "wall" ? onClose : back} className="bg-[#1a0f33]">
      <AnimatePresence mode="wait" initial={false}>
        <m.div key={place} data-testid={`debut-place-${place}`} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: DUR.panel, ease: EASE.out } }} exit={{ opacity: 0, transition: { duration: DUR.exit } }} className="absolute inset-0 flex flex-col">
          {place === "wall" ? <><SheetHead title={c.room.title} hint={<span className="[@media(max-height:700px)]:hidden lg:!inline">{c.room.hint}</span>} onClose={onClose} /><Wall game={game} locale={locale} onGo={go} onRoad={() => onOpen({ id: "road" })} onFans={() => { play("click"); onOpen({ id: "fans" }); }} onWeek={promoStarted(game) ? () => { play("click"); onOpen({ id: "promo" }); } : undefined} /></> : null}
          {place === "concept" ? <ConceptChooser game={game} setGame={setGame} copy={copy} locale={locale} onBack={() => go("wall")} onClose={onClose} /> : null}
          {place === "single" ? (step === "free" ? <SingleDesk game={game} setGame={setGame} locale={locale} onBack={() => go("wall")} onClose={onClose} /> : step === "concept" ? null : <SingleMade game={game} locale={locale} onGo={go} onClose={onClose} />) : null}
          {place === "video" ? <MvStudio game={game} setGame={setGame} copy={copy} locale={locale} onGo={go} onClose={onClose} /> : null}
          {place === "premiere" ? <MvPremiere game={game} setGame={setGame} locale={locale} onGo={go} onClose={onClose} /> : null}
          {place === "countdown" ? <CountdownWall game={game} setGame={setGame} locale={locale} onGo={go} onClose={onClose} /> : null}
          {place === "rehearsal" ? <Rehearsal game={game} setGame={setGame} copy={copy} locale={locale} onClose={() => go("wall")} /> : null}
        </m.div>
      </AnimatePresence>
    </SheetFrame>
  );
}
