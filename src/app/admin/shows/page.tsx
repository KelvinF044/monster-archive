import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminShowGuides from "@/components/AdminShowGuides";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { GUIDE_COLUMNS, toShowGuide } from "@/lib/shows/data";
import type { ShowGuide } from "@/lib/shows/model";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Show guides", robots: { index: false, follow: false } };

async function load(): Promise<ShowGuide[] | null> {
  const db = await createClient();
  const { data, error } = await db.from("show_guides").select(GUIDE_COLUMNS).order("created_at", { ascending: false });
  if (error) return null;
  return (data ?? []).map((row) => toShowGuide(row as never));
}

async function Workspace() {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");
  const guides = await load().catch(() => null);
  if (!guides) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the show guides. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminShowGuides initial={guides} />;
}

export default function Page() {
  return (
    <AdminPage>
      <AdminPageHeader
        title="Show guides"
        description="One page per show with times, address, rules and what to bring. Edit the texts here, and add the setlist after each night. The guide shows on the agenda, on the pages of its shows and, in the month of the show, on the Home."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <Workspace />
      </Suspense>
    </AdminPage>
  );
}
