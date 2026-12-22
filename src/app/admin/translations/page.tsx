import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import AdminText from "@/components/AdminText";
import AdminTranslations from "@/components/AdminTranslations";
import { AdminPage, AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { loadTranslations } from "@/lib/translations/admin";

export const metadata: Metadata = { title: "Translations", robots: { index: false, follow: false } };

async function Workspace() {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login");
  const view = await loadTranslations(await createClient(), "reports", null).catch(() => null);
  if (!view) {
    return (
      <p role="alert" className="mt-8 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
        <AdminText>Unable to load the translations. Refresh the page or check the database connection.</AdminText>
      </p>
    );
  }
  return <AdminTranslations initial={view} />;
}

export default function Page() {
  return (
    <AdminPage>
      <AdminPageHeader
        title="Translations"
        description="Korean and Japanese (beta) texts of news, events, trophies and votes. They are translated by themselves after you publish; each one passes automatic checks of names, numbers and dates, and English shows while there is no translation. Here you see what visitors reported and can correct, redo or mark a translation as reviewed."
      />
      <Suspense fallback={<p className="mt-8 text-sm text-zinc-400"><AdminText>Loading...</AdminText></p>}>
        <Workspace />
      </Suspense>
    </AdminPage>
  );
}
