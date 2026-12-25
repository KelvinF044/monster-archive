"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import type { GameState } from "../engine";
import { poachedPerson, type StaffRole, type WorkId } from "../facilities";
import type { Copy } from "../ui/shared";
import type { GuideGo, GuideId } from "../guide";
import type { MemoryId } from "../memories";
import { roadOf } from "../road";
import Album from "./Album";
import DebutRoom, { type DebutPlace } from "./debut/DebutRoom";
import Diary from "./Diary";
import DailySheet from "./DailySheet";
import FanWall from "./fans/FanWall";
import Film from "./Film";
import GroupTraining from "./GroupTraining";
import Guide from "./Guide";
import Harmony from "./Harmony";
import MeetingPlanner from "./meeting/MeetingPlanner";
import Moment from "./Moment";
import Naming from "./Naming";
import News from "./News";
import Opening from "./Opening";
import Phone from "./Phone";
import Planner from "./Planner";
import Poach from "./Poach";
import Premiere from "./Premiere";
import Agenda from "./promo/Agenda";
import Road from "./Road";
import Staff from "./Staff";
import StudioSession from "./StudioSession";
import Works from "./Works";

/** Windows of packages P2 and P3 over the agency. The clock stops while one is open. */
export type Sheet =
  | { id: "planner"; traineeId?: string }
  | { id: "group" }
  | { id: "harmony" }
  | { id: "works"; work?: WorkId }
  | { id: "staff"; role?: StaffRole }
  /** `chat` = key in game.phone.chats, to open straight in that conversation. */
  | { id: "phone"; chat?: string }
  | { id: "album"; memory?: MemoryId }
  | { id: "daily" }
  /** P4: the road to the debut and its three rooms. */
  | { id: "road" }
  | { id: "film"; traineeId?: string }
  | { id: "studio" }
  | { id: "groupName" }
  | { id: "fandom" }
  /** P5: the office TV (BABYMONSTER news) and the diary of the scenes. */
  | { id: "news"; item?: string }
  | { id: "diary" }
  /** Fase 2: the room of the debut (concept, single, rehearsal). */
  | { id: "debut"; at?: DebutPlace }
  /** Fase 2, after the debut: the wall of the fans and the favourites. */
  | { id: "fans" }
  /** Fase 2, package 4: the week of shows, autographs, rehearsal and rest. */
  | { id: "promo" }
  /** Fase 2, package 5: the programme of the meeting with the fan club. */
  | { id: "meeting" }
  /** P6: Han Seol's guide, open on a topic or on the first new one. */
  | { id: "guide"; topic?: GuideId };

/**
 * Shows the open window, the opening scene of a finished room (game.building.opening), Vanta's call to
 * someone of the team (game.poach) and the small card of a pair moment (game.moment). HubScreen only decides which one is open.
 */
export default function Sheets({ game, setGame, copy, locale, sheet, onOpen, onTab }: {
  game: GameState; setGame: (g: GameState) => void; copy: Copy; locale: Locale; sheet: Sheet | null; onOpen: (s: Sheet | null) => void;
  /** The guide can also lead to a tab of the agency. */
  onTab?: (tab: Extract<GuideGo, { tab: string }>["tab"]) => void;
}) {
  const close = useCallback(() => onOpen(null), [onOpen]);
  const base = { game, setGame, copy, locale, onClose: close };
  let open: ReactNode = null;
  if (sheet?.id === "planner") open = <Planner key="planner" {...base} traineeId={sheet.traineeId} />;
  if (sheet?.id === "group") open = <GroupTraining key="group" {...base} onOpen={onOpen} />;
  if (sheet?.id === "harmony") open = <Harmony key="harmony" game={game} locale={locale} onClose={close} onOpen={onOpen} />;
  if (sheet?.id === "works") open = <Works key="works" {...base} first={sheet.work} />;
  if (sheet?.id === "staff") open = <Staff key="staff" {...base} first={sheet.role} />;
  if (sheet?.id === "phone") open = <Phone key="phone" game={game} setGame={setGame} locale={locale} chat={sheet.chat} onClose={close} onOpen={onOpen} />;
  if (sheet?.id === "album") open = <Album key="album" game={game} setGame={setGame} locale={locale} first={sheet.memory} onClose={close} />;
  if (sheet?.id === "daily") open = <DailySheet key="daily" locale={locale} onClose={close} />;
  if (sheet?.id === "road") open = <Road key="road" {...base} onOpen={onOpen} />;
  if (sheet?.id === "film") open = <Film key="film" {...base} first={sheet.traineeId} onOpen={onOpen} />;
  if (sheet?.id === "studio") open = <StudioSession key="studio" {...base} onOpen={onOpen} />;
  if (sheet?.id === "groupName" || sheet?.id === "fandom") open = <Naming key={sheet.id} what={sheet.id} {...base} onOpen={onOpen} />;
  if (sheet?.id === "news") open = <News key="news" game={game} setGame={setGame} locale={locale} first={sheet.item} onClose={close} />;
  if (sheet?.id === "diary") open = <Diary key="diary" game={game} locale={locale} onClose={close} />;
  if (sheet?.id === "debut") open = <DebutRoom key="debut" {...base} at={sheet.at} onOpen={onOpen} />;
  if (sheet?.id === "fans") open = <FanWall key="fans" game={game} setGame={setGame} locale={locale} onClose={close} onOpen={onOpen} />;
  if (sheet?.id === "promo") open = <Agenda key="promo" game={game} setGame={setGame} locale={locale} onClose={close} onOpen={onOpen} />;
  if (sheet?.id === "meeting") open = <MeetingPlanner key="meeting" game={game} setGame={setGame} locale={locale} onClose={close} onOpen={onOpen} />;
  if (sheet?.id === "guide") open = <Guide key="guide" game={game} setGame={setGame} locale={locale} first={sheet.topic} onClose={close} onGo={(go) => { if ("sheet" in go) onOpen({ id: go.sheet }); else { onOpen(null); onTab?.(go.tab); } }} />;
  const premiere = roadOf(game).premieres[0];
  // Her video just went online: it plays when no other window is open.
  if (!open && premiere) open = <Premiere key={`premiere-${premiere}`} traineeId={premiere} game={game} setGame={setGame} copy={copy} locale={locale} />;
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
