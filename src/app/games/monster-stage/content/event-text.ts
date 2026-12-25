import type { Locale } from "@/lib/i18n/config";

import { getEventCopy, getFollowUps } from "../events-copy";
import { getFxCopy } from "../fx-copy";
import { isPhase1Event, type EventId, type Phase0EventId } from "../phase0";
import { getPhase1Event } from "./phase1-events";
import type { SceneLine } from "./phase1-scenes";
import { getPhase2Event, isPhase2Event } from "./phase2-events";

export type EventView = { title: string; body: string; choices: [EventChoiceView, EventChoiceView] };
type EventChoiceView = { label: string; hint: string; stamp: string; after: SceneLine[][] };

/** Any event, of Fase 0 (events-copy.ts), of Fase 1 (phase1-events.ts) or of the seven after the debut (phase2-events.ts), in one shape for the window. */
export function eventView(locale: Locale, id: EventId, n: string, o = ""): EventView {
  if (isPhase2Event(id)) return getPhase2Event(locale, id, n, o);
  if (isPhase1Event(id)) return getPhase1Event(locale, id, n, o);
  const old = id as Phase0EventId, text = getEventCopy(locale)[old], stamp = getFxCopy(locale).eventStamp[old];
  return {
    title: text.title, body: text.body(n, o),
    choices: [
      { label: text.a(n), hint: text.ah, stamp: stamp[0], after: getFollowUps(locale, old, 0, n, o) },
      { label: text.b, hint: text.bh, stamp: stamp[1], after: getFollowUps(locale, old, 1, n, o) },
    ],
  };
}
