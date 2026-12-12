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

const quickActions = [
  { href: "/admin/videos/new", label: "Add New Video" },
  { href: "/admin/import", label: "Import from YouTube" },
  { href: "/admin/news", label: "Write news" },
  { href: "/admin/schedule", label: "Add event" },
  { href: "/admin/visual", label: "Change website images" },
];

export default async function AdminDashboard() {
  await connection();
  const account = await getAccount();
  if (!account) redirect("/login?next=admin");
  if (account.role === "member") redirect("/account?status=restricted");
  if (account.role === "moderator") redirect(moderationHref);

  // getAccount already confirmed an active admin; RLS still protects every query.
  const db = await createClient();

  const [published, collections, links, newsPublished, eventsPublished, recent, tasks, gaps, health] = await Promise.all([
    db.from("watch_videos").select("id", { count: "exact", head: true }).eq("status", "published"),
    db.from("watch_collections").select("id, title").eq("is_active", true).order("display_order"),
    db.from("watch_video_collections").select("collection_id"),
    db.from("news_articles").select("id", { count: "exact", head: true }).eq("status", "published"),
    db.from("agenda_events").select("id", { count: "exact", head: true }).eq("status", "published"),
    db.from("watch_videos").select("id, title, status, published_at").order("created_at", { ascending: false }).limit(5),
    loadReviewSummary(db).catch(() => null),
    loadGaps(db).then(gapCounts).catch(() => null),
    loadSourceHealth(db).catch(() => null),
  ]);
  const brokenSources = (health ?? []).filter((row) => row.status === "alert");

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
          <Link href="/admin/review" className={adminButton.primary}>
            <AdminText>OPEN REVIEW →</AdminText>
          </Link>
        )}
      />

      {brokenSources.length > 0 && (
        <Link
          href="/admin/sources"
          role="alert"
          className="mt-8 block rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200 transition hover:border-red-400/60"
        >
          <span className="block font-bold"><AdminText>Sources failing for 3+ days</AdminText>: {brokenSources.map((row) => row.name).join(", ")}</span>
          <span className="mt-1 block text-xs text-red-300/80"><AdminText>Open Source health →</AdminText></span>
        </Link>
      )}

      <AdminDashboardTasks data={tasks} />

      {gaps && gaps.total > 0 && (
        <section className="mt-12" aria-labelledby="content-gaps">
          <AdminSectionTitle id="content-gaps">GAPS IN PUBLISHED CONTENT</AdminSectionTitle>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: "Links to review", value: gaps.links, tab: "links" },
              { label: "Without members", value: gaps.members, tab: "members" },
              { label: "Without era", value: gaps.eras, tab: "eras" },
              { label: "Past events to close", value: gaps.pastConfirmed, tab: "status" },
            ].map((item) => (
              <Link key={item.tab} href={`/admin/gaps?tab=${item.tab}`} className={`${adminPanel} block p-4 transition hover:border-purple-400/40`}>
                <span className="block text-xs font-bold text-zinc-400"><AdminText>{item.label}</AdminText></span>
                <span className={`mt-2 block text-2xl font-black ${item.value ? "text-white" : "text-zinc-500"}`}>{item.value}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12" aria-labelledby="quick-actions">
        <AdminSectionTitle id="quick-actions">QUICK ACTIONS</AdminSectionTitle>
        <div className="flex flex-wrap gap-3">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href} className={adminButton.secondary}>
              <AdminText>{action.label}</AdminText>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12" aria-labelledby="archive-overview">
        <AdminSectionTitle id="archive-overview">ARCHIVE OVERVIEW</AdminSectionTitle>
        {statsError ? (
          <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400">
            <AdminText>Unable to load dashboard statistics. Check database permissions.</AdminText>
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
              {[
                { label: "PUBLISHED VIDEOS", value: published.count ?? 0, href: "/admin/videos?status=published" },
                { label: "PUBLISHED NEWS", value: newsPublished.count ?? 0, href: "/admin/news" },
                { label: "PUBLISHED EVENTS", value: eventsPublished.count ?? 0, href: "/admin/schedule" },
              ].map((item) => (
                <Link key={item.label} href={item.href} className={`${adminPanel} block p-4 transition hover:border-purple-400/40 sm:p-5`}>
                  <span className="block text-[10px] font-bold tracking-widest text-zinc-400 sm:text-xs"><AdminText>{item.label}</AdminText></span>
                  <span className="mt-2 block text-2xl font-black sm:text-3xl">{item.value}</span>
                </Link>
              ))}
            </div>

            <div className={`${adminPanel} p-5`}>
              <p className="text-xs font-bold tracking-widest text-zinc-400"><AdminText>VIDEOS PER COLLECTION</AdminText></p>
              <ul className="mt-4 space-y-3">
                {collectionRows.map((row) => (
                  <li key={row.id}>
                    <Link href={`/admin/videos?collection=${row.id}`} className="group block focus-visible:outline-2 focus-visible:outline-purple-400">
                      <span className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-zinc-200 group-hover:text-white">{row.title}</span>
                        <span className={`font-bold ${row.count < 5 ? "text-amber-300" : "text-zinc-300"}`}>{row.count}</span>
                      </span>
                      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
                        <span
                          className={`block h-full rounded-full ${row.count < 5 ? "bg-amber-400" : "bg-purple-500"}`}
                          style={{ width: `${Math.max(2, (row.count / largest) * 100)}%` }}
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-zinc-400"><AdminText>Collections in yellow have fewer than 5 videos.</AdminText></p>
            </div>
          </div>
        )}
      </section>

      <section className="mt-12" aria-labelledby="recent-videos">
        <AdminSectionTitle id="recent-videos">RECENTLY REGISTERED VIDEOS</AdminSectionTitle>
        <div className={`${adminPanel} overflow-hidden`}>
          {recent.error ? (
            <p className="p-5 text-sm text-red-400"><AdminText>Unable to load recent videos.</AdminText></p>
          ) : recent.data?.length ? (
            <ul className="divide-y divide-white/10">
              {recent.data.map((video) => (
                <li key={video.id}>
                  <Link
                    href={`/admin/videos/${video.id}/edit`}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 transition hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-purple-400 sm:p-5"
                  >
                    <span className="min-w-0">
                      <span className="block font-bold">{video.title}</span>
                      <span className="mt-1 block text-xs text-zinc-400">
                        {video.published_at || <AdminText>Date not registered</AdminText>}
                      </span>
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                        video.status === "published"
                          ? "bg-green-500/10 text-green-400"
                          : video.status === "draft"
                            ? "bg-yellow-500/10 text-yellow-400"
                            : "bg-zinc-500/10 text-zinc-400"
                      }`}
                    >
                      {video.status === "published" ? <AdminText>Published</AdminText> : video.status === "draft" ? <AdminText>Draft</AdminText> : video.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-zinc-400"><AdminText>No videos registered yet.</AdminText></p>
          )}
        </div>
      </section>

      <footer className="mt-16 border-t border-white/10 pt-7 text-xs text-zinc-500">
        <AdminText>MONSTER ARCHIVE ADMIN · Restricted access</AdminText>
      </footer>
    </AdminPage>
  );
}
