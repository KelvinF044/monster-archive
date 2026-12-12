import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminCharts, { type AdminChartsData } from "@/components/AdminCharts";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Charts", robots: { index: false, follow: false } };

async function load(): Promise<AdminChartsData | null> {
  const db = await createClient();
  const [albums, tracks, eras, latest, runs, youtube] = await Promise.all([
    db.from("spotify_albums").select("spotify_id, title, era_id, is_hidden").order("display_order", { ascending: true, nullsFirst: false }),
    db.from("spotify_tracks").select("spotify_id, title, album_id, album_status, is_hidden").order("title"),
    db.from("watch_eras").select("id, name, slug").eq("is_active", true).order("display_order"),
    db.from("spotify_daily_streams").select("data_date, fetched_at").eq("item_type", "artist").order("data_date", { ascending: false }).limit(1),
    db.from("automation_runs").select("finished_at, summary").eq("job", "spotify_charts").order("started_at", { ascending: false }).limit(10),
    db.from("youtube_channel_daily").select("snapshot_date, subscriber_count").order("snapshot_date", { ascending: false }).limit(1),
  ]);
  if (albums.error || tracks.error || eras.error) return null;
  const latestRow = (latest.data ?? [])[0] as { data_date: string; fetched_at: string } | undefined;
  return {
    albums: (albums.data ?? []).map((row) => ({ id: row.spotify_id, title: row.title, eraId: row.era_id, hidden: row.is_hidden })),
    tracks: (tracks.data ?? []).map((row) => ({ id: row.spotify_id, title: row.title, albumId: row.album_id, status: row.album_status, hidden: row.is_hidden })),
    eras: (eras.data ?? []).map((row) => ({ id: row.id, name: row.name })),
    dataDate: latestRow?.data_date ?? null,
    fetchedAt: latestRow?.fetched_at ?? null,
    runs: ((runs.data ?? []) as { finished_at: string | null; summary: { status?: string; error?: string | null; dataDate?: string | null } }[])
      .map((run) => ({ at: run.finished_at, status: run.summary?.status ?? "?", error: run.summary?.error ?? null, dataDate: run.summary?.dataDate ?? null })),
    youtubeSince: ((youtube.data ?? [])[0] as { snapshot_date: string } | undefined)?.snapshot_date ?? null,
  };
}

async function Workspace() {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");
  const data = await load().catch(() => null);
  if (!data) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the charts data. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminCharts data={data} />;
}

export default function Page() {
  return (
    <AdminPage>
      <AdminPageHeader
        title="Charts"
        description="Spotify numbers come from kworb.net once a day (from 9h, trying again every 30 minutes until kworb shows a new day). Here you confirm which album each song belongs to, choose the era color of each album and hide anything that should not appear on Status > Charts."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <Workspace />
      </Suspense>
    </AdminPage>
  );
}
