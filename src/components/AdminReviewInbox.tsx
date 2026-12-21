"use client";


import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import EditorialAssist from "@/components/admin-editorial/Assist";
import { adminButton, adminPanel } from "@/components/admin-ui";
import type { Candidate } from "@/lib/admin/editorial/model";
import { publicUrl } from "@/lib/admin/news/model";
import VideoInbox from "@/components/admin-review/VideoInbox";
import AgendaFoundList from "@/components/admin-review/AgendaFoundList";
import FullCatalogScan from "@/components/admin-review/FullCatalogScan";
import type { ArchivedNews, AutomationRun, DiscoveredVideo, DraftEvent, ReviewCatalog, ReviewCounts, ReviewTab, VideoSource } from "@/lib/admin/review/data";
import { likelyRepeats, titleIsAboutGroup } from "@/lib/admin/review/news-signals";
import type { PlaybackAlert } from "@/lib/watch/playback-checks";

export type NewsReview = {
  pending: Candidate[];
  total: number;
  accepted: Candidate[];
  archived: ArchivedNews[];
  archivedTotal: number;
  sourceNames: Record<string, string>;
};

export type ReviewData = {
  run: AutomationRun | null;
  counts: ReviewCounts;
  videos: DiscoveredVideo[];
  backlog: DiscoveredVideo[];
  catalog: ReviewCatalog;
  sources: VideoSource[];
  news: NewsReview;
  events: DraftEvent[];
  alerts: PlaybackAlert[];
  notedAlerts: PlaybackAlert[];
};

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
      <AutomationStatus run={run} />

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
        {current === "videos" && <VideosTab videos={data.videos} backlog={data.backlog} catalog={data.catalog} sources={data.sources} draftVideos={counts.draftVideos} />}
        {current === "news" && <NewsTab news={data.news} draftNews={counts.draftNews} />}
        {current === "agenda" && <AgendaTab run={run} events={data.events} />}
        {current === "alerts" && <AlertsTab alerts={data.alerts} noted={data.notedAlerts} total={counts.alerts} />}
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

/* ------------------------------------------------------ Automatic search */

