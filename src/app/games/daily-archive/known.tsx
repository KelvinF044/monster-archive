"use client";

import { useSyncExternalStore } from "react";
import type { CSSProperties } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { eraAccent } from "@/lib/design/colors";

import { getArchiveCopy } from "./copy";
import type { Guess } from "./round";

export function eraSlug(name: string) {
  return name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function eraStyle(name: string) {
  return { "--accent": eraAccent(eraSlug(name)) } as CSSProperties;
}

function subscribeToSeconds(listener: () => void) {
  const timer = window.setInterval(listener, 1000);
  return () => window.clearInterval(timer);
}

function currentSecond() {
  return Math.floor(Date.now() / 1000) * 1000;
}

/** Ticks down to the next daily rollover (Brasília midnight). */
export function Countdown({ target, label }: { target: number; label: string }) {
  const now = useSyncExternalStore(subscribeToSeconds, currentSecond, () => null);

  const left = now === null ? null : Math.max(0, target - now);
  const pad = (value: number) => String(value).padStart(2, "0");
  const text = left === null
    ? "--:--:--"
    : `${pad(Math.floor(left / 3_600_000))}:${pad(Math.floor(left / 60_000) % 60)}:${pad(Math.floor(left / 1000) % 60)}`;

  return (
    <span className="daily-archive-countdown">
      <span>{label}</span>
      <time suppressHydrationWarning>{text}</time>
    </span>
  );
}

type Slot = { field: "format" | "era" | "release" | "year"; value: string | null; note?: string; era?: string };

/**
 * Sums up what the guesses so far reveal about the answer. Everything here is
 * derived from the same comparisons shown on each guess card.
 */
export function KnownSummary({ guesses }: { guesses: Guess[] }) {
  const { locale } = useLanguage();
  const copy = getArchiveCopy(locale);

  const formatMatch = guesses.find((guess) => guess.format === "match");
  const formatMiss = guesses.find((guess) => guess.format === "different");
  // There are only two formats, so a miss on one confirms the other.
  const format = formatMatch
    ? copy[formatMatch.video.format]
    : formatMiss ? copy[formatMiss.video.format === "mv" ? "performance" : "mv"] : null;

  const eraMatch = guesses.find((guess) => guess.era === "match");
  const erasOut = new Set(guesses.filter((guess) => guess.era !== "match").map((guess) => guess.video.era));

  let eraFrom: Guess["video"] | null = null;
  let eraTo: Guess["video"] | null = null;
  for (const guess of guesses) {
    const rank = guess.video.eraRank;
    if (rank === null || rank === undefined) continue;
    if (guess.era === "later" && (eraFrom?.eraRank ?? -Infinity) < rank) eraFrom = guess.video;
    if (guess.era === "earlier" && (eraTo?.eraRank ?? Infinity) > rank) eraTo = guess.video;
  }
  const eraRange = eraFrom && eraTo ? copy.eraBetween(eraFrom.era, eraTo.era)
    : eraFrom ? copy.eraAfter(eraFrom.era) : eraTo ? copy.eraBefore(eraTo.era) : null;

  const releaseMatch = guesses.find((guess) => guess.release === "match" && guess.video.release);
  const releasesOut = new Set(guesses.filter((guess) => guess.release === "different").map((guess) => guess.video.release));

  const yearMatch = guesses.find((guess) => guess.year === "match");
  let from: number | null = null;
  let to: number | null = null;
  for (const guess of guesses) {
    if (guess.year === "later") from = Math.max(from ?? -Infinity, guess.video.year + 1);
    if (guess.year === "earlier") to = Math.min(to ?? Infinity, guess.video.year - 1);
  }
  const year = yearMatch
    ? String(yearMatch.video.year)
    : from !== null && to !== null ? (from === to ? String(from) : `${from}–${to}`)
      : from !== null ? copy.yearFrom(from) : to !== null ? copy.yearTo(to) : null;

  const slots: Slot[] = [
    { field: "format", value: format },
    eraMatch
      ? { field: "era", value: eraMatch.video.era, era: eraMatch.video.era }
      : eraRange
        ? { field: "era", value: eraRange, note: "≈" }
        : { field: "era", value: null, note: erasOut.size ? copy.ruledOut(erasOut.size) : undefined },
    {
      field: "release",
      value: releaseMatch?.video.release ?? null,
      note: !releaseMatch && releasesOut.size ? copy.ruledOut(releasesOut.size) : undefined,
    },
    { field: "year", value: year, note: yearMatch || year === null ? undefined : "≈" },
  ];

  return (
    <section className="daily-archive-known" aria-labelledby="archive-known">
      <h2 id="archive-known">{copy.knownTitle}</h2>
      <dl>
        {slots.map(({ field, value, note, era }) => (
          <div
            key={field}
            className="daily-archive-known-slot"
            data-found={Boolean(value && note !== "≈")}
            data-partial={Boolean(value && note === "≈")}
            style={era ? eraStyle(era) : undefined}
          >
            <dt>{copy[field]}</dt>
            <dd>{value ?? "?"}</dd>
            {note && note !== "≈" && <dd className="daily-archive-known-note">{note}</dd>}
          </div>
        ))}
      </dl>
      {!guesses.length && <p className="daily-archive-known-empty">{copy.knownEmpty}</p>}
    </section>
  );
}
