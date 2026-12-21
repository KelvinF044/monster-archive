"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminButton, adminPanel } from "@/components/admin-ui";
import { skipReason, suggestFromCatalog, type CatalogSuggestion } from "@/lib/admin/import/catalog-hints";
import { newEraName, titleHint } from "@/lib/admin/import/title-hints";
import type { DiscoveredVideo, ReviewCatalog } from "@/lib/admin/review/data";

/** The import endpoint takes up to 20 videos of one source per request. */
const IMPORT_BATCH = 20;

type Classification = { collectionId: string; eraId: string; memberIds: string[]; mvConfirmed: boolean };
type Message = { ok: boolean; text: string } | null;

const key = (video: DiscoveredVideo) => `${video.sourceId}:${video.youtubeVideoId}`;
const selectClass = "min-h-9 w-full rounded-md border border-white/15 bg-black/40 px-2 text-xs text-white focus-visible:outline-2 focus-visible:outline-purple-400";

/** A group of the catalog shows this many videos at a time. */
const PAGE = 60;
const SHORTS_GROUP = "shorts";

type Hint = { eraBy: CatalogSuggestion["eraBy"]; skip: CatalogSuggestion["skip"] };

const SKIP_LABELS: Record<NonNullable<CatalogSuggestion["skip"]>, string> = {
  teaser: "Teaser or spoiler",
  short: "Short (up to 1 min)",
  trailer: "Trailer",
};

/** What the title and the source make clear. The editor checks it before importing. */
function suggested(video: DiscoveredVideo, catalog: ReviewCatalog, mode: "new" | "backlog"): Classification & Hint {
  if (mode === "backlog") {
    const value = suggestFromCatalog(video, catalog, catalog.timeline);
    return { collectionId: value.collectionId, eraId: value.eraId, memberIds: value.memberIds, mvConfirmed: false, eraBy: value.eraBy, skip: value.skip };
  }
  const { override } = titleHint(video.title, catalog);
  return {
    collectionId: override.collectionId ?? video.defaultCollectionId ?? "",
    eraId: override.eraId ?? video.defaultEraId ?? "",
    memberIds: override.memberIds ?? [],
    mvConfirmed: false,
    eraBy: null,
    // New uploads: only Shorts are set apart (teasers and trailers are news while an era is running).
    skip: skipReason(video.title, video.durationSeconds) === "short" ? "short" : null,
  };
}

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  const data = await response?.json().catch(() => null);
  return { ok: Boolean(response?.ok), data: data as Record<string, unknown> | null };
}

