"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useLanguage } from "@/components/LanguageProvider";
import YouTubePlayer from "@/components/YouTubePlayer";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";

import { submitGuess } from "./actions";
import { getArchiveCopy } from "./copy";
import DailyArchiveRanking from "./ranking-panel";
import type { PreviousVideo, RoundProgress, VideoOption } from "./round";
import ShareResult from "./share";
import { recordWin } from "./stats";
import DailyArchiveStats from "./stats-panel";

const indicators = {
  match: "✓",
  different: "×",
  unknown: "—",
  earlier: "↓",
  later: "↑",
} as const;

const listId = "archive-video-options";
// Give the four clue cards time to finish before showing the victory panel.
const revealTimeMs = 1750;
const reducedMotion = "(prefers-reduced-motion: reduce)";

function normalizeTitle(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function VideoThumbnail({ video, compact = false }: { video: VideoOption; compact?: boolean }) {
  return (
    <div className={compact ? "daily-archive-compact-thumb" : "daily-archive-guess-thumb"} aria-hidden="true">
      <YouTubeThumbnail videoId={video.youtubeId} alt="" fallbackGradient="from-[#261c36] to-[#120d1c]" showLabels={false} />
    </div>
  );
}

export default function DailyArchiveGame({
  day,
  rolloverAt,
  available,
  videos,
  previousVideo,
  initialProgress,
  rankingEnabled,
  signedIn,
}: {
  day: string;
  rolloverAt: number;
  available: boolean;
  videos: VideoOption[];
  previousVideo: PreviousVideo | null;
  initialProgress: RoundProgress;
  rankingEnabled: boolean;
  signedIn: boolean;
}) {
  const { locale } = useLanguage();
  const copy = getArchiveCopy(locale);
  const pathname = usePathname();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const [progress, setProgress] = useState(initialProgress);
  const [error, setError] = useState(false);
  const [restoredVictory] = useState(() => Boolean(initialProgress.guesses[0]?.watchUrl));
  const [showVictory, setShowVictory] = useState(restoredVictory);
  const [isPending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const victoryHeading = useRef<HTMLHeadingElement>(null);
  const requestInFlight = useRef(false);

  const { guesses, hints } = progress;
  const latest = guesses[0];
  const watchUrl = latest?.watchUrl;
  const solved = Boolean(watchUrl);
  const winningTitle = solved ? latest.video.title : undefined;
  const countLabel = guesses.length === 1 ? copy.oneAttempt : copy.attempts(guesses.length);
  const guessed = new Set(guesses.map(({ video }) => video.slug));
  const terms = normalizeTitle(query.trim()).split(/\s+/);
  const options = videos.filter(({ slug, title, format }) => {
    const searchable = normalizeTitle([title, copy[format]].join(" "));
    return !guessed.has(slug) && terms.every((term) => searchable.includes(term));
  });
  const hasQuery = query.trim().length > 0;
  const expanded = showSuggestions && hasQuery && options.length > 0 && !isPending && !solved;
  const activeOption = expanded ? options[highlighted] : undefined;

  useEffect(() => {
    function refreshAfterRollover() {
      if (Date.now() >= rolloverAt) router.refresh();
    }

    const timer = window.setTimeout(refreshAfterRollover, Math.max(0, rolloverAt - Date.now()) + 200);
    document.addEventListener("visibilitychange", refreshAfterRollover);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshAfterRollover);
    };
  }, [rolloverAt, router]);

  useEffect(() => {
    if (winningTitle) recordWin({ day, title: winningTitle, attempts: guesses.length });
  }, [day, guesses.length, winningTitle]);

  useEffect(() => {
    if (!solved || restoredVictory) return;
    const delay = window.matchMedia(reducedMotion).matches ? 0 : revealTimeMs;
    const timeout = window.setTimeout(() => setShowVictory(true), delay);
    return () => window.clearTimeout(timeout);
  }, [restoredVictory, solved]);

  useEffect(() => {
    if (!showVictory || restoredVictory) return;
    const heading = victoryHeading.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({
      block: "nearest",
      behavior: window.matchMedia(reducedMotion).matches ? "auto" : "smooth",
    });
  }, [restoredVictory, showVictory]);

  function closeSuggestions() {
    setShowSuggestions(false);
    setHighlighted(-1);
  }

  function submitVideo(video: VideoOption) {
    if (!available || solved || requestInFlight.current || guessed.has(video.slug)) return;

    requestInFlight.current = true;
    setError(false);
    closeSuggestions();
    startTransition(async () => {
      try {
        const result = await submitGuess(day, video.slug);
        if (!result) {
          setError(true);
          return;
        }

        if (result.status === "expired") {
          router.refresh();
          return;
        }

        setProgress(result.progress);
        setQuery("");
      } catch {
        setError(true);
      } finally {
        requestInFlight.current = false;
      }
    });
  }

  function handleGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasQuery || isPending || solved) return;

    const choice = activeOption ?? (options.length === 1 ? options[0] : undefined);
    if (choice) {
      submitVideo(choice);
      return;
    }

    input.current?.focus();
    setShowSuggestions(true);
    setHighlighted(options.length ? 0 : -1);
  }

  function handleSearchKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") closeSuggestions();
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    if (!hasQuery || !options.length || isPending || solved) return;

    event.preventDefault();
    const next = event.key === "ArrowDown"
      ? (highlighted + 1) % options.length
      : (highlighted <= 0 ? options.length - 1 : highlighted - 1);

    setShowSuggestions(true);
    setHighlighted(next);
    requestAnimationFrame(() => {
      document.getElementById(listId + "-" + next)?.scrollIntoView({ block: "nearest" });
    });
  }

  return (
    <main className="daily-archive-stage">
      <header className="daily-archive-masthead">
        <div className="daily-archive-masthead-inner">
          <p className="daily-archive-wordmark">{copy.name}</p>
          <h1>{copy.headingStart}{" "}<span>{copy.headingEnd}</span></h1>
          <p className="daily-archive-intro">{copy.intro}</p>
        </div>
      </header>

      <div className="daily-archive-board">
        <DailyArchiveStats day={day} revealPending={solved && !showVictory} />
        {showVictory && watchUrl ? (
          <section className="daily-archive-victory" aria-labelledby="archive-victory">
            <div className="daily-archive-victory-copy">
              <span className="daily-archive-victory-mark" aria-hidden="true">✓</span>
              <h2 id="archive-victory" tabIndex={-1} ref={victoryHeading}>{copy.victory}</h2>
              <p className="daily-archive-winning-title">{latest.video.title}</p>
              <p className="daily-archive-win-count">{countLabel}</p>
              <div className="daily-archive-victory-actions">
                <a className="daily-archive-watch-link" href={watchUrl}>
                  {copy.watch} <span aria-hidden="true">→</span>
                </a>
                <ShareResult day={day} guesses={guesses} path={pathname} />
              </div>
            </div>
            <div className="daily-archive-player">
              <YouTubePlayer
                videoId={latest.video.youtubeId}
                title={latest.video.title}
                expectedPath={pathname}
                autoPlayMuted={!restoredVictory}
              />
            </div>
          </section>
        ) : !available ? (
          <p className="daily-archive-console">{copy.unavailable}</p>
        ) : (
          <form
            onSubmit={handleGuess}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) closeSuggestions();
            }}
            aria-busy={isPending}
            className="daily-archive-console"
          >
            <label className="daily-archive-search-label" htmlFor="archive-video-search">{copy.searchLabel}</label>

            <div className="daily-archive-search-row">
              <div className="daily-archive-search-field">
                <input
                  ref={input}
                  id="archive-video-search"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={expanded}
                  aria-controls={expanded ? listId : undefined}
                  aria-activedescendant={activeOption ? listId + "-" + highlighted : undefined}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setShowSuggestions(true);
                    setHighlighted(-1);
                    setError(false);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onKeyDown={handleSearchKeys}
                  autoComplete="off"
                  placeholder={copy.placeholder}
                  readOnly={isPending || solved}
                  className="daily-archive-search-input"
                />
                {expanded && (
                  <div id={listId} role="listbox" aria-label={copy.searchLabel} className="daily-archive-options">
                    {options.map((video, index) => (
                      <button
                        key={video.slug}
                        id={listId + "-" + index}
                        type="button"
                        role="option"
                        tabIndex={-1}
                        aria-selected={highlighted === index}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => submitVideo(video)}
                        className="daily-archive-option"
                      >
                        <VideoThumbnail video={video} compact />
                        <span>
                          <span className="daily-archive-option-title">{video.title}</span>
                          <span className="daily-archive-option-format">{copy[video.format]}</span>
                        </span>
                        <span className="daily-archive-option-arrow" aria-hidden="true">→</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button className="daily-archive-send" type="submit" disabled={!hasQuery || !options.length || isPending || solved} aria-label={copy.submit}>
                <span>{isPending ? copy.checking : copy.submit}</span>
                <span className="daily-archive-send-icon" aria-hidden="true">{isPending ? "…" : "→"}</span>
              </button>
            </div>

            {showSuggestions && hasQuery && !options.length && <p className="daily-archive-feedback" role="status">{copy.noResults}</p>}
            {error && <p className="daily-archive-error" role="alert">{copy.error}</p>}
            <div className="daily-archive-console-footer">
              <span>{copy.unlimited}</span>
              <span role="status" className="daily-archive-count">{countLabel}</span>
            </div>
            {rankingEnabled && !signedIn && !guesses.length && (
              <a className="daily-archive-ranking-signin" href="/login?next=daily-archive">{copy.rankSignIn}</a>
            )}
            {rankingEnabled && signedIn && !solved && (
              <p className="daily-archive-ranking-notice">{copy.rankAutoNotice}</p>
            )}
          </form>
        )}

        {!solved && hints.length > 0 && (
          <section className="daily-archive-hints">
            <h2>{copy.hintsTitle}</h2>
            <ul>
              {hints.map((hint, index) => (
                <li key={index}>{hint[locale]}</li>
              ))}
            </ul>
          </section>
        )}

        {guesses.length > 0 && (
          <section className="daily-archive-history" aria-labelledby="archive-guesses">
            <div className="daily-archive-history-header">
              <h2 id="archive-guesses">{copy.history}</h2>
              <details className="daily-archive-legend">
                <summary>{copy.legend}</summary>
                <ul>
                  {(Object.keys(indicators) as (keyof typeof indicators)[]).map((kind) => (
                    <li key={kind} data-tone={kind}>
                      <span aria-hidden="true">{indicators[kind]}</span> {copy[kind]}
                    </li>
                  ))}
                </ul>
              </details>
            </div>

            <ul className="daily-archive-guesses">
              {guesses.map((guess) => (
                <li key={guess.video.slug} className="daily-archive-guess" data-winner={Boolean(guess.watchUrl)}>
                  <div className="daily-archive-guess-identity">
                    <VideoThumbnail video={guess.video} />
                    <h3>{guess.video.title}</h3>
                  </div>
                  <dl className="daily-archive-clues">
                    {([
                      ["format", copy[guess.video.format]],
                      ["era", guess.video.era],
                      ["release", guess.video.release ?? copy.unknown],
                      ["year", guess.video.year],
                    ] as const).map(([field, value]) => {
                      const comparison = guess[field];

                      return (
                        <div key={field} className="daily-archive-clue" data-tone={comparison}>
                          <dt>{copy[field]}</dt>
                          <dd className="daily-archive-clue-value">{value}</dd>
                          <dd className="daily-archive-clue-status">
                            <span aria-hidden="true">{indicators[comparison]}</span>
                            {comparison !== "unknown" && copy[comparison]}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        )}

        {rankingEnabled && showVictory && watchUrl && <DailyArchiveRanking day={day} />}

        {previousVideo && (
          <p className="daily-archive-previous">
            <span>{copy.previousVideo}</span>
            <a href={previousVideo.watchUrl}>{previousVideo.title}</a>
          </p>
        )}
      </div>
    </main>
  );
}