function AutomationStatus({ run }: { run: AutomationRun | null }) {
  const { t } = useAdminLocale();
  const { dateTime } = useFormatters();
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [sendingTest, setSendingTest] = useState(false);

  async function sendTestEmail() {
    setSendingTest(true);
    setMessage(null);
    const response = await fetch("/api/admin/review-digest", { method: "POST" }).catch(() => null);
    const body = await response?.json().catch(() => null) as { error?: string } | null;
    setSendingTest(false);
    if (response?.ok) setMessage({ ok: true, text: t("Test e-mail sent. Check your inbox in a minute.") });
    else if (body?.error === "not_configured") setMessage({ ok: false, text: t("E-mail is not configured in this environment. It works on the official site.") });
    else setMessage({ ok: false, text: t("Could not send the test e-mail now. Try again later.") });
  }

  async function runNow() {
    setRunning(true);
    setMessage(null);
    const response = await fetch("/api/admin/automation/run", { method: "POST" }).catch(() => null);
    const body = await response?.json().catch(() => null) as { error?: string; retryInMinutes?: number } | null;
    setRunning(false);
    if (response?.ok) {
      setMessage({ ok: true, text: t("Search finished. The lists below were updated.") });
      router.refresh();
    } else if (body?.error === "cooldown") {
      setMessage({ ok: false, text: `${t("The search ran a few minutes ago. Try again in")} ${body.retryInMinutes ?? 10} min.` });
    } else if (body?.error === "not_configured") {
      setMessage({ ok: false, text: t("The search cannot run in this environment (service key missing). It works on the official site.") });
    } else {
      setMessage({ ok: false, text: t("Could not run the search now. Try again later.") });
    }
  }

  return (
    <div className={`${adminPanel} space-y-3 p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs leading-5 text-zinc-400">
          {run?.finishedAt ? `${t("Last automatic search:")} ${dateTime(run.finishedAt)}` : t("The automatic search has not run yet.")}
          {" · "}{t("It runs every hour.")}
        </p>
        <button type="button" onClick={runNow} disabled={running} className={adminButton.secondary} aria-describedby="run-now-help">
          {running ? t("Searching... (up to 1 minute)") : t("Run search now")}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
        <span>{t("Daily summary e-mail (8 AM):")}</span>
        <a href="/api/admin/review-digest" target="_blank" rel="noopener" className="font-bold text-violet-300 hover:text-violet-200">{t("Preview")}</a>
        <button type="button" onClick={sendTestEmail} disabled={sendingTest} className="font-bold text-violet-300 hover:text-violet-200 disabled:opacity-50">
          {sendingTest ? t("Sending...") : t("Send me a test")}
        </button>
      </div>
      <p id="run-now-help" className="sr-only">{t("Looks for new videos, news and agenda items now. Nothing is published.")}</p>
      {message && (
        <p role={message.ok ? "status" : "alert"} className={`text-xs ${message.ok ? "text-emerald-300" : "text-red-300"}`}>{message.text}</p>
      )}
      {run && run.problems.length > 0 && (
        <p role="status" className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3 text-xs text-yellow-200">
          {t("Some sources could not be read in the last search:")} {run.problems.join(", ")}
        </p>
      )}
      {run && run.history.length > 0 && (
        <details className="text-xs text-zinc-400">
          <summary className="cursor-pointer font-bold text-zinc-300">{t("Search history")}</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <thead className="text-[10px] tracking-widest text-zinc-500">
                <tr>
                  <th scope="col" className="py-1 pr-3 font-bold">{t("WHEN")}</th>
                  <th scope="col" className="py-1 pr-3 font-bold">{t("HOW")}</th>
                  <th scope="col" className="py-1 pr-3 font-bold">{t("VIDEOS")}</th>
                  <th scope="col" className="py-1 pr-3 font-bold">{t("NEWS")}</th>
                  <th scope="col" className="py-1 pr-3 font-bold">{t("AGENDA")}</th>
                  <th scope="col" className="py-1 font-bold">{t("PROBLEMS")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {run.history.map((entry, index) => (
                  <tr key={`${entry.finishedAt}-${index}`}>
                    <td className="py-1.5 pr-3">{entry.finishedAt ? dateTime(entry.finishedAt) : "—"}</td>
                    <td className="py-1.5 pr-3">{t(entry.trigger === "manual" ? "Manual" : "Daily")}</td>
                    <td className="py-1.5 pr-3">{entry.newVideos}</td>
                    <td className="py-1.5 pr-3">{entry.newNews}</td>
                    <td className="py-1.5 pr-3">{entry.agendaSuggestions}</td>
                    <td className={`py-1.5 ${entry.problems.length ? "text-yellow-200" : ""}`}>{entry.problems.join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- Videos */

function VideosTab({ videos, backlog, catalog, sources, draftVideos }: {
  videos: DiscoveredVideo[]; backlog: DiscoveredVideo[]; catalog: ReviewCatalog; sources: VideoSource[]; draftVideos: number;
}) {
  const { t } = useAdminLocale();
  return (
    <div className="space-y-10">
      <section className="space-y-4" aria-labelledby="videos-new">
        <h3 id="videos-new" className="text-sm font-bold tracking-widest text-zinc-300">
          {t("NEW VIDEOS FOUND")} <span className="font-normal text-zinc-400">({videos.length})</span>
        </h3>
        {draftVideos > 0 && (
          <p className={`${adminPanel} flex flex-wrap items-center justify-between gap-3 p-4 text-sm`}>
            <span>{draftVideos} {t("imported videos are still drafts and not visible on the website.")}</span>
            <Link href="/admin/videos?status=draft" className={adminButton.secondary}>{t("Review drafts →")}</Link>
          </p>
        )}
        <VideoInbox videos={videos} catalog={catalog} mode="new" />
      </section>

      <section className="space-y-4" aria-labelledby="videos-backlog">
        <details className="group">
          <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <h3 id="videos-backlog" className="inline text-sm font-bold tracking-widest text-zinc-300">
              {t("OLDER VIDEOS NEVER IMPORTED")} <span className="font-normal text-zinc-400">({backlog.length})</span>
            </h3>
            <span className="ml-2 text-xs text-purple-300 group-open:hidden">{t("Show")}</span>
            <p className="mt-1 text-sm leading-6 text-zinc-400">
              {t("Videos that were already in your sources on their first scan and never entered the archive. Import the ones that belong, ignore the rest and they will not appear again.")}
            </p>
          </summary>
          <div className="mt-4 space-y-4">
            <FullCatalogScan sources={sources} />
            <VideoInbox videos={backlog} catalog={catalog} mode="backlog" />
          </div>
        </details>
      </section>
    </div>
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

  // News accepted here start their AI draft right away (up to 5 at a time).
  const [autoDraft, setAutoDraft] = useState<Set<string>>(new Set());
  const repeats = useMemo(() => likelyRepeats(news.pending), [news.pending]);
  const byId = useMemo(() => new Map(news.pending.map((item) => [item.id, item])), [news.pending]);
  const about = news.pending.filter((item) => titleIsAboutGroup(item.original_title));
  const passing = news.pending.filter((item) => !titleIsAboutGroup(item.original_title));
  const chosen = [...selected];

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
    if (status === "accepted") setAutoDraft((current) => new Set([...current, ...ids.slice(0, 5)]));
    setMessage({
      ok: true,
      text: status === "accepted"
        ? `${result.updated} ${t("news accepted. Their bilingual drafts are being generated above: review and create them.")}`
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

  function toggleAll(list: Candidate[]) {
    const all = list.every((item) => selected.has(item.id));
    setSelected((current) => {
      const next = new Set(current);
      for (const item of list) { if (all) next.delete(item.id); else next.add(item.id); }
      return next;
    });
  }

  function row(candidate: Candidate) {
    const checked = selected.has(candidate.id);
    const url = publicUrl(candidate.source_url);
    const repeatOf = repeats[candidate.id] ? byId.get(repeats[candidate.id]) : undefined;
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
            {repeatOf && (
              <p className="mt-2 rounded-md bg-sky-500/10 px-2 py-1 text-xs text-sky-200">
                {t("Possibly the same story as:")} “{repeatOf.original_title}” ({news.sourceNames[repeatOf.source_id] ?? t("Source")})
              </p>
            )}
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
              {t("Accept and draft")}
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <div className="space-y-10">
      {news.accepted.length > 0 && (
        <section aria-labelledby="accepted-heading" className="space-y-3">
          <h3 id="accepted-heading" className="text-sm font-bold tracking-widest text-zinc-300">{t("ACCEPTED, WAITING FOR A DRAFT")}</h3>
          <p className="text-sm text-zinc-400">{t("Generate the bilingual draft with AI, review it and create it. The draft is not published.")}</p>
          <ul className="space-y-3">
            {news.accepted.map((candidate) => (
              <li key={candidate.id} className={`${adminPanel} p-4`}>
                <details open={autoDraft.has(candidate.id) || undefined}>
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
                    <EditorialAssist candidate={candidate} disabled={false} autoGenerate={autoDraft.has(candidate.id)} />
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
            <div className={`${adminPanel} sticky top-[calc(4rem+env(safe-area-inset-top))] z-10 flex flex-wrap items-center gap-3 bg-[#101117]/95 p-3 backdrop-blur`}>
              <label className="flex items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={news.pending.every((item) => selected.has(item.id))}
                  onChange={() => toggleAll(news.pending)}
                  className="size-4 accent-purple-500"
                />
                {t("Select all")}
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

            {about.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold tracking-widest text-emerald-300">
                  {t("ABOUT BABYMONSTER")} <span className="font-normal text-zinc-400">({about.length})</span>
                </h4>
                <ul className="space-y-3">{about.map(row)}</ul>
              </div>
            )}

            {passing.length > 0 && (
              <div className="space-y-3">
                <div className={`${adminPanel} flex flex-wrap items-center justify-between gap-3 border-yellow-500/20 p-4`}>
                  <div className="min-w-0 flex-1 basis-72">
                    <h4 className="text-xs font-bold tracking-widest text-yellow-200">
                      {t("ONLY MENTION THE GROUP")} <span className="font-normal text-zinc-400">({passing.length})</span>
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-zinc-400">
                      {t("The title does not name BABYMONSTER or a member: usually lists or articles about other artists. Open the ones you are unsure about.")}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={adminButton.secondary} onClick={() => toggleAll(passing)}>{t("Select these")}</button>
                    <button type="button" disabled={busy} className={adminButton.danger} onClick={() => curate(passing.map((item) => item.id), "rejected")}>
                      {t("Discard all of these")} ({passing.length})
                    </button>
                  </div>
                </div>
                <ul className="space-y-3">{passing.map(row)}</ul>
              </div>
            )}

            {news.total > news.pending.length && (
              <p className="text-xs text-zinc-400">{t("Showing the 200 most recent. Older ones appear as you review these.")}</p>
            )}
          </>
        )}
        <ArchivedNewsList archived={news.archived} total={news.archivedTotal} sourceNames={news.sourceNames} />
        <p className="text-xs text-zinc-500">
          {t("To add sources, search manually or see discarded items, use")}{" "}
          <Link href="/admin/editorial" className={adminButton.link}>{t("Sources and editorial queue")}</Link>.
        </p>
      </section>
    </div>
  );
}

