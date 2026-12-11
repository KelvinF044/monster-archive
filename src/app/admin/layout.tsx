import type { ReactNode } from "react";

import AdminLocaleProvider from "@/components/AdminLocaleProvider";
import AdminShell from "@/components/AdminShell";
import { getAccount } from "@/lib/auth/session";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const account = await getAccount();
  // Pages below /admin render translated text (loading states, redirects and
  // the login screen) even before the visitor is confirmed as an admin.
  if (account?.role !== "admin") return <AdminLocaleProvider>{children}</AdminLocaleProvider>;

  return (
    <AdminLocaleProvider>
      <AdminShell>{children}</AdminShell>
    </AdminLocaleProvider>
  );
}
