import LibraryView from "@/components/account/LibraryView";
import { redirect } from "next/navigation";
import { getSessionClaims } from "@/lib/auth/session";
import { getLibraryFavorites, libraryPageSize } from "@/lib/favorites/data";
import { getLibraryHistory } from "@/lib/history/data";
import { historyHref } from "@/lib/history/model";
import { getLibraryLists } from "@/lib/lists/data";
import { listsHref } from "@/lib/lists/model";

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

  return <LibraryView favorites={favorites} history={history} lists={lists} historyTab={historyTab} listsTab={listsTab} tabPath={tabPath} page={page} />;
}