const archiveReasons: Record<ArchivedNews["reason"], string> = {
  stale: "Waited more than 14 days",
  off_topic: "The title is not about the group",
};

/** What the queue put away by itself, with a way back. */
function ArchivedNewsList({ archived, total, sourceNames }: { archived: ArchivedNews[]; total: number; sourceNames: Record<string, string> }) {
  const { t } = useAdminLocale();
  const { day } = useFormatters();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  if (!archived.length) return null;

  async function restore(id: string) {
    setBusy(id);
    const result = await postReview({ action: "restore_news", ids: [id] });
    setBusy(null);
    setFailed(!result);
    if (result) router.refresh();
  }

  return (
    <details className={`${adminPanel} group p-4`}>
      <summary className="cursor-pointer list-none text-sm [&::-webkit-details-marker]:hidden">
        <span className="font-bold text-zinc-300">{t("Archived automatically")}</span> <span className="text-zinc-400">({total})</span>
        <span className="ml-2 text-xs text-purple-300 group-open:hidden">{t("Show")}</span>
        <span className="mt-1 block text-xs leading-5 text-zinc-400">
          {t("News waiting for more than 14 days, or more than 3 days when the title is not about the group. Nothing was deleted: put back what you want to use.")}
        </span>
      </summary>
      {failed && <p role="alert" className="mt-3 text-xs text-red-300">{t("Could not update. Try again.")}</p>}
      <ul className="mt-3 divide-y divide-white/10">
        {archived.map((item) => {
          const url = publicUrl(item.url);
          return (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="min-w-0 flex-1 basis-60">
                <span className="block text-xs text-zinc-400">
                  {sourceNames[item.sourceId] ?? t("Source")}{item.publishedAt && ` · ${day(item.publishedAt)}`} · {t(archiveReasons[item.reason])}
                </span>
                {url
                  ? <a href={url} target="_blank" rel="noopener noreferrer" className="block break-words text-sm font-semibold hover:underline">{item.title} ↗</a>
                  : <span className="block break-words text-sm font-semibold">{item.title}</span>}
              </span>
              <button type="button" disabled={busy !== null} onClick={() => restore(item.id)} className={adminButton.secondary} aria-label={`${t("Put back")}: ${item.title}`}>
                {t("Put back")}
              </button>
            </li>
          );
        })}
      </ul>
      {total > archived.length && <p className="mt-2 text-xs text-zinc-400">{t("Showing the 100 most recent.")}</p>}
    </details>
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
        {run && (run.agendaAuto.saved + run.agendaAuto.timesConfirmed + run.agendaAuto.completed) > 0 && (
          <p className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-200">
            {t("In the last automatic search:")} {run.agendaAuto.saved} {t("new events saved as drafts")} · {run.agendaAuto.timesConfirmed} {t("times confirmed by the official source")} · {run.agendaAuto.completed} {t("past events marked as completed")}
          </p>
        )}
        {run?.agendaItems.length ? <AgendaFoundList items={run.agendaItems} /> : examples.length ? (
          <>
            <ul className={`${adminPanel} divide-y divide-white/10`}>
              {examples.map((item, index) => (
                <li key={`${item.title}-${index}`} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
                  <span className="font-semibold">{item.title}</span>
                  {item.startsOn && <span className="text-xs text-zinc-400">{day(item.startsOn)}</span>}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/admin/schedule" className={adminButton.primary}>{t("Review and save in Events →")}</Link>
              <p className="text-xs text-zinc-400">{t("Run the search again (Run search now) to save these directly from here.")}</p>
            </div>
          </>
        ) : <Empty>No upcoming items missing from the agenda.</Empty>}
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

function AlertsTab({ alerts, noted, total }: { alerts: PlaybackAlert[]; noted: PlaybackAlert[]; total: number }) {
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

  const regional = alerts.filter((alert) => alert.reason === "regional_restriction");

  async function note(ids: string[], isNoted: boolean) {
    setBusy(true);
    setMessage(null);
    const result = await postReview({ action: "note_alerts", ids, noted: isNoted });
    setBusy(false);
    if (!result) setMessage({ ok: false, text: t("Could not update. Try again.") });
    else router.refresh();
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
      {regional.length > 0 && (
        <div className={`${adminPanel} flex flex-wrap items-center justify-between gap-3 p-4`}>
          <p className="min-w-0 flex-1 basis-60 text-sm leading-6 text-zinc-300">
            {t("Restrictions in some countries come from YouTube and do not affect Brazil. Mark them as noted and they will only return if the problem changes.")}
          </p>
          <button type="button" disabled={busy} onClick={() => note(regional.map((alert) => alert.video_id), true)} className={adminButton.primary}>
            {t("Note all of these")} ({regional.length})
          </button>
        </div>
      )}
      {!alerts.length ? <Empty>No playback problems found.</Empty> : (
        <ul className={`${adminPanel} divide-y divide-white/10`}>
          {alerts.map((alert) => (
            <li key={alert.video_id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <span className="min-w-0 flex-1 basis-60 break-words">
                <span className="block font-semibold">{alert.title}</span>
                <span className="text-xs text-yellow-200">{t(alertReasons[alert.reason])}</span>
              </span>
              <span className="flex flex-wrap gap-2">
                {alert.reason === "regional_restriction" && (
                  <button type="button" disabled={busy} onClick={() => note([alert.video_id], true)} className={adminButton.secondary} aria-label={`${t("Noted")}: ${alert.title}`}>
                    {t("Noted")}
                  </button>
                )}
                <Link href={`/admin/videos/${alert.video_id}/edit`} className={adminButton.secondary}>{t("Fix in editor")}</Link>
              </span>
            </li>
          ))}
        </ul>
      )}
      {total > alerts.length && <p className="text-xs text-zinc-400">{t("Showing the 25 most recent alerts.")}</p>}
      {noted.length > 0 && (
        <details className={`${adminPanel} p-4`}>
          <summary className="cursor-pointer text-sm font-bold text-zinc-300">{t("Noted alerts")} <span className="font-normal text-zinc-400">({noted.length})</span></summary>
          <ul className="mt-3 divide-y divide-white/10">
            {noted.map((alert) => (
              <li key={alert.video_id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span className="min-w-0 flex-1">{alert.title}</span>
                <button type="button" disabled={busy} onClick={() => note([alert.video_id], false)} className={adminButton.secondary} aria-label={`${t("Show this alert again")}: ${alert.title}`}>
                  {t("Show this alert again")}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
