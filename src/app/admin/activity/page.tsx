import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminActivityLog from "@/components/AdminActivityLog";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { ACTIVITY_DAYS, loadActivity } from "@/lib/admin/activity/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Activity", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ days?: string | string[] }> };

async function ActivityWorkspace({ searchParams }: Props) {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");

  const requested = Number((await searchParams).days);
  const days = ACTIVITY_DAYS.find((value) => value === requested) ?? 7;
  const data = await loadActivity(await createClient(), String(account.claims.sub), days).catch(() => null);
  if (!data) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the activity history. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminActivityLog groups={data.groups} days={days} archiveReady={data.archiveReady} />;
}

export default function Page(props: Props) {
  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="MONSTER ARCHIVE / ACTIVITY"
        title="Activity."
        description="Everything that was created, edited, published or removed in the admin and by the automatic search, newest first. Changes made together are grouped."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <ActivityWorkspace {...props} />
      </Suspense>
    </AdminPage>
  );
}
