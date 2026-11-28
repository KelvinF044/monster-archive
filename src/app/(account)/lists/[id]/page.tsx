import SharedListView from "@/components/account/SharedListView";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getSessionClaims } from "@/lib/auth/session";
import { getSharedList } from "@/lib/lists/data";
import { isListId } from "@/lib/lists/model";

export default async function SharedListPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!isListId(id)) notFound();
  const [list, claims] = await Promise.all([getSharedList(id), getSessionClaims()]);
  if (!list) notFound();

  return <SharedListView list={list} canReport={Boolean(claims)} id={id} />;
}
