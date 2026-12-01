"use client";

import { useRef, useState, useTransition } from "react";
import type { FormEvent, KeyboardEvent } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { submitGuess } from "./actions";
import { getArchiveCopy } from "./copy";
import type { Guess, VideoOption } from "./round";

const indicators = {
  match: { symbol: "✓", color: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200" },
  different: { symbol: "×", color: "border-rose-400/25 bg-rose-400/10 text-rose-200" },
  unknown: { symbol: "—", color: "border-white/10 bg-white/4 text-zinc-300" },
  earlier: { symbol: "↓", color: "border-amber-400/25 bg-amber-400/10 text-amber-200" },
  later: { symbol: "↑", color: "border-amber-400/25 bg-amber-400/10 text-amber-200" },
};

function normalizeTitle(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const listId = "archive-video-options";

export default function DailyArchiveGame({ videos }: { videos: VideoOption[] }) {
  const { locale } = useLanguage();
  const copy = getArchiveCopy(locale);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<VideoOption | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [error, setError] = useState(false);
  const [isPending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  const latest = guesses[0];
  const solved = Boolean(latest?.watchUrl);
  const guessed = new Set(guesses.map(({ video }) => video.slug));
  const terms = normalizeTitle(query.trim()).split(/\s+/);
  const options = videos.filter(({ slug, title, format }) => {
    const searchable = normalizeTitle(`${title} ${copy[format]}`);
    return !guessed.has(slug) && terms.every((term) => searchable.includes(term));
  });
  const expanded = showSuggestions && options.length > 0;
  const activeOption = expanded ? options[highlighted] : undefined;

  function selectVideo(video: VideoOption) {
    setSelected(video);
    setQuery(video.title);
    setShowSuggestions(false);
    setHighlighted(-1);
  }

  function handleSearchKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setShowSuggestions(false);
      setHighlighted(-1);
    }

    if (event.key === "Enter" && expanded && (activeOption || options.length === 1)) {
      event.preventDefault();
      selectVideo(activeOption ?? options[0]);
    }

    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && options.length > 0) {
      event.preventDefault();
      const next = event.key === "ArrowDown"
        ? (highlighted + 1) % options.length
        : highlighted <= 0 ? options.length - 1 : highlighted - 1;

      setShowSuggestions(true);
      setHighlighted(next);
      requestAnimationFrame(() => {
        document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
      });
    }
  }

  function handleGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || guessed.has(selected.slug) || isPending || solved) return;

    const { slug } = selected;
    setError(false);
    setShowSuggestions(false);
    startTransition(async () => {
      try {
        const guess = await submitGuess(slug);
        if (!guess) {
          setError(true);
          return;
        }

        setGuesses((current) => [guess, ...current]);
        setSelected(null);
        setQuery("");
        if (!guess.watchUrl) input.current?.focus();
      } catch {
        setError(true);
      }
    });
  }

  return (
    <main className="min-h-screen bg-[#0b0911] bg-[radial-gradient(ellipse_at_top,#241638,transparent_38rem)] px-4 pb-24 pt-12 text-white sm:px-6 sm:pt-20">
      <div className="mx-auto max-w-3xl">
        <header className="mx-auto mb-8 max-w-xl text-center sm:mb-12">
          <p className="mb-3 text-sm font-semibold text-violet-300">{copy.name}</p>
          <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">{copy.title}</h1>
          <p className="mt-4 text-pretty text-base text-zinc-300">{copy.intro}</p>
        </header>

        {solved && latest.watchUrl ? (
          <section className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6 text-center sm:p-8" aria-live="polite">
            <h2 className="text-2xl font-semibold text-emerald-200">{copy.solved}</h2>
            <p className="mt-2 font-medium">{latest.video.title}</p>
            <p className="mt-1 text-sm text-zinc-300">{guesses.length === 1 ? copy.oneAttempt : copy.attempts(guesses.length)}</p>
            <a href={latest.watchUrl} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-violet-600 px-5 font-semibold hover:bg-violet-500">
              {copy.watch}
            </a>
          </section>
        ) : (
          <form onSubmit={handleGuess} className="rounded-2xl border border-white/12 bg-[#181321] p-4 shadow-2xl shadow-black/20 sm:p-6">
            <label htmlFor="archive-video-search" className="mb-2 block text-sm font-semibold">
              {copy.searchLabel}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <input
                  ref={input}
                  id="archive-video-search"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={expanded}
                  aria-controls={expanded ? listId : undefined}
                  aria-activedescendant={activeOption ? `${listId}-${highlighted}` : undefined}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSelected(null);
                    setShowSuggestions(true);
                    setHighlighted(-1);
                    setError(false);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => {
                    setShowSuggestions(false);
                    setHighlighted(-1);
                  }}
                  onKeyDown={handleSearchKeys}
                  autoComplete="off"
                  placeholder={copy.placeholder}
                  readOnly={isPending}
                  className="min-h-12 w-full rounded-lg border border-white/15 bg-[#100d16] px-4 text-base text-white placeholder:text-zinc-400 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/40"
                />
                {expanded && (
                  <div id={listId} role="listbox" aria-label={copy.searchLabel} className="absolute inset-x-0 top-full z-10 mt-2 max-h-64 overflow-y-auto rounded-lg border border-white/15 bg-[#21192d] p-1 shadow-xl shadow-black/50">
                    {options.map((video, index) => (
                      <button
                        key={video.slug}
                        id={`${listId}-${index}`}
                        type="button"
                        role="option"
                        tabIndex={-1}
                        aria-selected={highlighted === index}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => selectVideo(video)}
                        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-white/10 aria-selected:bg-violet-500/25"
                      >
                        <span className="min-w-0 wrap-break-word">{video.title}</span>
                        <span className="shrink-0 text-xs text-violet-200">{copy[video.format]}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button type="submit" disabled={!selected || isPending} className="min-h-12 rounded-lg bg-violet-600 px-5 text-sm font-semibold hover:bg-violet-500 disabled:bg-violet-600/35 disabled:text-white/70">
                {isPending ? copy.checking : copy.submit}
              </button>
            </div>
            {showSuggestions && !expanded && <p className="mt-3 text-sm text-zinc-300" role="status">{copy.noResults}</p>}
            {error && <p className="mt-3 text-sm text-rose-200" role="alert">{copy.error}</p>}
            <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm text-zinc-300">
              <span>{copy.unlimited}</span>
              <span role="status">{guesses.length === 1 ? copy.oneAttempt : copy.attempts(guesses.length)}</span>
            </div>
          </form>
        )}

        {guesses.length >= 3 && (
          <section className="mt-5 rounded-xl border border-violet-400/20 bg-violet-400/8 px-4 py-3">
            <h2 className="text-sm font-semibold text-violet-200">{copy.hintsTitle}</h2>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-zinc-200">
              <li>{copy.hints[0]}</li>
              {guesses.length >= 5 && <li>{copy.hints[1]}</li>}
            </ul>
          </section>
        )}

        {guesses.length > 0 && (
          <section className="mt-8" aria-labelledby="archive-guesses">
            <h2 id="archive-guesses" className="mb-3 text-lg font-semibold">{copy.history}</h2>
            <ul className="space-y-3">
              {guesses.map((guess) => (
                <li key={guess.video.slug} className="rounded-xl border border-white/10 bg-[#14101c] p-3 sm:p-4">
                  <h3 className="mb-3 text-sm font-semibold text-zinc-100">{guess.video.title}</h3>
                  <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {([
                      ["format", copy[guess.video.format]],
                      ["era", guess.video.era],
                      ["release", guess.video.release ?? copy.unknown],
                      ["year", guess.video.year],
                    ] as const).map(([field, value]) => {
                      const comparison = guess[field];
                      const { symbol, color } = indicators[comparison];

                      return (
                        <div key={field} className={`min-w-0 rounded-lg border px-2.5 py-2 ${color}`}>
                          <dt className="text-xs font-medium">{copy[field]}</dt>
                          <dd className="mt-1 flex items-start justify-between gap-1 text-sm font-semibold">
                            <span className="min-w-0 wrap-break-word">{value}</span>
                            <span aria-hidden="true">{symbol}</span>
                          </dd>
                          {comparison !== "unknown" && <dd className="mt-0.5 text-xs">{copy[comparison]}</dd>}
                        </div>
                      );
                    })}
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
