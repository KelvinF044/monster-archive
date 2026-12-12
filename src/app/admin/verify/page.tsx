import { redirect } from "next/navigation";
import { connection } from "next/server";

import AdminTwoStepVerification from "@/components/AdminTwoStepVerification";
import { getSessionClaims } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/** Only Admin paths are accepted as the destination after verification. */
function safeAdminPath(value: string | undefined) {
  if (!value || !value.startsWith("/admin") || value.startsWith("//") || value.includes("\\")) return "/admin";
  if (value.startsWith("/admin/verify")) return "/admin";
  return value;
}

export default async function AdminVerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  await connection();
  const { next } = await searchParams;
  const destination = safeAdminPath(next);

  if (!await getSessionClaims()) redirect("/login?next=admin");

  const supabase = await createClient();
  const { data: pending, error } = await supabase.rpc("admin_mfa_pending");
  // Already verified (or not an admin): the Admin pages decide what to show.
  if (error || pending !== true) redirect(destination);

  return <AdminTwoStepVerification next={destination} />;
}
