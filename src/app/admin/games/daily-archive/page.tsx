import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminDailyArchive from "@/components/AdminDailyArchive";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getArchiveDay } from "@/app/games/daily-archive/clock";
import { ensureCatalog } from "@/app/games/daily-archive/round";
import { addDays, readerKeyHash, type RoundDraft } from "@/app/games/daily-archive/schedule";
import { getAccount } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Daily Archive", robots: { index: false, follow: false } };

async function Workspace() {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");

  const today = getArchiveDay();
  const db = await createClient();
  const [catalog, rounds] = await Promise.all([
    ensureCatalog(),
    db.from("daily_archive_rounds")
      .select("play_date, video_slug, hints_pt_br, hints_en")
      .gte("play_date", addDays(today, -7))
      .lte("play_date", addDays(today, 29))
      .order("play_date"),
  ]);

  if (rounds.error) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the game schedule. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }

  return (
    <AdminDailyArchive
      today={today}
      days={Array.from({ length: 37 }, (_, index) => addDays(today, index - 7))}
      rounds={(rounds.data ?? []) as RoundDraft[]}
      videos={catalog.map(({ slug, title, format, era, year, youtubeId }) => ({ slug, title, format, era, year, youtubeId }))}
      keyConfigured={Boolean(readerKeyHash())}
    />
  );
}

export default function Page() {
  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="MONSTER ARCHIVE / DAILY ARCHIVE"
        title="Daily Archive schedule."
        description="The video and clues of each day. Empty days are filled automatically every night with a published MV or performance not used in the last 60 days; you can swap any future day."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <Workspace />
      </Suspense>
    </AdminPage>
  );
}
