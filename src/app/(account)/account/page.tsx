import AccountPrefsRefresh from "@/components/account/AccountPrefsRefresh";
import AccountView from "@/components/account/AccountView";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/auth/session";
import { getAccountStats, getOwnProfile } from "@/lib/profiles/data";
import { getAccountOverview } from "@/lib/profiles/overview";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; edit?: string }>;
}) {
  const [account, { status, edit }] = await Promise.all([getAccount(), searchParams]);
  if (!account) redirect("/login");

  const [data, stats] = await Promise.all([getOwnProfile(account.claims.sub), getAccountStats(account.claims.sub)]);
  const overview = await getAccountOverview(account.claims.sub, data?.profile?.bias_member_id ?? null);
  const name = account.claims.user_metadata?.display_name;
  const fallbackName = typeof name === "string" ? name.trim().slice(0, 40) : "";
  return (
    <>
      <AccountPrefsRefresh status={status} />
      <AccountView key={status ?? ""} data={data} stats={stats} overview={overview} startEditing={edit === "1"} status={status} fallbackName={fallbackName} email={account.claims.email} canManage={account.role !== "member"} />
    </>
  );
}
