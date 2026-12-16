import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminText from "@/components/AdminText";
import AdminTrophies from "@/components/AdminTrophies";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { TROPHY_COLUMNS, toTrophy, type Trophy } from "@/lib/trophies/data";

export const metadata: Metadata = { title: "Trophies", robots: { index: false, follow: false } };

async function load(): Promise<Trophy[] | null> {
  const db = await createClient();
  const { data, error } = await db.from("trophies").select(TROPHY_COLUMNS)
    .order("year", { ascending: false }).order("award_date", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false });
  if (error) return null;
  return (data ?? []).map((row) => toTrophy(row as never));
}

async function Workspace() {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");
  const trophies = await load().catch(() => null);
  if (!trophies) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the trophies. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminTrophies initial={trophies} />;
}

export default function Page() {
  return (
    <AdminPage>
      <AdminPageHeader
        title="Trophies"
        description="Music show wins, awards and certifications shown in Status > Trophy Room. Every trophy needs a source link. Drafts stay hidden until you publish them."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <Workspace />
      </Suspense>
    </AdminPage>
  );
}
