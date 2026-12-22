"use client";

import { useSiteRouter } from "@/lib/i18n/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { watchCollections } from "@/data/watch";
import { memberAccent } from "@/lib/design/colors";
import { useMemberImages } from "@/lib/design/useMemberImages";
import { haptic } from "@/lib/app/native";
import { photoUrl } from "@/lib/app/site-photos";
import { isSearchable } from "@/lib/search-term";
import type { PublicSearchResult } from "@/app/api/search/route";
import Icon, { type IconName } from "@/components/Icon";

type Kind = "member" | "collection" | PublicSearchResult["kind"];
type Entry = { key: string; kind: Kind; href: string; title: string; detail: string; thumbnail: string | null };

const RECENT_KEY = "ma-recent-search";
const RECENT_MAX = 6;

function readRecent(): Entry[] {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(list) ? (list as Entry[]).slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

function saveRecent(entry: Entry) {
  try {
    const list = [entry, ...readRecent().filter((item) => item.key !== entry.key)].slice(0, RECENT_MAX);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    // private mode: no history, search still works
  }
}

const collectionIcons: Record<string, IconName> = {
  MV: "clapper", "Pre-debut": "sprout", Stages: "mic", Variety: "tv", Behind: "reel", Events: "tent", Awards: "trophy",
};

const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

// Names fans also search for, mapped to the member slug.
const memberAliases: Record<string, string[]> = { rami: ["haram"] };

const copy = {
  "pt-BR": {
    open: "Buscar no arquivo",
    placeholder: "Busque músicas, vídeos, integrantes, notícias ou eventos...",
    hint: "Digite pelo menos 2 letras.",
    searching: "Buscando...",
    empty: "Nada encontrado.",
    failed: "A busca está indisponível. Tente de novo.",
    keys: "↑ ↓ para escolher · Enter para abrir · Esc para fechar",
    close: "Fechar busca",
    results: "Resultados",
    recent: "Abertos recentemente",
    clearRecent: "Limpar",
    members: "Integrantes",
    collections: "Coleções",
    groups: { member: "Integrantes", collection: "Coleções", video: "Vídeos", news: "Notícias", event: "Agenda", song: "Música", release: "Discografia" } as Record<Kind, string>,
  },
  en: {
    open: "Search the archive",
    placeholder: "Search songs, videos, members, news or events...",
    hint: "Type at least 2 letters.",
    searching: "Searching...",
    empty: "Nothing found.",
    failed: "Search is unavailable. Try again.",
    keys: "↑ ↓ to choose · Enter to open · Esc to close",
    close: "Close search",
    results: "Results",
    recent: "Recently opened",
    clearRecent: "Clear",
    members: "Members",
    collections: "Collections",
    groups: { member: "Members", collection: "Collections", video: "Videos", news: "News", event: "Schedule", song: "Song", release: "Discography" } as Record<Kind, string>,
  },
};

const categoryFilterKeys = {
  MV: "musicVideos",
  "Pre-debut": "preDebut",
  Stages: "stages",
  Variety: "variety",
  Behind: "behind",
  Events: "events",
  Awards: "awards",
} as const;

function isTyping(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  return Boolean(element && (element.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName)));
}

