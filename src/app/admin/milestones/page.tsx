import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminMilestones from "@/components/AdminMilestones";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { loadMilestones } from "@/lib/admin/milestones/data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "View milestones", robots: { index: false, follow: false } };

async function Workspace() {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");
  const data = await loadMilestones(await createClient()).catch(() => null);
  if (!data) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the view milestones. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminMilestones items={data.items} ranking={data.ranking} />;
}

export default function Page() {
  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="MONSTER ARCHIVE / VIEWS"
        title="View milestones."
        description="Every day the YouTube view count of each published video is checked. When a video passes 10M, 50M, 100M, 200M… it shows up here with a ready text for a news item. Nothing is published on its own."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <Workspace />
      </Suspense>
    </AdminPage>
  );
}
