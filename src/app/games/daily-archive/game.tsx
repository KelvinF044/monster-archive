"use client";

import Icon from "@/components/Icon";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useSitePath, useSiteRouter } from "@/lib/i18n/navigation";
import { localPath } from "@/lib/i18n/paths";

import { useLanguage } from "@/components/LanguageProvider";
import YouTubePlayer from "@/components/YouTubePlayer";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";

import { evaluatePracticeGuesses, submitGuess } from "./actions";
import { getArchiveCopy } from "./copy";
import { hintText } from "./hint-text";
import DailyArchiveRanking from "./ranking-panel";
import type { PreviousVideo, RoundProgress, VideoOption } from "./round";
import ShareResult from "./share";
import { getServerWinsSnapshot, getWinsSnapshot, getWinStats, mergeWins, recordWin, subscribeToWins } from "./stats";
import PastDays, { readPractice, savePractice } from "./past-days";
import StoryButton from "@/components/StoryButton";
import type { ArchiveWin } from "./stats";
import { Countdown, KnownSummary, eraStyle } from "./known";
import { HornDot } from "@/components/BrandMark";
import DailyArchiveStats from "./stats-panel";

const indicators = {
  match: "✓",
  different: "×",
  unknown: "—",
  earlier: "↓",
  later: "↑",
} as const;

const listId = "archive-video-options";
const archivePath = "/games/daily-archive";
// Give the four clue cards time to finish before showing the victory panel.
const revealTimeMs = 1750;
const reducedMotion = "(prefers-reduced-motion: reduce)";

