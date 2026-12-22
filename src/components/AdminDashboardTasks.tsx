"use client";

import Link from "next/link";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import AdminIcon from "@/components/admin-ui/AdminIcon";
import { adminPanel } from "@/components/admin-ui";
import type { AutomationRun, ReviewCounts } from "@/lib/admin/review/data";
import type { GapCounts } from "@/lib/admin/gaps/data";
import type { SourceHealth } from "@/lib/admin/sources/health";

type Task = { icon: string; label: string; detail: string; value: number; href: string; action: string; tone: "decide" | "publish" | "fix" };

type Props = {
  data: { run: AutomationRun | null; counts: ReviewCounts } | null;
  gaps: GapCounts | null;
  backlog: number;
  milestones: number;
  translations: { reports: number; failed: number };
  health: SourceHealth[] | null;
};

const SEARCH_EVERY_HOURS = 3;

/** Dashboard body: the automation status line and only the work that is waiting. */
export default function AdminDashboardTasks({ data, gaps, backlog, milestones, translations, health }: Props) {
  const { t, locale } = useAdminLocale();
  const tag = locale === "en" ? "en-US" : "pt-BR";
  const time = (value: string) => new Intl.DateTimeFormat(tag, { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value));
  const plural = (value: number, one: string, many: string) => `${value} ${t(value === 1 ? one : many)}`;

  if (!data) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        {t("Unable to load the automatic search results.")}
      </p>
    );
  }

  const { run, counts } = data;
  const drafts = counts.draftVideos + counts.draftNews + counts.draftEvents;
  const draftParts = [
    counts.draftVideos ? plural(counts.draftVideos, "video", "videos") : "",
    counts.draftNews ? plural(counts.draftNews, "news item", "news items") : "",
    counts.draftEvents ? plural(counts.draftEvents, "event", "events") : "",
  ].filter(Boolean).join(" · ");
  const gapParts = gaps ? [
    gaps.members ? `${gaps.members} ${t("without members")}` : "",
    gaps.eras ? `${gaps.eras} ${t("without era")}` : "",
    gaps.links ? `${gaps.links} ${t("links to review")}` : "",
    gaps.pastConfirmed ? `${gaps.pastConfirmed} ${t("past events to close")}` : "",
  ].filter(Boolean).join(" · ") : "";

  const allTasks: Task[] = [
    { icon: "video", tone: "decide", label: "New videos from the sources", detail: "Classify and import in one click", value: counts.videos, href: "/admin/review?tab=videos", action: "Start review" },
    {
      icon: "news", tone: "decide", label: "News found", value: counts.news + counts.acceptedWithoutDraft, href: "/admin/review?tab=news", action: "Start review",
      detail: counts.acceptedWithoutDraft ? `${counts.acceptedWithoutDraft} ${t("accepted, waiting for the draft")}` : "Accept, reject or generate the draft",
    },
    { icon: "calendar", tone: "decide", label: "Events found but not saved", detail: "Save as draft in one click", value: counts.agenda, href: "/admin/review?tab=agenda", action: "Start review" },
    { icon: "inbox", tone: "fix", label: "Videos unavailable on YouTube", detail: "Removed, private or region-blocked", value: counts.alerts, href: "/admin/review?tab=alerts", action: "Check" },
    { icon: "trophy", tone: "publish", label: "New view milestones", detail: "Ready text for a news item", value: milestones, href: "/admin/milestones", action: "See" },
    { icon: "pulse", tone: "publish", label: "Drafts waiting to be published", detail: draftParts, value: drafts, href: counts.draftVideos ? "/admin/videos?status=draft" : counts.draftNews ? "/admin/news" : "/admin/schedule", action: "Open" },
    { icon: "link", tone: "fix", label: "Gaps in published content", detail: gapParts, value: gaps?.total ?? 0, href: "/admin/gaps", action: "Fix" },
    {
      icon: "translate", tone: "fix", label: "Translations to check", value: translations.reports + translations.failed, href: "/admin/translations", action: "Check",
      detail: [
        translations.reports ? plural(translations.reports, "report from a visitor", "reports from visitors") : "",
        translations.failed ? `${translations.failed} ${t("refused by the checks")}` : "",
      ].filter(Boolean).join(" · "),
    },
    { icon: "download", tone: "publish", label: "Older videos never imported", detail: "From your sources, before the automatic search", value: backlog, href: "/admin/review?tab=videos", action: "See" },
  ];
  const tasks = allTasks.filter((task) => task.value > 0);

  const working = (health ?? []).filter((row) => row.status === "ok").length;
  const broken = (health ?? []).filter((row) => row.status === "alert" || row.status === "failing");
  const alerting = broken.some((row) => row.status === "alert");
  const nextRun = run?.finishedAt ? new Date(Date.parse(run.finishedAt) + SEARCH_EVERY_HOURS * 3600_000) : null;

  const tone = {
    decide: "text-amber-300 bg-amber-400/10",
    publish: "text-purple-300 bg-purple-500/10",
    fix: "text-sky-300 bg-sky-400/10",
  };

  return (
    <>
      <section aria-label={t("Automatic search")} className={`mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border px-4 py-3 text-xs ${
        alerting ? "border-red-500/30 bg-red-500/[0.07]" : "border-white/10 bg-white/[0.02]"
      }`}>
        <span className="flex items-center gap-2 font-bold text-zinc-200">
          <span className={`h-2 w-2 rounded-full ${run ? "bg-emerald-400" : "bg-zinc-500"}`} aria-hidden="true" />
          {t("Automatic search")}
        </span>
        <span className="text-zinc-400">
          {run?.finishedAt ? `${t("Last:")} ${time(run.finishedAt)}` : t("The automatic search has not run yet.")}
          {nextRun ? ` · ${t("Next:")} ${time(nextRun.toISOString())}` : ""}
        </span>
        {health && (
          <Link href="/admin/sources" className={`ml-auto font-bold hover:underline ${broken.length ? (alerting ? "text-red-300" : "text-amber-300") : "text-emerald-300"}`}>
            {broken.length
              ? `${broken.length} ${t(broken.length === 1 ? "source with problems" : "sources with problems")}: ${broken.map((row) => row.name).slice(0, 3).join(", ")}${broken.length > 3 ? "…" : ""} →`
              : `${working} ${t("sources working")} →`}
          </Link>
        )}
      </section>

      <section className="mt-10" aria-labelledby="today-heading">
        <h2 id="today-heading" className="mb-3 text-sm font-bold tracking-widest text-zinc-400">{t("WAITING FOR YOU")}</h2>
        {tasks.length === 0 ? (
          <p className={`${adminPanel} p-5 text-sm text-emerald-300`}>{t("All caught up. Nothing is waiting for you.")}</p>
        ) : (
          <ul className={`${adminPanel} divide-y divide-white/[0.06] overflow-hidden`}>
            {tasks.map((task) => (
              <li key={task.label}>
                <Link href={task.href} className="group flex items-center gap-4 px-4 py-3.5 transition hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-purple-400 sm:px-5">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone[task.tone]}`}><AdminIcon name={task.icon} /></span>
                  <span className="w-10 shrink-0 text-right text-xl font-black tabular-nums text-white">{task.value}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-zinc-100">{t(task.label)}</span>
                    {task.detail && <span className="block truncate text-xs text-zinc-500">{t(task.detail)}</span>}
                  </span>
                  <span className="hidden shrink-0 text-xs font-bold text-zinc-500 transition group-hover:text-white sm:inline">{t(task.action)} →</span>
                  <span className="shrink-0 text-zinc-500 sm:hidden" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
