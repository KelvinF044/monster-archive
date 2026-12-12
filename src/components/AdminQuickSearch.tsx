"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { useAdminText } from "@/components/useAdminText";
import { adminNavItems } from "@/lib/admin/navigation";
import type { AdminSearchResult } from "@/app/api/admin/search/route";

type Entry = { key: string; href: string; title: string; detail: string };

const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();

const kindLabel: Record<AdminSearchResult["kind"], string> = { video: "Video", news: "News", event: "Event" };
const statusLabel: Record<string, string> = {
  published: "Published", draft: "Draft", in_review: "In review", approved: "Approved", rejected: "Rejected", archived: "Archived",
};

/** Command bar (Ctrl/⌘ + K) to jump to any admin page, video, news or event. */
export default function AdminQuickSearch({ compact = false }: { compact?: boolean }) {
  const t = useAdminText();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AdminSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setFailed(false);
      fetch(`/api/admin/search?q=${encodeURIComponent(term)}`, { signal: controller.signal, cache: "no-store" })
        .then(async (response) => {
          if (!response.ok) throw new Error();
          setResults(((await response.json()).results ?? []) as AdminSearchResult[]);
        })
        .catch(() => { if (!controller.signal.aborted) setFailed(true); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [query]);

  const entries = useMemo<Entry[]>(() => {
    const term = normalize(query.trim());
    const pages = adminNavItems
      .filter((item) => !term || normalize(`${t(item.label)} ${item.label} ${item.keywords ?? ""} ${t(item.description)}`).includes(term))
      .map((item) => ({ key: `page:${item.href}`, href: item.href, title: t(item.label), detail: t("Page") }));
    const records = query.trim().length >= 2
      ? results.map((item) => ({
          key: `${item.kind}:${item.id}`, href: item.href, title: item.title,
          detail: `${t(kindLabel[item.kind])} · ${t(statusLabel[item.status] ?? item.status)}`,
        }))
      : [];
    return [...pages, ...records];
  }, [query, results, t]);

  function open() {
    setQuery("");
    setResults([]);
    setActive(0);
    dialog.current?.showModal();
    window.setTimeout(() => input.current?.focus(), 0);
  }

  function go(entry: Entry | undefined) {
    if (!entry) return;
    dialog.current?.close();
    router.push(entry.href);
  }

  function onInputKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") { event.preventDefault(); setActive((i) => Math.min(entries.length - 1, i + 1)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (event.key === "Enter") { event.preventDefault(); go(entries[active]); }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={t("Search the admin")}
        title={compact ? t("Search the admin") : undefined}
        className={`flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] text-xs text-zinc-400 transition hover:border-purple-400/40 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400 ${
          compact ? "mx-auto h-10 w-10 justify-center" : "w-full px-3 py-2.5"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        {!compact && (
          <>
            <span className="flex-1 text-left">{t("Search...")}</span>
            <kbd className="hidden rounded border border-white/15 px-1.5 py-0.5 text-[10px] text-zinc-500 sm:inline">Ctrl K</kbd>
          </>
        )}
      </button>

      <dialog
        ref={dialog}
        aria-label={t("Search the admin")}
        onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
        className="m-auto mt-[12vh] w-[min(92vw,620px)] rounded-xl border border-white/15 bg-[#111217] p-0 text-white shadow-2xl backdrop:bg-black/70"
      >
        <div className="border-b border-white/10 p-3">
          <input
            ref={input}
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActive(0); }}
            onKeyDown={onInputKey}
            maxLength={100}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={entries[active] ? `${listId}-${active}` : undefined}
            aria-label={t("Search the admin")}
            placeholder={t("Type a page, video title, news or event...")}
            className="w-full rounded-lg bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-zinc-500"
          />
        </div>
        <ul id={listId} role="listbox" aria-label={t("Results")} className="max-h-[55vh] overflow-y-auto p-2">
          {entries.map((entry, index) => (
            <li
              key={entry.key}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onClick={() => go(entry)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm ${
                index === active ? "bg-purple-500/20 text-white" : "text-zinc-300"
              }`}
            >
              <span className="min-w-0 truncate">{entry.title}</span>
              <span className="shrink-0 text-[11px] text-zinc-500">{entry.detail}</span>
            </li>
          ))}
          {!entries.length && !loading && (
            <li className="px-3 py-6 text-center text-sm text-zinc-500">{failed ? t("Search is unavailable. Try again.") : t("Nothing found.")}</li>
          )}
          {loading && <li className="px-3 py-2 text-xs text-zinc-500" aria-live="polite">{t("Searching...")}</li>}
        </ul>
        <p className="border-t border-white/10 px-4 py-2 text-[11px] text-zinc-500">{t("↑ ↓ to choose · Enter to open · Esc to close")}</p>
      </dialog>
    </>
  );
}
