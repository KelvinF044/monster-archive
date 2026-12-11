"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import EditorialAssist from "@/components/admin-editorial/Assist";
import { adminButton, adminPanel } from "@/components/admin-ui";
import type { Candidate } from "@/lib/admin/editorial/model";
import { publicUrl } from "@/lib/admin/news/model";
import type { AutomationRun, DiscoveredVideo, DraftEvent, ReviewCounts, ReviewTab } from "@/lib/admin/review/data";
import { NEWS_REVIEW_PAGE_SIZE } from "@/lib/admin/review/constants";
import type { PlaybackAlert } from "@/lib/watch/playback-checks";

export type NewsReview = {
  pending: Candidate[];
  total: number;
  page: number;
  accepted: Candidate[];
  sourceNames: Record<string, string>;
};

export type ReviewData = {
  run: AutomationRun | null;
  counts: ReviewCounts;
  videos: DiscoveredVideo[];
  news: NewsReview;
  events: DraftEvent[];
  alerts: PlaybackAlert[];
};

const IMPORT_LIMIT = 20;

const alertReasons: Record<PlaybackAlert["reason"], string> = {
  unavailable: "Video removed, private, or unavailable on YouTube.",
  embedding_disabled: "YouTube playback is disabled on external websites.",
  blocked_in_brazil: "YouTube reports a restriction in Brazil.",
  regional_restriction: "YouTube reports restrictions in some countries.",
};

const statusLabels: Record<string, string> = { draft: "Draft", in_review: "In review", approved: "Approved", pending: "Pending" };

async function postReview(body: Record<string, unknown>) {
  const response = await fetch("/api/admin/review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  if (!response?.ok) return null;
  return (await response.json()) as { updated: number };
}

function useFormatters() {
  const { locale } = useAdminLocale();
  const tag = locale === "en" ? "en-US" : "pt-BR";
  return {
    dateTime: (value: string) => new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value)),
    day: (value: string) => new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value.length === 10 ? `${value}T00:00:00Z` : value)),
  };
}

export default function AdminReviewInbox({ initialTab, data }: { initialTab: ReviewTab; data: ReviewData }) {
  const { t } = useAdminLocale();
  const { dateTime } = useFormatters();
  const { counts, run } = data;
  // Every tab is already loaded: switching only changes what is shown and
  // keeps the address in sync so the tab survives a refresh or a shared link.
  const [current, setCurrent] = useState<ReviewTab>(initialTab);

  function openTab(tab: ReviewTab) {
    setCurrent(tab);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    if (tab !== "news") url.searchParams.delete("page");
    window.history.replaceState(window.history.state, "", url);
  }

  const tabs: { id: ReviewTab; label: string; count: number }[] = [
    { id: "videos", label: "Videos", count: counts.videos },
    { id: "news", label: "News", count: counts.news + counts.acceptedWithoutDraft },
    { id: "agenda", label: "Agenda", count: counts.agenda + counts.draftEvents },
    { id: "alerts", label: "Video alerts", count: counts.alerts },
  ];

  return (
    <div className="mt-8">
      <p className="text-xs text-zinc-400">
        {run?.finishedAt ? `${t("Last automatic search:")} ${dateTime(run.finishedAt)}` : t("The automatic search has not run yet.")}
        {" · "}{t("It runs every day at 7 AM (Brasília).")}
      </p>
      {run && run.problems.length > 0 && (
        <p role="status" className="mt-3 rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3 text-xs text-yellow-200">
          {t("Some sources could not be read in the last search:")} {run.problems.join(", ")}
        </p>
      )}

      <nav aria-label={t("Review sections")} className="mt-6 flex gap-2 overflow-x-auto border-b border-white/10 pb-px">
        {tabs.map((tab) => {
          const active = current === tab.id;
          return (
            <a
              key={tab.id}
              href={`/admin/review?tab=${tab.id}`}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                event.preventDefault();
                openTab(tab.id);
              }}
              aria-current={active ? "page" : undefined}
              className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-purple-400 ${
                active ? "border-purple-400 text-white" : "border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              {t(tab.label)}
              <span className={`rounded-full px-2 py-0.5 text-[11px] ${tab.count ? "bg-amber-400 text-black" : "bg-white/10 text-zinc-400"}`}>
                {tab.count}
              </span>
            </a>
          );
        })}
      </nav>

      <div className="mt-6">
        {current === "videos" && <VideosTab videos={data.videos} draftVideos={counts.draftVideos} />}
        {current === "news" && <NewsTab news={data.news} draftNews={counts.draftNews} />}
        {current === "agenda" && <AgendaTab run={run} events={data.events} />}
        {current === "alerts" && <AlertsTab alerts={data.alerts} total={counts.alerts} />}
      </div>
    </div>
  );
}

