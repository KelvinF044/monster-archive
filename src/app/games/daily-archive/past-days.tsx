"use client";

import { useSyncExternalStore } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getArchiveCopy } from "./copy";
import { getServerWinsSnapshot, getWinsSnapshot, mergeWins, subscribeToWins } from "./stats";
import type { ArchiveWin } from "./stats";

const practicePrefix = "monster-daily-archive-practice:";
const practiceChanged = "daily-archive-practice-changed";

type Practice = { slugs: string[]; solved: boolean };

export function readPractice(day: string): Practice | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(practicePrefix + day) ?? "null");
    if (!saved || !Array.isArray(saved.slugs)) return null;
    return { slugs: saved.slugs.filter((slug: unknown) => typeof slug === "string"), solved: saved.solved === true };
  } catch {
    return null;
  }
}

export function savePractice(day: string, slugs: string[], solved: boolean) {
  try {
    window.localStorage.setItem(practicePrefix + day, JSON.stringify({ slugs, solved }));
    window.dispatchEvent(new Event(practiceChanged));
  } catch {
    // Storage disabled: the replay still works until the page is closed.
  }
}

function subscribePractice(listener: () => void) {
  window.addEventListener(practiceChanged, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(practiceChanged, listener);
    window.removeEventListener("storage", listener);
  };
}

function practiceSnapshot() {
  const solved: string[] = [];
  try {
    const storage = window.localStorage;
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith(practicePrefix) && readPractice(key.slice(practicePrefix.length))?.solved) {
        solved.push(key.slice(practicePrefix.length));
      }
    }
  } catch {
    // Ignore: no marks without storage.
  }
  return solved.sort().join(",");
}

/** Chips for the last days with a round; each one opens that day in practice mode. */
export default function PastDays({ days, today, current, accountWins }: {
  days: string[];
  today: string;
  current: string;
  accountWins: ArchiveWin[] | null;
}) {
  const { t } = useLanguage();
  const { locale } = useLanguage();
  const copy = getArchiveCopy(t);
  const wins = useSyncExternalStore(subscribeToWins, getWinsSnapshot, getServerWinsSnapshot);
  const practice = useSyncExternalStore(subscribePractice, practiceSnapshot, () => "");
  if (!days.length) return null;

  const solved = new Set([
    ...mergeWins(JSON.parse(wins) as ArchiveWin[], accountWins).map((win) => win.day),
    ...practice.split(",").filter(Boolean),
  ]);
  const format = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", timeZone: "UTC" });
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });

  return (
    <section className="daily-archive-past" aria-labelledby="archive-past">
      <h2 id="archive-past">{copy.pastTitle}</h2>
      <p className="daily-archive-past-note">{copy.pastNote}</p>
      <ul>
        {days.filter((day) => day < today).map((day) => {
          const date = new Date(`${day}T00:00:00Z`);
          const done = solved.has(day);
          return (
            <li key={day}>
              <a
                href={`/games/daily-archive?dia=${day}`}
                className="daily-archive-past-day"
                data-solved={done}
                aria-current={day === current ? "page" : undefined}
              >
                <span className="daily-archive-past-weekday">{weekday.format(date)}</span>
                <span className="daily-archive-past-date">{format.format(date)}</span>
                <span className="daily-archive-past-status" aria-label={done ? copy.pastSolved : undefined}>
                  {done ? "✓" : day === current ? "•" : ""}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
