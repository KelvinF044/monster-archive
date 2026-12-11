import { redirect } from "next/navigation";
import SettingsView from "@/components/account/SettingsView";
import { getAccount } from "@/lib/auth/session";
import { getAccountStats, getOwnProfile, profileAvatarUrl } from "@/lib/profiles/data";

export default async function AccountSettingsPage() {
  const account = await getAccount();
  if (!account) redirect("/login");

  const [own, stats] = await Promise.all([getOwnProfile(account.claims.sub), getAccountStats(account.claims.sub)]);
  const profile = own?.profile ?? null;
  const fallback = account.claims.user_metadata?.display_name;
  return (
    <SettingsView
      identity={{
        name: profile?.display_name || (typeof fallback === "string" ? fallback.trim().slice(0, 40) : "") || "MONSTIEZ",
        handle: profile?.handle ?? null,
        avatarUrl: own ? profileAvatarUrl(profile, own.catalog) : null,
      }}
      stats={stats}
      isPublic={Boolean(profile?.is_public)}
      email={account.claims.email}
      canManage={account.role !== "member"}
    />
  );
}