function Empty({ children }: { children: string }) {
  const { t } = useAdminLocale();
  return <p className={`${adminPanel} p-6 text-sm text-zinc-400`}>{t(children)}</p>;
}

function Feedback({ message }: { message: { ok: boolean; text: string } | null }) {
  if (!message) return null;
  return (
    <p role={message.ok ? "status" : "alert"} className={`rounded-lg p-3 text-sm ${message.ok ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"}`}>
      {message.text}
    </p>
  );
}

/* ----------------------------------------------------------------- Videos */

function VideosTab({ videos, draftVideos }: { videos: DiscoveredVideo[]; draftVideos: number }) {
  const { t } = useAdminLocale();
  const { day } = useFormatters();
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const groups = useMemo(() => {
    const map = new Map<string, { name: string; videos: DiscoveredVideo[] }>();
    for (const video of videos) {
      const group = map.get(video.sourceId) ?? { name: video.sourceName, videos: [] };
      group.videos.push(video);
      map.set(video.sourceId, group);
    }
    return [...map.entries()];
  }, [videos]);

  const key = (video: DiscoveredVideo) => `${video.sourceId}:${video.youtubeVideoId}`;
  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  async function dismiss(list: DiscoveredVideo[]) {
    if (!list.length) return;
    setBusy(true);
    setMessage(null);
    const result = await postReview({
      action: "dismiss_videos",
      items: list.map((video) => ({ sourceId: video.sourceId, videoId: video.youtubeVideoId })),
    });
    setBusy(false);
    if (!result) {
      setMessage({ ok: false, text: t("Could not update. Try again.") });
      return;
    }
    setSelected(new Set());
    setMessage({ ok: true, text: `${result.updated} ${t("videos ignored. They will not appear here again.")}` });
    router.refresh();
  }

  return (
    <section className="space-y-5" aria-label={t("Videos")}>
      <p className="text-sm leading-6 text-zinc-400">
        {t("New videos found in the registered YouTube playlists that are not in the archive yet. Import opens the Import Center with the videos already selected, so you can confirm collection, era and members.")}
      </p>
      {draftVideos > 0 && (
        <p className={`${adminPanel} flex flex-wrap items-center justify-between gap-3 p-4 text-sm`}>
          <span>{draftVideos} {t("imported videos are still drafts and not visible on the website.")}</span>
          <Link href="/admin/videos?status=draft" className={adminButton.secondary}>{t("Review drafts →")}</Link>
        </p>
      )}
      <Feedback message={message} />
      {!groups.length && <Empty>No new videos in the registered playlists.</Empty>}

      {groups.map(([sourceId, group]) => {
        const chosen = group.videos.filter((video) => selected.has(key(video)));
        const importList = (chosen.length ? chosen : group.videos).slice(0, IMPORT_LIMIT);
        const importHref = `/admin/import?source=${sourceId}&videos=${importList.map((video) => video.youtubeVideoId).join(",")}`;
        const allChosen = chosen.length === group.videos.length;

        return (
          <div key={sourceId} className={`${adminPanel} p-4 sm:p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold">{group.name}</h3>
                <p className="text-xs text-zinc-400">{group.videos.length} {t("new videos")}</p>
              </div>
              <div className="flex flex-wrap gap-2">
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
                <button type="button" disabled={busy} className={adminButton.danger}
                  onClick={() => dismiss(chosen.length ? chosen : group.videos)}>
                  {chosen.length ? `${t("Ignore selected")} (${chosen.length})` : t("Ignore all")}
                </button>
                <Link href={importHref} className={adminButton.primary}>
                  {chosen.length ? `${t("Import selected")} (${importList.length})` : t("Import")} →
                </Link>
              </div>
            </div>
            {chosen.length > IMPORT_LIMIT && (
              <p className="mt-3 text-xs text-yellow-200">{t("The Import Center accepts up to 20 videos per batch. The first 20 will be opened.")}</p>
            )}
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {group.videos.map((video) => {
                const id = key(video);
                const checked = selected.has(id);
                return (
                  <li key={id}>
                    <label className={`flex h-full cursor-pointer gap-3 rounded-lg border p-2 transition ${
                      checked ? "border-purple-400/60 bg-purple-500/10" : "border-white/10 hover:border-white/25"
                    }`}>
                      <input type="checkbox" checked={checked} onChange={() => toggle(id)} className="mt-1 size-4 shrink-0 accent-purple-500" />
                      <img
                        src={video.thumbnailUrl ?? `https://i.ytimg.com/vi/${video.youtubeVideoId}/mqdefault.jpg`}
                        alt=""
                        loading="lazy"
                        className="aspect-video w-28 shrink-0 rounded object-cover"
                      />
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-sm font-semibold">{video.title}</span>
                        <span className="mt-1 block text-xs text-zinc-400">{t("Found on")} {day(video.firstSeenAt)}</span>
                        <a
                          href={`https://www.youtube.com/watch?v=${video.youtubeVideoId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="mt-1 inline-block text-xs text-purple-300 hover:underline"
                        >
                          {t("Watch on YouTube")} ↗
                        </a>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

/* ------------------------------------------------------------------- News */

function NewsTab({ news, draftNews }: { news: NewsReview; draftNews: number }) {
  const { t } = useAdminLocale();
  const { day } = useFormatters();
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const pages = Math.max(1, Math.ceil(news.total / NEWS_REVIEW_PAGE_SIZE));
  const allChosen = news.pending.length > 0 && news.pending.every((item) => selected.has(item.id));

  async function curate(ids: string[], status: "accepted" | "rejected") {
    if (!ids.length) return;
    setBusy(true);
    setMessage(null);
    const result = await postReview({ action: "curate_news", ids, status });
    setBusy(false);
    if (!result) {
      setMessage({ ok: false, text: t("Could not update. Try again.") });
      return;
    }
    setSelected(new Set());
    setMessage({
      ok: true,
      text: status === "accepted"
        ? `${result.updated} ${t("news accepted. Create their drafts in the section below.")}`
        : `${result.updated} ${t("news discarded.")}`,
    });
    router.refresh();
  }

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  const chosen = [...selected];

  return (
    <div className="space-y-10">
      {news.accepted.length > 0 && (
        <section aria-labelledby="accepted-heading" className="space-y-3">
          <h3 id="accepted-heading" className="text-sm font-bold tracking-widest text-zinc-300">{t("ACCEPTED, WAITING FOR A DRAFT")}</h3>
          <p className="text-sm text-zinc-400">{t("Generate the bilingual draft with AI, review it and create it. The draft is not published.")}</p>
          <ul className="space-y-3">
            {news.accepted.map((candidate) => (
              <li key={candidate.id} className={`${adminPanel} p-4`}>
                <details>
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-zinc-400">
                        {news.sourceNames[candidate.source_id] ?? t("Source")}
                        {candidate.source_published_at && ` · ${day(candidate.source_published_at)}`}
                      </span>
                      <span className="block font-semibold">{candidate.original_title}</span>
                    </span>
                    <span className={adminButton.secondary}>{t("Create draft")}</span>
                  </summary>
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <EditorialAssist candidate={candidate} disabled={false} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="pending-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="pending-heading" className="text-sm font-bold tracking-widest text-zinc-300">
            {t("NEWS WAITING FOR REVIEW")} <span className="font-normal text-zinc-400">({news.total})</span>
          </h3>
          {draftNews > 0 && (
            <Link href="/admin/news" className={adminButton.link}>{draftNews} {t("news drafts not published yet →")}</Link>
          )}
        </div>
        <Feedback message={message} />
        {!news.pending.length ? <Empty>No news waiting for review.</Empty> : (
          <>
            <div className={`${adminPanel} sticky top-20 z-10 flex flex-wrap items-center gap-3 bg-[#101117]/95 p-3 backdrop-blur`}>
              <label className="flex items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={allChosen}
                  onChange={() => setSelected(allChosen ? new Set() : new Set(news.pending.map((item) => item.id)))}
                  className="size-4 accent-purple-500"
                />
                {t("Select all on this page")}
              </label>
              <span className="text-xs text-zinc-400">{chosen.length} {t("selected")}</span>
              <span className="flex-1" />
              <button type="button" disabled={busy || !chosen.length} className={adminButton.danger} onClick={() => curate(chosen, "rejected")}>
                {t("Discard selected")}
              </button>
              <button type="button" disabled={busy || !chosen.length} className={adminButton.primary} onClick={() => curate(chosen, "accepted")}>
                {t("Accept selected")}
              </button>
            </div>

            <ul className="space-y-3">
              {news.pending.map((candidate) => {
                const checked = selected.has(candidate.id);
                const url = publicUrl(candidate.source_url);
                return (
                  <li key={candidate.id} className={`${adminPanel} p-4 ${checked ? "border-purple-400/50" : ""}`}>
                    <div className="flex flex-wrap items-start gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(candidate.id)}
                        aria-label={`${t("Select")}: ${candidate.original_title}`}
                        className="mt-1 size-4 shrink-0 accent-purple-500"
                      />
                      <div className="min-w-0 flex-1 basis-60">
                        <p className="text-xs text-zinc-400">
                          {news.sourceNames[candidate.source_id] ?? t("Source")}
                          {candidate.source_published_at && ` · ${day(candidate.source_published_at)}`}
                          {candidate.original_language && ` · ${candidate.original_language}`}
                          {candidate.status !== "pending" && ` · ${t(statusLabels[candidate.status] ?? candidate.status)}`}
                        </p>
                        <p className="mt-1 break-words font-semibold">{candidate.original_title}</p>
                        {candidate.original_excerpt && (
                          <p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-400">{candidate.original_excerpt}</p>
                        )}
                        {url && (
                          <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs text-purple-300 hover:underline">
                            {t("Open original source")} ↗
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button type="button" disabled={busy} className={adminButton.danger} onClick={() => curate([candidate.id], "rejected")}>
                          {t("Discard")}
                        </button>
                        <button type="button" disabled={busy} className={adminButton.primary} onClick={() => curate([candidate.id], "accepted")}>
                          {t("Accept")}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {pages > 1 && (
              <nav aria-label={t("Pages")} className="flex items-center justify-end gap-3 text-sm text-zinc-400">
                {news.page > 1 && <Link className={adminButton.secondary} href={`/admin/review?tab=news&page=${news.page - 1}`}>{t("← PREVIOUS")}</Link>}
                <span>{news.page} / {pages}</span>
                {news.page < pages && <Link className={adminButton.secondary} href={`/admin/review?tab=news&page=${news.page + 1}`}>{t("NEXT →")}</Link>}
              </nav>
            )}
          </>
        )}
        <p className="text-xs text-zinc-500">
          {t("To add sources, search manually or see discarded items, use")}{" "}
          <Link href="/admin/editorial" className={adminButton.link}>{t("Sources and editorial queue")}</Link>.
        </p>
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------- Agenda */

function AgendaTab({ run, events }: { run: AutomationRun | null; events: DraftEvent[] }) {
  const { t } = useAdminLocale();
  const { day } = useFormatters();
  const examples = run?.agendaExamples ?? [];

  return (
    <div className="space-y-10">
      <section aria-labelledby="agenda-found" className="space-y-3">
        <h3 id="agenda-found" className="text-sm font-bold tracking-widest text-zinc-300">
          {t("NEW AGENDA ITEMS FOUND")} <span className="font-normal text-zinc-400">({run?.agendaSuggestions ?? 0})</span>
        </h3>
        {examples.length ? (
          <ul className={`${adminPanel} divide-y divide-white/10`}>
            {examples.map((item, index) => (
              <li key={`${item.title}-${index}`} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
                <span className="font-semibold">{item.title}</span>
                {item.startsOn && <span className="text-xs text-zinc-400">{day(item.startsOn)}</span>}
              </li>
            ))}
          </ul>
        ) : <Empty>No upcoming items missing from the agenda.</Empty>}
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/admin/schedule" className={adminButton.primary}>{t("Review and save in Events →")}</Link>
          <p className="text-xs text-zinc-400">{t("In Events, open Find new events with All sources to review them and save as drafts.")}</p>
        </div>
      </section>

      <section aria-labelledby="agenda-drafts" className="space-y-3">
        <h3 id="agenda-drafts" className="text-sm font-bold tracking-widest text-zinc-300">
          {t("EVENTS NOT PUBLISHED YET")} <span className="font-normal text-zinc-400">({events.length})</span>
        </h3>
        {events.length ? (
          <ul className={`${adminPanel} divide-y divide-white/10`}>
            {events.map((event) => (
              <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{event.title}</span>
                  <span className="text-xs text-zinc-400">
                    {event.startsOn ? day(event.startsOn) : t("Date not registered")} · {t(statusLabels[event.status] ?? event.status)}
                  </span>
                </span>
                <Link href={`/admin/schedule?edit=${event.id}`} className={adminButton.secondary}>{t("Open in editor")}</Link>
              </li>
            ))}
          </ul>
        ) : <Empty>All saved events are published.</Empty>}
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------- Alerts */

function AlertsTab({ alerts, total }: { alerts: PlaybackAlert[]; total: number }) {
  const { t } = useAdminLocale();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function checkNow() {
    setBusy(true);
    setMessage(null);
    const response = await fetch("/api/admin/videos/playback-alerts", { method: "POST" }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      setMessage({ ok: false, text: t("Could not check playback right now.") });
      return;
    }
    const result = await response.json() as { complete?: boolean };
    setMessage({ ok: true, text: t(result.complete ? "Playback check complete." : "YouTube check incomplete. The previous alerts were kept where verification failed.") });
    router.refresh();
  }

  return (
    <section className="space-y-4" aria-label={t("Video alerts")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-400">{t("Archive videos that YouTube reports as unavailable or restricted. The check runs every day.")}</p>
        <button type="button" disabled={busy} onClick={checkNow} className={adminButton.secondary}>
          {busy ? t("Checking...") : t("Check now")}
        </button>
      </div>
      <Feedback message={message} />
      {!alerts.length ? <Empty>No playback problems found.</Empty> : (
        <ul className={`${adminPanel} divide-y divide-white/10`}>
          {alerts.map((alert) => (
            <li key={alert.video_id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{alert.title}</span>
                <span className="text-xs text-yellow-200">{t(alertReasons[alert.reason])}</span>
              </span>
              <Link href={`/admin/videos/${alert.video_id}/edit`} className={adminButton.secondary}>{t("Fix in editor")}</Link>
            </li>
          ))}
        </ul>
      )}
      {total > alerts.length && <p className="text-xs text-zinc-400">{t("Showing the 25 most recent alerts.")}</p>}
    </section>
  );
}
