import SourcesTabs from "@/components/admin-ui/SourcesTabs";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminSourceHealth from "@/components/AdminSourceHealth";
import AdminText from "@/components/AdminText";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { loadSourceHealth } from "@/lib/admin/sources/health";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Source health", robots: { index: false, follow: false } };

async function HealthWorkspace() {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");

  const rows = await loadSourceHealth(await createClient()).catch(() => null);
  if (!rows) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the source health. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminSourceHealth rows={rows} />;
}

export default function Page() {
  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="MONSTER ARCHIVE / SOURCES"
        title="Sources."
        description="Every source the automatic search reads, from the searches of the last 7 days. A source that keeps failing for 3 days is also flagged on the dashboard and in the daily e-mail."
      />
      <SourcesTabs />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <HealthWorkspace />
      </Suspense>
    </AdminPage>
  );
}
