import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminReviewInbox from "@/components/AdminReviewInbox";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { isReviewTab, loadReviewWorkspace, type ReviewTab } from "@/lib/admin/review/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Review", robots: { index: false, follow: false } };

type SearchParams = { tab?: string | string[]; page?: string | string[] };
type Props = { searchParams: Promise<SearchParams> };

const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

async function ReviewWorkspace({ searchParams }: Props) {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");

  const params = await searchParams;
  const requested = one(params.tab);
  const tab: ReviewTab = isReviewTab(requested) ? requested : "videos";
  const page = Math.min(500, Math.max(1, Number.parseInt(one(params.page) ?? "", 10) || 1));

  const loaded = await loadReviewWorkspace(await createClient(), page).catch(() => null);
  if (!loaded) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the review inbox. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminReviewInbox initialTab={tab} data={loaded} />;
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
