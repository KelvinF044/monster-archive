"use client";

import Link from "@/components/SiteLink";
import { useState } from "react";
import { AccountLogout } from "@/components/AccountForm";
import CommunityProfileCard from "@/components/CommunityProfileCard";
import CommunityProfileForm from "@/components/CommunityProfileForm";
import AccountTabs from "@/components/account/AccountTabs";
import AccountOverview from "@/components/account/AccountOverview";
import FirstProfileForm from "@/components/account/FirstProfileForm";
import type { AccountOverview as Overview } from "@/lib/profiles/overview";
import { authMessages } from "@/lib/auth/messages";
import { historyHref } from "@/lib/history/model";
import { listsHref } from "@/lib/lists/model";
import { profileMessages } from "@/lib/profiles/messages";
import type { getAccountStats, getOwnProfile } from "@/lib/profiles/data";
import { useLanguage } from "@/components/LanguageProvider";
import Icon from "@/components/Icon";

const pill = "inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-purple-400";

function ShareProfile({ handle, name }: { handle: string; name: string }) {
  const { t } = useLanguage();
  const copy = profileMessages(t);
  const [result, setResult] = useState<"copied" | "copyFailed">();

  async function share() {
    const url = new URL(`/u/${handle}`, window.location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${name} · MONSTER ARCHIVE`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setResult("copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setResult("copyFailed");
    }
  }

  return (
    <>
      <button type="button" onClick={share} className={pill}><Icon name="share" /> {copy.share}</button>
      {result && <span role="status" className="self-center text-xs text-white/80">{copy[result]}</span>}
    </>
  );
}

function AccountEmail({ email }: { email?: string }) {
  const { t } = useLanguage();
  return (
    <dl className="rounded-2xl border border-white/10 bg-white/[0.035] p-4 text-sm">
      <dt className="font-semibold text-zinc-300">{profileMessages(t).email}</dt>
      <dd className="mt-1 break-all text-zinc-400">{email}</dd>
    </dl>
  );
}

export default function AccountView({ data, stats, overview, startEditing, status, fallbackName, email, canManage }: {
  data: Awaited<ReturnType<typeof getOwnProfile>>;
  stats: Awaited<ReturnType<typeof getAccountStats>>;
  overview: Overview;
  startEditing?: boolean;
  status?: string;
  fallbackName: string; email?: string; canManage: boolean;
}) {
  const { t } = useLanguage();
  const copy = authMessages(t);
  const profileCopy = profileMessages(t);
  const profile = data?.profile ?? null;
  // A new member only chooses the username; the full form is for who already has a profile.
  const [editing, setEditing] = useState(Boolean(profile && startEditing));
  const invited = status === "profile-created" && Boolean(profile);
  const statusText = status === "confirmed"
    ? copy.confirmed
    : status === "password-updated"
      ? copy.passwordUpdated
      : status === "restricted"
        ? copy.restricted
        : status === "profile-saved"
          ? profileCopy.saved
          : invited
            ? profileCopy.created
            : null;

  function customize() {
    setEditing(true);
    // The form opens below the profile card, outside the screen of a phone.
    requestAnimationFrame(() => document.getElementById("edit-profile")?.scrollIntoView());
  }

  const counters = [
    { label: profileCopy.statFavorites, value: stats.favorites, href: "/library" },
    { label: profileCopy.statLists, value: stats.lists, href: listsHref },
    { label: profileCopy.statWatched, value: stats.watched, href: historyHref },
  ].flatMap((stat) => stat.value === null ? [] : [{ ...stat, value: stat.value }]);

  return (
    <main className="community-surface min-h-[calc(100svh-5rem)] text-white">
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
        <h1 className="sr-only">{copy.account}</h1>
        {statusText && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-xl border border-purple-400/30 bg-purple-500/10 px-4 py-3 text-sm text-purple-100">
            <p role="status">{statusText}{invited && !editing && ` ${profileCopy.createdInvite}`}</p>
            {invited && !editing && <button type="button" onClick={customize} className={pill}><Icon name="pencil" /> {profileCopy.customize}</button>}
          </div>
        )}
        {data && !profile ? (
          <>
            <FirstProfileForm name={fallbackName} />
            <AccountTabs active="profile" counts={stats} />
            <CommunityProfileCard profile={null} catalog={data.catalog} fallbackName={fallbackName} heading="h2" stats={counters}
              actions={canManage && <Link href="/admin" prefetch={false} className={pill}>{copy.manage}</Link>} />
            <AccountEmail email={email} />
          </>
        ) : data ? (
          <>
            <CommunityProfileCard
              profile={profile}
              catalog={data.catalog}
              fallbackName={fallbackName}
              heading="h2"
              stats={counters}
              actions={
                <>
                  <button type="button" onClick={() => setEditing((value) => !value)} aria-expanded={editing} aria-controls="edit-profile"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold text-black hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400">
                    <Icon name="pencil" /> {editing ? profileCopy.closeEdit : profileCopy.editProfile}
                  </button>
                  {profile?.is_public && <ShareProfile handle={profile.handle} name={profile.display_name} />}
                  {profile?.is_public && <Link href={`/u/${profile.handle}`} prefetch={false} className={pill}>{profileCopy.viewPublic}</Link>}
                  {canManage && <Link href="/admin" prefetch={false} className={pill}>{copy.manage}</Link>}
                </>
              }
            />
            <AccountTabs active="profile" counts={stats} />
            {profile && !profile.is_public && <p className="text-center text-xs text-zinc-400 sm:text-left">{profileCopy.privateHint}</p>}
            {editing && (
              <div id="edit-profile" className="scroll-mt-36 sm:scroll-mt-40">
                <CommunityProfileForm key={JSON.stringify([data.profile, data.sharing])} profile={data.profile} sharing={data.sharing} catalog={data.catalog} fallbackName={fallbackName}>
                  <AccountEmail email={email} />
                </CommunityProfileForm>
              </div>
            )}
            {!editing && <AccountOverview data={overview} hasBias={Boolean(profile?.bias_member_id)} />}
          </>
        ) : (
          <p role="alert" className="rounded-lg border border-red-400/25 bg-red-500/10 p-4 text-sm text-red-200">{profileCopy.unavailable}</p>
        )}
        <div className="flex justify-center border-t border-white/10 pt-6 sm:justify-end">
          <AccountLogout />
        </div>
      </div>
    </main>
  );
}
