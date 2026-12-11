import AccountPrefsRefresh from "@/components/account/AccountPrefsRefresh";
import AccountView from "@/components/account/AccountView";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/auth/session";
import { getOwnProfile } from "@/lib/profiles/data";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [account, { status }] = await Promise.all([getAccount(), searchParams]);
  if (!account) redirect("/login");

  const data = await getOwnProfile(account.claims.sub);
  const name = account.claims.user_metadata?.display_name;
  const fallbackName = typeof name === "string" ? name.trim().slice(0, 40) : "";
  return (
    <>
      <AccountPrefsRefresh status={status} />
      <AccountView data={data} status={status} fallbackName={fallbackName} email={account.claims.email} canManage={account.role !== "member"} />
    </>
  );
}
