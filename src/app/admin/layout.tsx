import type { ReactNode } from "react";

import AdminLocaleProvider from "@/components/AdminLocaleProvider";
import AdminShell from "@/components/AdminShell";
import { getAccount } from "@/lib/auth/session";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";
import { loadReviewSummary, reviewTotal } from "@/lib/admin/review/data";

async function pendingReviewCount() {
  const admin = await requireActiveAdmin();
  if (!admin) return 0;
  // The badge is a convenience: never block the admin area if it fails.
  return loadReviewSummary(admin.supabase).then(({ counts }) => reviewTotal(counts)).catch(() => 0);
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const account = await getAccount();
  // Pages below /admin render translated text (loading states, redirects and
  // the login screen) even before the visitor is confirmed as an admin.
  if (account?.role !== "admin") return <AdminLocaleProvider>{children}</AdminLocaleProvider>;

  // Streamed to the navigation badge so it never delays the page itself.
  return (
    <AdminLocaleProvider>
      <AdminShell reviewCount={pendingReviewCount()}>{children}</AdminShell>
    </AdminLocaleProvider>
  );
}