export default function VideoInbox({
  videos,
  catalog,
  mode,
}: {
  videos: DiscoveredVideo[];
  catalog: ReviewCatalog;
  mode: "new" | "backlog";
}) {
  const { locale, t } = useAdminLocale();
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [edits, setEdits] = useState<Record<string, Classification>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Record<string, number>>({});
  const [bulk, setBulk] = useState<Record<string, { collectionId: string; eraId: string }>>({});

  const mvCollections = useMemo(
    () => new Set(catalog.collections.filter((item) => item.category === "MV").map((item) => item.id)),
    [catalog.collections],
  );
  const defaults = useMemo(
    () => Object.fromEntries(videos.map((video) => [key(video), suggested(video, catalog, mode)])) as Record<string, Classification & Hint>,
    [videos, catalog, mode],
  );
  const classOf = (video: DiscoveredVideo) => edits[key(video)] ?? defaults[key(video)];
  const change = (video: DiscoveredVideo, patch: Partial<Classification>) =>
    setEdits((current) => {
      const next = { ...(current[key(video)] ?? defaults[key(video)]), ...patch };
      // A new collection needs a new MV confirmation.
      if (patch.collectionId !== undefined) next.mvConfirmed = false;
      return { ...current, [key(video)]: next };
    });

  const visible = useMemo(() => {
    const words = query.trim().toLocaleLowerCase();
    return words ? videos.filter((video) => video.title.toLocaleLowerCase().includes(words)) : videos;
  }, [videos, query]);

  const groups = useMemo(() => {
    const map = new Map<string, { name: string; videos: DiscoveredVideo[] }>();
    if (mode === "backlog") {
      // The catalog is sorted by era (oldest first), with the videos that are probably not needed at the end.
      const eraOrder = [...catalog.eras].reverse();
      for (const era of eraOrder) map.set(`era:${era.id}`, { name: era.name, videos: [] });
      map.set("era:none", { name: t("No era"), videos: [] });
      map.set("skip", { name: t("Probably skip: teasers, Shorts and trailers"), videos: [] });
      for (const video of [...visible].sort((a, b) => (a.addedAt ?? "").localeCompare(b.addedAt ?? ""))) {
        const hint = defaults[key(video)];
        const id = hint.skip ? "skip" : hint.eraId ? `era:${hint.eraId}` : "era:none";
        (map.get(id) ?? map.get("era:none"))!.videos.push(video);
      }
      return [...map.entries()].filter(([, group]) => group.videos.length);
    }
    // New videos by source; YouTube Shorts from every source wait in one folded group at the end.
    for (const video of visible) {
      const short = defaults[key(video)].skip === "short";
      const id = short ? SHORTS_GROUP : video.sourceId;
      const group = map.get(id) ?? { name: short ? t("Shorts: probably skip") : video.sourceName, videos: [] };
      group.videos.push(video);
      map.set(id, group);
    }
    return [...map.entries()].sort(([a], [b]) => Number(a === SHORTS_GROUP) - Number(b === SHORTS_GROUP));
  }, [visible, mode, catalog.eras, defaults, t]);

  /** Sets the same collection or era on the chosen videos of a group. */
  function applyToChosen(list: DiscoveredVideo[], patch: Partial<Classification>) {
    setEdits((current) => {
      const next = { ...current };
      for (const video of list) {
        const value = { ...(current[key(video)] ?? defaults[key(video)]), ...patch };
        if (patch.collectionId !== undefined) value.mvConfirmed = false;
        next[key(video)] = value;
      }
      return next;
    });
  }

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  /** Why a video cannot be imported yet, or null when it is ready. */
  function blocker(video: DiscoveredVideo) {
    const value = classOf(video);
    if (!value.collectionId) return t("Choose a collection.");
    if (mvCollections.has(value.collectionId) && !value.mvConfirmed) return t("Confirm that it is an official MV.");
    return null;
  }

  async function dismiss(list: DiscoveredVideo[]) {
    if (!list.length) return;
    setBusy(true);
    setMessage(null);
    const { ok, data } = await postJson("/api/admin/review", {
      action: "dismiss_videos",
      items: list.map((video) => ({ sourceId: video.sourceId, videoId: video.youtubeVideoId })),
    });
    setBusy(false);
    if (!ok) {
      setMessage({ ok: false, text: t("Could not update. Try again.") });
      return;
    }
    setSelected(new Set());
    setMessage({ ok: true, text: `${Number(data?.updated ?? 0)} ${t("videos ignored. They will not appear here again.")}` });
    router.refresh();
  }

  async function importDrafts(selection: DiscoveredVideo[]) {
    // Ready videos are imported; the ones that still need a choice stay selected.
    const blocked = selection.filter((video) => blocker(video));
    const list = selection.filter((video) => !blocker(video));
    if (!list.length) {
      setMessage({ ok: false, text: `${blocked.length} ${t("selected videos still need a collection or the MV confirmation.")}` });
      return;
    }
    setBusy(true);
    setMessage(null);
    let imported = 0;
    let duplicates = 0;
    let failed = 0;
    const bySource = new Map<string, DiscoveredVideo[]>();
    for (const video of list) bySource.set(video.sourceId, [...(bySource.get(video.sourceId) ?? []), video]);
    for (const [sourceId, items] of bySource) {
      for (let offset = 0; offset < items.length; offset += IMPORT_BATCH) {
        const chunk = items.slice(offset, offset + IMPORT_BATCH);
        const { ok, data } = await postJson("/api/admin/import/approve", {
          sourceId,
          items: chunk.map((video) => {
            const value = classOf(video);
            return {
              videoId: video.youtubeVideoId,
              collectionId: value.collectionId,
              eraId: value.eraId || null,
              memberIds: value.memberIds,
              officialMvConfirmed: mvCollections.has(value.collectionId) && value.mvConfirmed,
            };
          }),
        });
        if (!ok || !data) {
          failed += chunk.length;
          continue;
        }
        imported += Array.isArray(data.imported) ? data.imported.length : 0;
        duplicates += Array.isArray(data.duplicates) ? data.duplicates.length : 0;
        failed += (Array.isArray(data.failed) ? data.failed.length : 0) + (Array.isArray(data.unavailable) ? data.unavailable.length : 0);
      }
    }
    setBusy(false);
    setSelected(new Set(blocked.map(key)));
    const parts = [`${imported} ${t("videos imported as drafts.")}`];
    if (blocked.length) parts.push(`${blocked.length} ${t("still need a collection or the MV confirmation and stayed selected.")}`);
    if (duplicates) parts.push(`${duplicates} ${t("were already in the archive.")}`);
    if (failed) parts.push(`${failed} ${t("could not be imported (removed, private or invalid). Try them in the Import Center.")}`);
    setMessage({ ok: failed === 0, text: parts.join(" ") });
    router.refresh();
  }

  if (!videos.length) {
    return (
      <p className={`${adminPanel} p-6 text-sm text-zinc-400`}>
        {t(mode === "new" ? "No new videos in the registered playlists." : "Every video from the registered sources is in the archive or was ignored.")}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {message && (
        <p role={message.ok ? "status" : "alert"} className={`rounded-lg p-3 text-sm ${message.ok ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"}`}>
          {message.text}
        </p>
      )}
      {videos.length > 12 && (
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("Search by title")}
          aria-label={t("Search by title")}
          className="min-h-10 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white sm:max-w-sm"
        />
      )}

      {groups.map(([groupId, group]) => {
        const chosen = group.videos.filter((video) => selected.has(key(video)));
        const target = chosen.length ? chosen : group.videos;
        const allChosen = chosen.length === group.videos.length;
        const sourceId = group.videos[0].sourceId;
        const centerList = target.filter((video) => video.sourceId === sourceId).slice(0, IMPORT_BATCH).map((video) => video.youtubeVideoId).join(",");
        const isCatalog = mode === "backlog";
        // Catalog groups and the Shorts group start folded.
        const foldable = isCatalog || groupId === SHORTS_GROUP;
        const shown = foldable ? open[groupId] ?? 0 : group.videos.length;
        const solo = isCatalog ? group.videos.filter((video) => (classOf(video).memberIds.length || 0) > 0 && classOf(video).memberIds.length <= 2).length : 0;
        const bulkValue = bulk[groupId] ?? { collectionId: "", eraId: "" };

        return (
          <div key={groupId} className={`${adminPanel} p-4 sm:p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold">{group.name}</h3>
                <p className="text-xs text-zinc-400">
                  {group.videos.length} {t(mode === "new" ? "new videos" : "videos not in the archive")}
                  {solo > 0 && <> · {solo} {t("with 1 or 2 members")}</>}
                  {chosen.length > 0 && <> · {chosen.length} {t("selected")}</>}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {foldable && (
                  <button
                    type="button"
                    className={adminButton.secondary}
                    aria-expanded={shown > 0}
                    onClick={() => setOpen((current) => ({ ...current, [groupId]: shown > 0 ? 0 : PAGE }))}
                  >
                    {shown > 0 ? t("Hide videos") : t("Show videos")}
                  </button>
                )}
                <button
                  type="button"
                  className={adminButton.secondary}
                  onClick={() => setSelected((current) => {
                    const next = new Set(current);
                    for (const video of group.videos) {
                      if (allChosen) next.delete(key(video)); else next.add(key(video));
                    }
                    return next;
                  })}
                >
                  {allChosen ? t("Clear selection") : t("Select all")}
                </button>
                <button type="button" disabled={busy} className={adminButton.danger} onClick={() => dismiss(target)}>
                  {chosen.length ? `${t("Ignore selected")} (${chosen.length})` : t("Ignore all")}
                </button>
                <button type="button" disabled={busy || !chosen.length} className={adminButton.primary} onClick={() => importDrafts(chosen)}>
                  {busy ? t("Importing...") : `${t("Import as draft")}${chosen.length ? ` (${chosen.length})` : ""}`}
                </button>
              </div>
            </div>
            {isCatalog && chosen.length > 0 && (
              <div className="mt-3 flex flex-wrap items-end gap-2 rounded-lg border border-purple-400/30 bg-purple-500/10 p-3">
                <span className="w-full text-xs font-bold text-purple-200">{t("Change the selected videos at once")}</span>
                <label className="min-w-40 flex-1 text-[11px] text-zinc-400">
                  {t("Collection")}
                  <select
                    className={selectClass}
                    value={bulkValue.collectionId}
                    onChange={(event) => setBulk((current) => ({ ...current, [groupId]: { ...bulkValue, collectionId: event.target.value } }))}
                  >
                    <option value="">{t("Choose...")}</option>
                    {catalog.collections.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                  </select>
                </label>
                <label className="min-w-40 flex-1 text-[11px] text-zinc-400">
                  {t("Era")}
                  <select
                    className={selectClass}
                    value={bulkValue.eraId}
                    onChange={(event) => setBulk((current) => ({ ...current, [groupId]: { ...bulkValue, eraId: event.target.value } }))}
                  >
                    <option value="">{t("Choose...")}</option>
                    {catalog.eras.filter((item) => item.is_active).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </label>
                <button
                  type="button"
                  className={adminButton.secondary}
                  disabled={!bulkValue.collectionId && !bulkValue.eraId}
                  onClick={() => applyToChosen(chosen, {
                    ...(bulkValue.collectionId ? { collectionId: bulkValue.collectionId } : {}),
                    ...(bulkValue.eraId ? { eraId: bulkValue.eraId } : {}),
                  })}
                >
                  {t("Apply to selected")} ({chosen.length})
                </button>
              </div>
            )}
            <p className="mt-2 text-xs text-zinc-400">
              {t(isCatalog
                ? "Era, collection and members were suggested from the title and the date. Check them, select the videos and import. They enter as drafts; nothing is published."
                : "Collection, era and members were filled in from the title and the source. Check them, select the videos and import. Nothing is published.")}{" "}
              <Link href={`/admin/import?source=${sourceId}&videos=${centerList}`} className="text-purple-300 hover:underline">
                {t("Prefer the AI Smart Import? Open in the Import Center →")}
              </Link>
            </p>

            {shown > 0 && <ul className="mt-4 grid gap-3 lg:grid-cols-2">
              {group.videos.slice(0, shown).map((video) => {
                const id = key(video);
                const checked = selected.has(id);
                const value = classOf(video);
                const isMv = mvCollections.has(value.collectionId);
                const problem = checked ? blocker(video) : null;
                return (
                  <li
                    key={id}
                    className={`rounded-lg border p-3 transition ${checked ? "border-purple-400/60 bg-purple-500/10" : "border-white/10"}`}
                  >
                    <div className="flex gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(id)}
                        aria-label={`${t("Select")}: ${video.title}`}
                        className="mt-1 size-4 shrink-0 accent-purple-500"
                      />
                      <img
                        src={video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.youtubeVideoId}/mqdefault.jpg`}
                        alt=""
                        loading="lazy"
                        className="aspect-video w-24 shrink-0 rounded object-cover sm:w-28"
                      />
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm font-semibold">{video.title}</p>
                        <a
                          href={`https://www.youtube.com/watch?v=${video.youtubeVideoId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-block text-xs text-purple-300 hover:underline"
                        >
                          {t("Watch on YouTube")} ↗
                        </a>
                        {video.premiereAt && (
                          <p className="mt-1 text-xs font-bold text-amber-300">
                            {t("Premiere:")} {new Date(video.premiereAt).toLocaleString(locale, { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} (Brasília)
                          </p>
                        )}
                        {isCatalog && (
                          <p className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                            {video.addedAt && <span className="text-zinc-500">{video.addedAt.slice(0, 10)}</span>}
                            {defaults[id].skip && (
                              <span className="rounded-full bg-zinc-500/20 px-2 text-zinc-300">{t(SKIP_LABELS[defaults[id].skip!])}</span>
                            )}
                            {defaults[id].eraBy === "date" && value.eraId === defaults[id].eraId && (
                              <span className="rounded-full bg-sky-500/15 px-2 text-sky-200">{t("Era guessed by date")}</span>
                            )}
                          </p>
                        )}
                        {(() => {
                          const era = newEraName(video.title, catalog);
                          return era ? (
                            <a
                              href={`/admin/eras?new=${encodeURIComponent(era)}`}
                              className="mt-1.5 flex w-fit items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:border-amber-300/60"
                            >
                              {t("New era?")} “{era}” · {t("Create era →")}
                            </a>
                          ) : null;
                        })()}
                      </div>
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <label className="text-[11px] text-zinc-400">
                        {t("Collection")}
                        <select
                          className={selectClass}
                          value={value.collectionId}
                          onChange={(event) => change(video, { collectionId: event.target.value })}
                        >
                          <option value="">{t("Choose...")}</option>
                          {catalog.collections.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                        </select>
                      </label>
                      <label className="text-[11px] text-zinc-400">
                        {t("Era")}
                        <select className={selectClass} value={value.eraId} onChange={(event) => change(video, { eraId: event.target.value })}>
                          <option value="">{t("No era")}</option>
                          {catalog.eras.filter((item) => item.is_active || item.id === value.eraId).map((item) => (
                            <option key={item.id} value={item.id}>{item.name}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t("Members")}>
                      {catalog.members.map((member) => {
                        const on = value.memberIds.includes(member.id);
                        return (
                          <button
                            key={member.id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => change(video, {
                              memberIds: on ? value.memberIds.filter((item) => item !== member.id) : [...value.memberIds, member.id],
                            })}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                              on ? "border-purple-300 bg-purple-500/30 text-white" : "border-white/15 text-zinc-400 hover:text-white"
                            }`}
                          >
                            {member.name}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-1 text-[11px] text-zinc-500">{t("No member selected = group video.")}</p>
                    {isMv && (
                      <label className="mt-2 flex items-start gap-2 rounded-md bg-amber-400/10 p-2 text-xs text-amber-100">
                        <input
                          type="checkbox"
                          checked={value.mvConfirmed}
                          onChange={(event) => change(video, { mvConfirmed: event.target.checked })}
                          className="mt-0.5 size-4 shrink-0 accent-amber-400"
                        />
                        {t("I confirm this is an official BABYMONSTER music video.")}
                      </label>
                    )}
                    {problem && <p className="mt-2 text-xs text-red-300">{problem}</p>}
                  </li>
                );
              })}
            </ul>}
            {foldable && shown > 0 && shown < group.videos.length && (
              <button
                type="button"
                className={`${adminButton.secondary} mt-3`}
                onClick={() => setOpen((current) => ({ ...current, [groupId]: shown + PAGE }))}
              >
                {t("Show more")} ({group.videos.length - shown})
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
