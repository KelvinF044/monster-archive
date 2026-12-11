import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminGapsPanel from "@/components/AdminGapsPanel";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { isGapTab, type GapTab } from "@/lib/admin/gaps/constants";
import { gapCounts, loadGaps } from "@/lib/admin/gaps/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Gaps and links", robots: { index: false, follow: false } };

type SearchParams = { tab?: string | string[] };
type Props = { searchParams: Promise<SearchParams> };

const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

async function GapsWorkspace({ searchParams }: Props) {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");

  const requested = one((await searchParams).tab);
  const tab: GapTab = isGapTab(requested) ? requested : "links";
  const data = await loadGaps(await createClient()).catch(() => null);
  if (!data) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the gaps panel. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminGapsPanel data={data} counts={gapCounts(data)} initialTab={tab} />;
}

export default function Page(props: Props) {
  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="MONSTER ARCHIVE / GAPS AND LINKS"
        title="Gaps and links."
        description="What is missing in published content: videos and news to connect to the agenda, members, eras and past events. Every change here needs your click."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <GapsWorkspace {...props} />
      </Suspense>
    </AdminPage>
  );
}
