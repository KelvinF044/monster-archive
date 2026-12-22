"use client";

import { useSyncExternalStore } from "react";
import { displayDate, eventClock } from "@/lib/editorial/model";
import { editorialCopy } from "@/lib/editorial/copy";
import type { Event } from "@/lib/editorial/data";
import { useLanguage } from "@/components/LanguageProvider";

const subscribe = () => () => {};
const clientZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const serverZone = () => "";
export default function EventTime({ event }: { event: Pick<Event,"starts_on"|"ends_on"|"starts_at"|"ends_at"|"timezone"|"time_kind"> }) {
  const { t } = useLanguage();
  const zone = useSyncExternalStore(subscribe, clientZone, serverZone);
  const c = editorialCopy(t);
  const { starts_on, ends_on, starts_at, ends_at, timezone, time_kind } = event;
  const start = displayDate(starts_on,t), end = ends_on && ends_on !== starts_on ? displayDate(ends_on,t) : "";
  const dates = start ? start + (end ? " – " + end : "") : c.dateTba;
  const original = eventClock(starts_at,timezone,t), originalEnd = eventClock(ends_at,timezone,t);
  if (time_kind !== "timed" || !original) return <div className="text-sm leading-6"><p className="font-bold text-zinc-200">{dates}</p><p className="text-zinc-400">{time_kind === "all_day" ? c.allDay : c.timeTba}{timezone ? ` · ${timezone}` : ""}</p></div>;
  const local = eventClock(starts_at,zone,t), localEnd = eventClock(ends_at,zone,t);
  return <div className="space-y-2 text-sm leading-6">
    <div><p className="text-xs text-zinc-400">{c.originalTime} · {timezone}</p><p className="font-bold text-zinc-200">{original}{originalEnd ? " – " + originalEnd : end ? " – " + end : ""}</p></div>
    {local && zone !== timezone && <div><p className="text-xs text-purple-300">{c.yourTime} · {zone}</p><p className="font-semibold">{local}{localEnd ? " – " + localEnd : ""}</p></div>}
  </div>;
}
