import AccountPrefsRefresh from "@/components/account/AccountPrefsRefresh";
import AccountView from "@/components/account/AccountView";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/auth/session";
import { getAccountStats, getOwnProfile } from "@/lib/profiles/data";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [account, { status }] = await Promise.all([getAccount(), searchParams]);
  if (!account) redirect("/login");

  const [data, stats] = await Promise.all([getOwnProfile(account.claims.sub), getAccountStats(account.claims.sub)]);
  const name = account.claims.user_metadata?.display_name;
  const fallbackName = typeof name === "string" ? name.trim().slice(0, 40) : "";
  return (
    <>
      <AccountPrefsRefresh status={status} />
      <AccountView key={status ?? ""} data={data} stats={stats} status={status} fallbackName={fallbackName} email={account.claims.email} canManage={account.role !== "member"} />
    </>
  );
}
