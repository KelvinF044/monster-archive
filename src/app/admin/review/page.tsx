import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminReviewInbox, { type ReviewTabData } from "@/components/AdminReviewInbox";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import {
  isReviewTab, loadAutomationRun, loadDiscoveredVideos, loadDraftEvents, loadNewsReview, loadReviewCounts, type ReviewTab,
} from "@/lib/admin/review/data";
import { getPlaybackAlerts } from "@/lib/watch/playback-checks";

export const metadata: Metadata = { title: "Review", robots: { index: false, follow: false } };

type SearchParams = { tab?: string | string[]; page?: string | string[] };
type Props = { searchParams: Promise<SearchParams> };

const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

async function loadTab(db: NonNullable<Awaited<ReturnType<typeof requireActiveAdmin>>>["supabase"], tab: ReviewTab, page: number): Promise<ReviewTabData> {
  if (tab === "videos") return { tab, videos: await loadDiscoveredVideos(db) };
  if (tab === "news") return { tab, news: await loadNewsReview(db, page) };
  if (tab === "agenda") return { tab, events: await loadDraftEvents(db) };
  return { tab, alerts: (await getPlaybackAlerts(db)).alerts };
}

async function ReviewWorkspace({ searchParams }: Props) {
  await connection();
  const admin = await requireActiveAdmin();
  if (!admin) redirect("/admin/login");

  const params = await searchParams;
  const requested = one(params.tab);
  const tab: ReviewTab = isReviewTab(requested) ? requested : "videos";
  const page = Math.min(500, Math.max(1, Number.parseInt(one(params.page) ?? "", 10) || 1));

  const loaded = await loadAutomationRun(admin.supabase)
    .then(async (run) => {
      const [counts, data] = await Promise.all([loadReviewCounts(admin.supabase, run), loadTab(admin.supabase, tab, page)]);
      return { run, counts, data };
    })
    .catch(() => null);

  if (!loaded) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the review inbox. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminReviewInbox counts={loaded.counts} run={loaded.run} data={loaded.data} />;
}

export default function Page(props: Props) {
  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="MONSTER ARCHIVE / REVIEW"
        title="Review."
        description="Everything the automatic search found and everything that needs a decision, in one place. Nothing here is published without your confirmation."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <ReviewWorkspace {...props} />
      </Suspense>
    </AdminPage>
  );
}
