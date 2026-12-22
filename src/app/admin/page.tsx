import { redirect } from "next/navigation";
import Link from "next/link";
import { connection } from "next/server";

import AdminDashboardTasks from "@/components/AdminDashboardTasks";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader, AdminSectionTitle, adminButton, adminPanel } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { loadReviewSummary } from "@/lib/admin/review/data";
import { gapCounts, loadGaps } from "@/lib/admin/gaps/data";
import { loadSourceHealth } from "@/lib/admin/sources/health";
import { moderationHref } from "@/lib/moderation/model";
import { translationAlerts } from "@/lib/translations/admin";

const createActions = [
  { href: "/admin/videos/new", label: "Video" },
  { href: "/admin/news", label: "News article" },
  { href: "/admin/schedule", label: "Event" },
];

export default async function AdminDashboard() {
  await connection();
  const account = await getAccount();
  if (!account) redirect("/login?next=admin");
  if (account.role === "member") redirect("/account?status=restricted");
  if (account.role === "moderator") redirect(moderationHref);

  // getAccount already confirmed an active admin; RLS still protects every query.
  const db = await createClient();

  const [published, collections, links, newsPublished, eventsPublished, backlog, tasks, gaps, health, milestones, translations] = await Promise.all([
    db.from("watch_videos").select("id", { count: "exact", head: true }).eq("status", "published"),
    db.from("watch_collections").select("id, title").eq("is_active", true).order("display_order"),
    db.from("watch_video_collections").select("collection_id"),
    db.from("news_articles").select("id", { count: "exact", head: true }).eq("status", "published"),
    db.from("agenda_events").select("id", { count: "exact", head: true }).eq("status", "published"),
    db.from("watch_import_discoveries").select("source_id", { count: "exact", head: true }).eq("status", "seen"),
    loadReviewSummary(db).catch(() => null),
    loadGaps(db).then(gapCounts).catch(() => null),
    loadSourceHealth(db).catch(() => null),
    db.from("watch_video_milestones").select("video_id", { count: "exact", head: true }).eq("status", "new"),
    translationAlerts(db).catch(() => ({ reports: 0, failed: 0 })),
  ]);

  const statsError = published.error || collections.error || links.error || newsPublished.error || eventsPublished.error;
  const perCollection = new Map<string, number>();
  for (const row of links.data ?? []) {
    perCollection.set(row.collection_id as string, (perCollection.get(row.collection_id as string) ?? 0) + 1);
  }
  const collectionRows = (collections.data ?? []).map((collection) => ({
    id: collection.id as string,
    title: collection.title as string,
    count: perCollection.get(collection.id as string) ?? 0,
  }));
  const largest = Math.max(1, ...collectionRows.map((row) => row.count));

  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="MONSTER ARCHIVE / ADMIN"
        title="Dashboard."
        description="What needs your attention today and how the archive is doing."
        actions={(
          <>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 p-1">
              <span className="px-2 text-[11px] font-bold text-zinc-500"><AdminText>NEW</AdminText></span>
              {createActions.map((action) => (
                <Link key={action.href} href={action.href} className="rounded-md px-2.5 py-1.5 text-xs font-bold text-zinc-200 transition hover:bg-white/10 hover:text-white">
                  + <AdminText>{action.label}</AdminText>
                </Link>
              ))}
            </div>
            <Link href="/admin/review" className={adminButton.primary}>
              <AdminText>Open review →</AdminText>
            </Link>
          </>
        )}
      />

      <AdminDashboardTasks data={tasks} gaps={gaps} backlog={backlog.count ?? 0} milestones={milestones.count ?? 0} translations={translations} health={health} />

      <section className="mt-12" aria-labelledby="archive-overview">
        <AdminSectionTitle id="archive-overview">ARCHIVE OVERVIEW</AdminSectionTitle>
        {statsError ? (
          <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400">
            <AdminText>Unable to load dashboard statistics. Check database permissions.</AdminText>
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[1fr_1.6fr]">
            <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
              {[
                { label: "Published videos", value: published.count ?? 0, href: "/admin/videos?status=published" },
                { label: "Published news", value: newsPublished.count ?? 0, href: "/admin/news" },
                { label: "Published events", value: eventsPublished.count ?? 0, href: "/admin/schedule" },
              ].map((item) => (
                <Link key={item.label} href={item.href} className={`${adminPanel} flex flex-col justify-between p-4 transition hover:border-purple-400/40 lg:flex-row lg:items-center`}>
                  <span className="text-xs font-bold text-zinc-400"><AdminText>{item.label}</AdminText></span>
                  <span className="mt-2 text-2xl font-black lg:mt-0">{item.value}</span>
                </Link>
              ))}
            </div>

            <div className={`${adminPanel} p-5`}>
              <p className="text-xs font-bold text-zinc-400"><AdminText>Videos per collection</AdminText></p>
              <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {collectionRows.map((row) => (
                  <li key={row.id}>
                    <Link href={`/admin/videos?collection=${row.id}`} className="group block focus-visible:outline-2 focus-visible:outline-purple-400">
                      <span className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="truncate text-zinc-300 group-hover:text-white">{row.title}</span>
                        <span className="font-bold tabular-nums text-zinc-200">{row.count}</span>
                      </span>
                      <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
                        <span className="block h-full rounded-full bg-purple-500" style={{ width: `${Math.max(2, (row.count / largest) * 100)}%` }} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </AdminPage>
  );
}
