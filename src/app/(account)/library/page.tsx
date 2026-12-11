import LibraryView from "@/components/account/LibraryView";
import { redirect } from "next/navigation";
import { getSessionClaims } from "@/lib/auth/session";
import { getLibraryFavorites, libraryPageSize } from "@/lib/favorites/data";
import { getLibraryHistory } from "@/lib/history/data";
import { historyHref } from "@/lib/history/model";
import { getLibraryLists } from "@/lib/lists/data";
import { listsHref } from "@/lib/lists/model";
import { getAccountStats, getOwnProfile, profileAvatarUrl } from "@/lib/profiles/data";

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ page?: string; tab?: string }> }) {
  const [claims, params] = await Promise.all([getSessionClaims(), searchParams]);
  if (!claims) redirect("/login?next=library");

  const historyTab = params.tab === "history";
  const listsTab = params.tab === "lists";
  const tabPath = listsTab ? listsHref : historyTab ? historyHref : "/library";
  const page = Number(params.page ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000) redirect(tabPath);

  const history = historyTab ? await getLibraryHistory(claims.sub, page) : null;
  const favorites = historyTab || listsTab ? null : await getLibraryFavorites(claims.sub, page);
  const lists = listsTab ? await getLibraryLists(claims.sub, page, libraryPageSize) : null;
  const list = lists ?? history ?? favorites;
  if (list && page > 1 && list.cards.length === 0) redirect(tabPath);

  const [own, stats] = await Promise.all([getOwnProfile(claims.sub), getAccountStats(claims.sub)]);
  const profile = own?.profile ?? null;
  const fallback = typeof claims.user_metadata?.display_name === "string" ? claims.user_metadata.display_name.trim().slice(0, 40) : "";
  const identity = {
    name: profile?.display_name || fallback || "MONSTIEZ",
    handle: profile?.handle ?? null,
    avatarUrl: own ? profileAvatarUrl(profile, own.catalog) : null,
  };

  return <LibraryView identity={identity} stats={stats} favorites={favorites} history={history} lists={lists} historyTab={historyTab} listsTab={listsTab} tabPath={tabPath} page={page} />;
}
