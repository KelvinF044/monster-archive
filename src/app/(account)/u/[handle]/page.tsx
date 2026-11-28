import PublicProfileView from "@/components/account/PublicProfileView";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getSessionClaims } from "@/lib/auth/session";
import { getPublicProfile } from "@/lib/profiles/data";
import { validHandle } from "@/lib/profiles/model";

export default async function PublicProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  await connection();
  const { handle } = await params;
  if (!validHandle(handle)) notFound();

  const [result, claims] = await Promise.all([getPublicProfile(handle), getSessionClaims()]);
  if (!result) notFound();

  return <PublicProfileView result={result} canReport={Boolean(claims)} handle={handle} />;
}
