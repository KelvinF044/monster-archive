"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import { poachedPerson, type StaffRole, type WorkId } from "../facilities";
import type { Copy } from "../ui/shared";
import GroupTraining from "./GroupTraining";
import Harmony from "./Harmony";
import Moment from "./Moment";
import Opening from "./Opening";
import Planner from "./Planner";
import Poach from "./Poach";
import Staff from "./Staff";
import Works from "./Works";

/** Windows of package P2 over the agency. The clock stops while one is open. */
export type Sheet =
  | { id: "planner"; traineeId?: string }
  | { id: "group" }
  | { id: "harmony" }
  | { id: "works"; work?: WorkId }
  | { id: "staff"; role?: StaffRole };

/**
 * Shows the open window, the opening scene of a finished room (game.building.opening), Vanta's call to
 * someone of the team (game.poach) and the small card of a pair moment (game.moment). HubScreen only decides which one is open.
 */
export default function Sheets({ game, setGame, copy, locale, sheet, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; sheet: Sheet | null; onOpen: (s: Sheet | null) => void;
}) {
  const close = useCallback(() => onOpen(null), [onOpen]);
  const base = { game, setGame, copy, locale, onClose: close };
  let open: ReactNode = null;
  if (sheet?.id === "planner") open = <Planner key="planner" {...base} traineeId={sheet.traineeId} />;
  if (sheet?.id === "group") open = <GroupTraining key="group" {...base} onOpen={onOpen} />;
  if (sheet?.id === "harmony") open = <Harmony key="harmony" game={game} locale={locale} onClose={close} onOpen={onOpen} />;
  if (sheet?.id === "works") open = <Works key="works" {...base} first={sheet.work} />;
  if (sheet?.id === "staff") open = <Staff key="staff" {...base} first={sheet.role} />;
  const done = game.building?.opening, wanted = poachedPerson(game);
  if (wanted) open = <Poach key={`poach-${wanted.id}`} person={wanted} game={game} setGame={setGame} copy={copy} locale={locale} />;
  // A finished room is seen before anything else.
  if (done) open = <Opening key={`opening-${done}`} work={done} game={game} setGame={setGame} copy={copy} locale={locale} />;
  return (
    <>
      <AnimatePresence>{open}</AnimatePresence>
      <Moment game={game} setGame={setGame} locale={locale} quiet={open !== null} />
    </>
  );
}
