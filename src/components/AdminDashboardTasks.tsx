"use client";

import Link from "next/link";

import { useAdminLocale } from "@/components/AdminLocaleProvider";
import { adminPanel } from "@/components/admin-ui";
import type { AutomationRun, ReviewCounts } from "@/lib/admin/review/data";

type Task = { label: string; hint: string; value: number; href: string };

/** "What to do today": each tile opens the matching review tab. */
export default function AdminDashboardTasks({ data }: { data: { run: AutomationRun | null; counts: ReviewCounts } | null }) {
  const { t, locale } = useAdminLocale();

  if (!data) {
    return (
      <p role="alert" className="mt-10 rounded-lg border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400">
        {t("Unable to load the automatic search results.")}
      </p>
    );
  }

  const { run, counts } = data;
  const drafts = counts.draftVideos + counts.draftNews + counts.draftEvents;
  const tasks: Task[] = [
    { label: "New videos to import", hint: "Found in the YouTube playlists", value: counts.videos, href: "/admin/review?tab=videos" },
    { label: "News to review", hint: "Found in the registered sources", value: counts.news, href: "/admin/review?tab=news" },
    { label: "Accepted news without draft", hint: "Generate the bilingual draft", value: counts.acceptedWithoutDraft, href: "/admin/review?tab=news" },
    { label: "Agenda items found", hint: "Missing from the agenda", value: counts.agenda, href: "/admin/review?tab=agenda" },
    { label: "Video alerts", hint: "Unavailable or restricted on YouTube", value: counts.alerts, href: "/admin/review?tab=alerts" },
    { label: "Unpublished drafts", hint: "Videos, news and events", value: drafts, href: counts.draftVideos ? "/admin/videos?status=draft" : "/admin/review?tab=agenda" },
  ];
  const pending = tasks.some((task) => task.value > 0);
  const lastRun = run?.finishedAt
    ? new Intl.DateTimeFormat(locale === "en" ? "en-US" : "pt-BR", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo" })
        .format(new Date(run.finishedAt))
    : null;

  return (
    <section className="mt-10" aria-labelledby="today-heading">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="today-heading" className="text-sm font-bold tracking-widest text-zinc-400">{t("WHAT TO DO TODAY")}</h2>
        <p className="text-xs text-zinc-400">
          {lastRun ? `${t("Last automatic search:")} ${lastRun}` : t("The automatic search has not run yet.")}
        </p>
      </div>

      {run && run.problems.length > 0 && (
        <p role="status" className="mb-4 rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3 text-xs text-yellow-200">
          {t("Some sources could not be read in the last search:")} {run.problems.join(", ")}
        </p>
      )}

      {!pending && (
        <p className={`${adminPanel} mb-4 p-4 text-sm text-emerald-300`}>{t("All caught up. Nothing is waiting for you.")}</p>
      )}

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tasks.map((task) => {
          const active = task.value > 0;
          return (
            <li key={task.label}>
              <Link
                href={task.href}
                className={`flex h-full items-center gap-4 rounded-xl border p-4 transition focus-visible:outline-2 focus-visible:outline-purple-400 ${
                  active
                    ? "border-amber-400/30 bg-amber-400/[0.06] hover:border-amber-300/60"
                    : "border-white/10 bg-white/[0.02] hover:border-white/20"
                }`}
              >
                <span className={`min-w-12 text-3xl font-black ${active ? "text-amber-300" : "text-zinc-500"}`}>{task.value}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{t(task.label)}</span>
                  <span className="block text-xs text-zinc-400">{t(task.hint)}</span>
                </span>
                <span aria-hidden="true" className="text-zinc-500">→</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
