import OwnedListView from "@/components/account/OwnedListView";
import { notFound, redirect } from "next/navigation";
import { getSessionClaims } from "@/lib/auth/session";
import { libraryPageSize } from "@/lib/favorites/data";
import { getOwnedList } from "@/lib/lists/data";
import { isListId, ownerListHref } from "@/lib/lists/model";

export default async function OwnedListPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; saved?: string }>;
}) {
  const [claims, { id }, query] = await Promise.all([getSessionClaims(), params, searchParams]);
  if (!claims) redirect("/login?next=library");
  if (!isListId(id)) notFound();
  const href = ownerListHref(id);
  const page = Number(query.page ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000) redirect(href);
  const result = await getOwnedList(claims.sub, id, page, libraryPageSize);
  if (!result) notFound();
  if (page > 1 && !result.videos.length) redirect(href);

  return <OwnedListView result={result} href={href} id={id} page={page} pageSize={libraryPageSize} saved={query.saved === "1"} />;
}