/** Header search: members and collections match instantly, videos/news/events come from /api/search. */
export default function SiteSearch({ memberLinks }: { memberLinks: { slug: string; name: string }[] }) {
  const router = useSiteRouter();
  const { locale, dictionary, t } = useLanguage();
  const text = t.all(copy[locale]);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PublicSearchResult[]>([]);
  const [memberImages, setMemberImages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<Entry[]>([]);
  const avatars = useMemberImages();

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      if (shortcut || (event.key === "/" && !isTyping(event.target))) {
        if (window.location.pathname.startsWith("/admin")) return;
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The installed app's "Search" shortcut opens /?search=1: open the search right away.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("search") !== "1") return;
    url.searchParams.delete("search");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    openSearch();
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (!isSearchable(term)) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setFailed(false);
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error();
          const body = await response.json();
          setResults((body.results ?? []) as PublicSearchResult[]);
          if (body.memberImages) setMemberImages(body.memberImages as Record<string, string>);
        })
        .catch(() => { if (!controller.signal.aborted) setFailed(true); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [query]);

  const entries = useMemo<Entry[]>(() => {
    if (!isSearchable(query.trim())) return [];
    const term = normalize(query.trim());
    const dateFormat = new Intl.DateTimeFormat(t.tag, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const formatDate = (value: string | null) => {
      if (!value) return "";
      const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
      return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
    };

    const members: Entry[] = memberLinks
      .filter((member) => [member.name, member.slug, ...(memberAliases[member.slug] ?? [])].some((name) => normalize(name).includes(term)))
      .map((member) => ({ key: `member:${member.slug}`, kind: "member", href: `/members/${member.slug}`, title: member.name, detail: text.groups.member, thumbnail: memberImages[member.slug] ?? null }));

    const collections: Entry[] = watchCollections
      .map((collection) => ({ collection, label: dictionary.watch.filters[categoryFilterKeys[collection.category]] }))
      .filter(({ collection, label }) => normalize(`${label} ${collection.category} ${collection.slug}`).includes(term))
      .map(({ collection, label }) => ({ key: `collection:${collection.slug}`, kind: "collection", href: `/watch/${collection.slug}`, title: label, detail: text.groups.collection, thumbnail: null }));

    const records: Entry[] = results.map((item) => ({
      key: `${item.kind}:${item.id}`,
      kind: item.kind,
      href: item.href,
      title: t.pick({ pt: item.title, en: item.title_en }),
      detail: [text.groups[item.kind], formatDate(item.date)].filter(Boolean).join(" · "),
      thumbnail: item.thumbnail,
    }));

    return [...members, ...collections, ...records];
  }, [query, results, memberImages, memberLinks, t, dictionary, text]);

  function openSearch() {
    setQuery("");
    setResults([]);
    setFailed(false);
    setActive(0);
    setRecent(readRecent());
    dialog.current?.showModal();
    window.setTimeout(() => input.current?.focus(), 0);
  }

  function go(entry: Entry | undefined) {
    if (!entry) return;
    haptic();
    saveRecent(entry);
    dialog.current?.close();
    router.push(entry.href);
  }

  function onInputKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") { event.preventDefault(); setActive((i) => Math.min(entries.length - 1, i + 1)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (event.key === "Enter") { event.preventDefault(); go(entries[active]); }
  }

  const term = query.trim();
  let status: string | null = null;
  const browsing = !isSearchable(term);
  if (browsing) status = term.length > 0 ? text.hint : null;
  else if (!entries.length && !loading) status = failed ? text.failed : text.empty;

  return (
    <>
      <button
        type="button"
        onClick={openSearch}
        aria-label={text.open}
        aria-keyshortcuts="/ Control+K"
        className="tap-target flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] text-zinc-200 xl:w-auto xl:px-3 transition hover:border-purple-400/50 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        <kbd className="hidden rounded border border-white/15 px-1.5 text-[11px] font-semibold text-zinc-400 xl:inline">/</kbd>
      </button>

      <dialog
        ref={dialog}
        aria-label={text.open}
        onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-[#111217] p-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:pt-0 sm:pb-0 text-white backdrop:bg-black/70 sm:m-auto sm:mt-[12vh] sm:h-fit sm:max-h-[80vh] sm:w-[min(92vw,640px)] sm:rounded-xl sm:border sm:border-white/15 sm:shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-white/10 p-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] pl-4 pr-2 transition focus-within:border-violet-400/70 focus-within:bg-white/[0.07] focus-within:shadow-[0_0_0_3px_rgba(139,92,246,0.25)]">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={input}
            type="text"
            enterKeyHint="search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActive(0); }}
            onKeyDown={onInputKey}
            maxLength={100}
            role="combobox"
            aria-expanded={entries.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={entries[active] ? `${listId}-${active}` : undefined}
            aria-label={text.open}
            placeholder={text.placeholder}
            className="search-field min-w-0 flex-1 bg-transparent px-1 py-2.5 text-base text-white outline-none placeholder:text-zinc-400 sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(""); input.current?.focus(); }}
              aria-label={t("Apagar texto", "Clear text")}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs text-zinc-200"
            >
              ×
            </button>
          )}
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={text.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xl text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        </div>
        <ul id={listId} role="listbox" aria-label={text.results} className="max-h-[calc(100dvh-8rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto p-2 sm:max-h-[55vh]">
          {entries.map((entry, index) => (
            <li
              key={entry.key}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onClick={() => go(entry)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm ${index === active ? "bg-purple-500/20 text-white" : "text-zinc-300"}`}
            >
              {entry.thumbnail && entry.kind === "member" ? (
                <span className="flex h-10 w-16 shrink-0 items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoUrl(entry.thumbnail, 160)} alt="" loading="lazy" decoding="async" className="h-10 w-10 rounded-full object-cover object-top ring-1 ring-white/15" />
                </span>
              ) : entry.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoUrl(entry.thumbnail, 160)} alt="" loading="lazy" className="h-10 w-16 shrink-0 rounded object-cover" />
              ) : (
                <span aria-hidden="true" className="flex h-10 w-16 shrink-0 items-center justify-center rounded bg-white/[0.05] text-[11px] font-bold uppercase tracking-wider text-purple-300">
                  {text.groups[entry.kind].slice(0, 3)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{entry.title}</span>
                <span className="block truncate text-[11px] text-zinc-400">{entry.detail}</span>
              </span>
            </li>
          ))}
          {browsing && (
            <li className="space-y-5 px-1 py-2" role="presentation">
              {recent.length > 0 && (
                <section>
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">{text.recent}</h3>
                    <button type="button" onClick={() => { try { localStorage.removeItem(RECENT_KEY); } catch { /* private mode */ } setRecent([]); }} className="rounded-full px-2 py-1 text-[11px] font-bold text-zinc-400 hover:text-white">
                      {text.clearRecent}
                    </button>
                  </div>
                  <ul className="mt-1">
                    {recent.map((entry) => (
                      <li key={entry.key}>
                        <button type="button" onClick={() => go(entry)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm text-zinc-300 hover:bg-white/[0.05]">
                          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                          <span className="min-w-0 flex-1 truncate font-semibold">{entry.title}</span>
                          <span className="shrink-0 text-[11px] text-zinc-400">{text.groups[entry.kind]}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <section>
                <h3 className="px-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">{text.members}</h3>
                <ul className="mt-2 flex gap-3 overflow-x-auto px-2 pb-1 [scrollbar-width:none]">
                  {memberLinks.map((member) => (
                    <li key={member.slug} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => go({ key: `member:${member.slug}`, kind: "member", href: `/members/${member.slug}`, title: member.name, detail: text.groups.member, thumbnail: avatars[member.slug] ?? null })}
                        className="flex w-16 flex-col items-center gap-1.5 text-[11px] font-bold text-zinc-300"
                      >
                        {avatars[member.slug] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={photoUrl(avatars[member.slug], 160)} alt="" loading="lazy" className="h-14 w-14 rounded-full object-cover object-top ring-2" style={{ ["--tw-ring-color" as string]: memberAccent(member.slug) }} />
                        ) : (
                          <span className="flex h-14 w-14 items-center justify-center rounded-full text-base text-white ring-2 ring-white/10" style={{ background: memberAccent(member.slug) }}>{member.name.slice(0, 1)}</span>
                        )}
                        <span className="max-w-full truncate">{member.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="px-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">{text.collections}</h3>
                <ul className="mt-2 flex flex-wrap gap-2 px-2">
                  {watchCollections.map((collection) => {
                    const label = dictionary.watch.filters[categoryFilterKeys[collection.category]];
                    return (
                      <li key={collection.slug}>
                        <button
                          type="button"
                          onClick={() => go({ key: `collection:${collection.slug}`, kind: "collection", href: `/watch/${collection.slug}`, title: label, detail: text.groups.collection, thumbnail: null })}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-bold text-zinc-200 hover:border-violet-400/50"
                        >
                          <Icon name={collectionIcons[collection.category]} />
                          {label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </li>
          )}
          {status && <li className="px-3 py-6 text-center text-sm text-zinc-400">{status}</li>}
          {loading && !browsing && <li className="px-3 py-2 text-xs text-zinc-400" aria-live="polite">{text.searching}</li>}
        </ul>
        <p className="hidden border-t border-white/10 px-4 py-2 text-[11px] text-zinc-400 sm:block">{text.keys}</p>
      </dialog>
    </>
  );
}