function normalizeTitle(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function useStreak(day: string, accountWins: ArchiveWin[] | null) {
  const snapshot = useSyncExternalStore(subscribeToWins, getWinsSnapshot, getServerWinsSnapshot);
  return getWinStats(mergeWins(JSON.parse(snapshot) as ArchiveWin[], accountWins), day).current;
}

function VideoThumbnail({ video, compact = false }: { video: VideoOption; compact?: boolean }) {
  return (
    <div className={compact ? "daily-archive-compact-thumb" : "daily-archive-guess-thumb"} aria-hidden="true">
      <YouTubeThumbnail videoId={video.youtubeId} alt="" sizes="80px" fallbackGradient="from-[#261c36] to-[#120d1c]" showLabels={false} />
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
  practice,
  today,
  pastDays,
  accountWins,
}: {
  practice: boolean;
  today: string;
  pastDays: string[];
  accountWins: ArchiveWin[] | null;
  day: string;
  rolloverAt: number;
  available: boolean;
  videos: VideoOption[];
  previousVideo: PreviousVideo | null;
  initialProgress: RoundProgress;
  rankingEnabled: boolean;
  signedIn: boolean;
}) {
  const { t } = useLanguage();
  const copy = getArchiveCopy(t);
  const pathname = useSitePath();
  const router = useSiteRouter();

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
    if (winningTitle && !practice) recordWin({ day, title: winningTitle, attempts: guesses.length });
  }, [day, guesses.length, practice, winningTitle]);

  // Practice rounds keep their guesses in this browser only.
  useEffect(() => {
    if (!practice || !available) return;
    const saved = readPractice(day);
    if (!saved?.slugs.length) return;
    let active = true;
    evaluatePracticeGuesses(day, saved.slugs).then((result) => {
      if (active && result) setProgress(result);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [available, day, practice]);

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
        if (practice) {
          const slugs = [...guesses.map((guess) => guess.video.slug).reverse(), video.slug];
          const next = await evaluatePracticeGuesses(day, slugs);
          if (!next) {
            setError(true);
            return;
          }
          savePractice(day, slugs, Boolean(next.guesses[0]?.watchUrl));
          setProgress(next);
          setQuery("");
          return;
        }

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

  const misses = guesses.filter((guess) => !guess.watchUrl).length;
  const dateLabel = new Intl.DateTimeFormat(t.tag, { day: "2-digit", month: "short", timeZone: "UTC" }).format(new Date(day));
  const streak = useStreak(day, accountWins);

  return (
    <main className="daily-archive-stage" data-playing={available && !solved}>
      <header className="daily-archive-masthead">
        <div className="daily-archive-masthead-inner">
          <p className="daily-archive-wordmark">
            <HornDot className="daily-archive-horn" />
            {copy.name}
          </p>
          <h1>{copy.headingStart}{" "}<span>{copy.headingEnd}</span></h1>
          <p className="daily-archive-intro">{copy.intro}</p>
          <div className="daily-archive-meta">
            {practice ? (
              <>
                <span className="chip chip-violet">{copy.practiceLabel} · {dateLabel}</span>
                <a className="daily-archive-back" href={archivePath}>← {copy.backToToday}</a>
              </>
            ) : (
              <>
                <span className="chip chip-violet">{copy.today} · {dateLabel}</span>
                <Countdown target={rolloverAt} label={copy.nextVideo} />
              </>
            )}
          </div>
          {practice && <p className="daily-archive-practice-note">{copy.practiceNote}</p>}
        </div>
      </header>

      <div className="daily-archive-board">
        {!practice && <DailyArchiveStats day={day} revealPending={solved && !showVictory} accountWins={accountWins} />}

        {showVictory && watchUrl ? (
          <section className="daily-archive-victory" aria-labelledby="archive-victory">
            <div className="daily-archive-victory-copy">
              <p className="daily-archive-victory-kicker">
                <HornDot className="daily-archive-horn" />
                {copy.victoryKicker}
              </p>
              <h2 id="archive-victory" tabIndex={-1} ref={victoryHeading}>{copy.victory}</h2>
              <p className="daily-archive-winning-title">{latest.video.title}</p>
              <div className="daily-archive-victory-chips">
                <span className="chip chip-accent" style={eraStyle(latest.video.era)}>{latest.video.era}</span>
                <span className="chip">{copy[latest.video.format]} · {latest.video.year}</span>
              </div>
              <dl className="daily-archive-victory-stats">
                <div><dt>{copy.playedIn}</dt><dd>{countLabel}</dd></div>
                {practice
                  ? <div><dt>{copy.practiceLabel}</dt><dd>{dateLabel}</dd></div>
                  : <div><dt>{copy.streakLabel}</dt><dd>{copy.days(Math.max(streak, 1))}</dd></div>}
              </dl>
              <div className="daily-archive-victory-actions">
                <a className="daily-archive-watch-link" href={localPath(watchUrl, t.lang)}>
                  {copy.watch} <span aria-hidden="true">→</span>
                </a>
                <ShareResult day={day} guesses={guesses} path={pathname} />
                {!practice && <StoryButton src={`${archivePath}/story`} fileName={`arquivo-diario-${day}`} className="daily-archive-story-button" />}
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
          <p className="daily-archive-unavailable">{copy.unavailable}</p>
        ) : (
          <>
            <form
              onSubmit={handleGuess}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) closeSuggestions();
              }}
              aria-busy={isPending}
              className="daily-archive-console"
            >
              {showSuggestions && hasQuery && !options.length && <p className="daily-archive-feedback" role="status">{copy.noResults}</p>}
              {error && <p className="daily-archive-error" role="alert">{copy.error}</p>}
              <label className="daily-archive-search-label" htmlFor="archive-video-search">
                <span>{copy.searchLabel}</span>
                <span role="status" className="daily-archive-count">{guesses.length ? countLabel : copy.unlimited}</span>
              </label>

              <div className="daily-archive-search-row">
                <div className="daily-archive-search-field">
                  <svg className="daily-archive-search-icon" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
                    <path d="m14 14 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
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
                    onFocus={(event) => {
                      setShowSuggestions(true);
                      // Phones: bring the search box to the top so the keyboard does not cover the suggestions.
                      if (window.matchMedia("(max-width: 47.99rem)").matches) {
                        const form = event.currentTarget.form;
                        window.setTimeout(() => form?.scrollIntoView({ block: "start", behavior: "smooth" }), 250);
                      }
                    }}
                    onKeyDown={handleSearchKeys}
                    autoComplete="off"
                    enterKeyHint="send"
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
                          <span className="min-w-0">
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
            </form>

            {!practice && rankingEnabled && !signedIn && !guesses.length && (
              <a className="daily-archive-ranking-signin" href="/login?next=daily-archive">{copy.rankSignIn}</a>
            )}
            {!practice && rankingEnabled && signedIn && !solved && (
              <p className="daily-archive-ranking-notice">{copy.rankAutoNotice}</p>
            )}
          </>
        )}

        {(guesses.length > 0 || (available && !solved)) && (
          <section className="daily-archive-history" aria-labelledby="archive-guesses">
            <div className="daily-archive-history-header">
              <h2 id="archive-guesses">{copy.history}</h2>
              {guesses.length > 0 && <details className="daily-archive-legend">
                <summary>{copy.legend}</summary>
                <ul>
                  {(Object.keys(indicators) as (keyof typeof indicators)[]).map((kind) => (
                    <li key={kind} data-tone={kind}>
                      <span aria-hidden="true">{indicators[kind]}</span> {copy[kind]}
                    </li>
                  ))}
                </ul>
              </details>}
            </div>

            {!guesses.length && <p className="daily-archive-history-empty">{copy.emptyHistory}</p>}
            <ol className="daily-archive-guesses">
              {guesses.map((guess, index) => (
                <li key={guess.video.slug} className="daily-archive-guess" data-winner={Boolean(guess.watchUrl)}>
                  <div className="daily-archive-guess-identity">
                    <VideoThumbnail video={guess.video} />
                    <div className="min-w-0">
                      <p className="daily-archive-guess-number">{copy.guessNumber(guesses.length - index)}</p>
                      <h3>{guess.video.title}</h3>
                    </div>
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
                        <div
                          key={field}
                          className="daily-archive-clue"
                          data-tone={comparison}
                          style={field === "era" ? eraStyle(guess.video.era) : undefined}
                        >
                          <dt>{copy[field]}</dt>
                          <dd className="daily-archive-clue-value">{value}</dd>
                          <dd className="daily-archive-clue-status">
                            <span className="daily-archive-clue-icon" aria-hidden="true">{indicators[comparison]}</span>
                            <span className="daily-archive-clue-text">{comparison !== "unknown" ? copy[comparison] : copy.unknown}</span>
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </li>
              ))}
            </ol>
          </section>
        )}

        {available && !solved && (
          <div className="daily-archive-clue-panel">
            <section className="daily-archive-visual" aria-labelledby="archive-visual">
              <h2 id="archive-visual">{copy.visualTitle}</h2>
              <div className="daily-archive-visual-frame" data-locked={misses === 0}>
                {misses > 0 ? (
                  // eslint-disable-next-line @next/next/no-img-element -- generated per player, not optimizable
                  <img src={`${archivePath}/clue?m=${misses}&d=${day}`} alt={copy.visualAlt} width={320} height={180} />
                ) : (
                  <span><Icon name="lock" /> {copy.visualLocked}</span>
                )}
              </div>
              {misses > 0 && <p className="daily-archive-visual-note">{copy.visualSharper}</p>}
            </section>
              <section className="daily-archive-hints" aria-labelledby="archive-hints">
                <h2 id="archive-hints">{copy.hintsTitle}</h2>
                <ol>
                  {[0, 1, 2].map((index) => {
                    const hint = hints[index];
                    return (
                      <li key={index} data-locked={!hint}>
                        <span className="daily-archive-hint-number" aria-hidden="true">{index + 1}</span>
                        {hint ? <span>{hintText(hint, t)}</span> : (
                          <span className="daily-archive-hint-locked">
                            <Icon name="lock" /> {copy.hintLocked(index + 1 - misses)}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>
            <KnownSummary guesses={guesses} />
          </div>
        )}

        {!practice && rankingEnabled && showVictory && watchUrl && <DailyArchiveRanking day={day} />}

        <PastDays days={pastDays} today={today} current={day} accountWins={accountWins} />

        {previousVideo && !practice && (
          <a className="daily-archive-previous" href={localPath(previousVideo.watchUrl, t.lang)}>
            <div className="daily-archive-compact-thumb" aria-hidden="true">
              <YouTubeThumbnail videoId={previousVideo.youtubeId} alt="" sizes="80px" fallbackGradient="from-[#261c36] to-[#120d1c]" showLabels={false} />
            </div>
            <span className="min-w-0">
              <span className="daily-archive-previous-label">{copy.previousVideo}</span>
              <span className="daily-archive-previous-title">{previousVideo.title}</span>
            </span>
            <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </main>
  );
}
