import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminText from "@/components/AdminText";
import AdminVotes from "@/components/AdminVotes";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { VOTE_COLUMNS, toVoteCampaign, type VoteCampaign } from "@/lib/votes/data";

export const metadata: Metadata = { title: "Votes", robots: { index: false, follow: false } };

async function load(): Promise<VoteCampaign[] | null> {
  const db = await createClient();
  const { data, error } = await db.from("vote_campaigns").select(VOTE_COLUMNS).order("closes_at", { ascending: false });
  if (error) return null;
  return (data ?? []).map((row) => toVoteCampaign(row as never));
}

async function Workspace() {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");
  const votes = await load().catch(() => null);
  if (!votes) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the votes. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminVotes initial={votes} now={new Date().toISOString()} />;
}

export default function Page() {
  return (
    <AdminPage>
      <AdminPageHeader
        title="Votes"
        description="Award votes where fans can help BABYMONSTER. Open ones show on the Votes page, on the Home and in the daily reminder. Every vote needs a source link; drafts stay hidden until you publish them. Times are in Korea time (KST), as the awards publish them."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <Workspace />
      </Suspense>
    </AdminPage>
  );
}
