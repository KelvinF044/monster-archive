import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import AdminEraManager from "@/components/AdminEraManager";
import { createClient } from "@/lib/supabase/server";
import AdminText from "@/components/AdminText";
import { AdminPageHeader, adminButton } from "@/components/admin-ui";

export default async function AdminErasPage({ searchParams }: { searchParams: Promise<{ new?: string | string[] }> }) {
  await connection();

  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    redirect("/admin/login");
  }

  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .eq("is_active", true)
    .maybeSingle();

  if (!admin) {
    redirect("/admin/login?access=denied");
  }

  const [eraResult, releaseResult] = await Promise.all([
    supabase
      .from("watch_eras")
      .select("id, name, slug, display_order, is_active, release_id")
      .order("display_order")
      .order("name"),
    supabase.from("watch_releases").select("id, name").order("name"),
  ]);
  const erasError = eraResult.error ?? releaseResult.error;

  if (erasError) {
    return (
      <main className="min-h-screen bg-[#08090d] px-4 py-10 text-white sm:px-6 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/admin"
            className="text-xs font-bold text-zinc-500 transition hover:text-white"
          >
            <AdminText>← BACK TO DASHBOARD</AdminText>
          </Link>

          <div className="mt-10 rounded-xl border border-red-500/20 bg-red-500/10 p-6">
            <h1 className="text-2xl font-black text-red-400">
              <AdminText>Unable to load the era catalog.</AdminText>
            </h1>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              {erasError.message}
            </p>
            <p className="mt-3 text-xs leading-6 text-zinc-500">
              <AdminText>Confirm that migration 20261128140003_watch_campaigns_and_member_archives.sql has been applied in Supabase.</AdminText>
            </p>
          </div>
        </div>
      </main>
    );
  }

  const requested = (await searchParams).new;
  const suggested = (Array.isArray(requested) ? requested[0] : requested)?.trim().slice(0, 60) || undefined;

  const eras = await Promise.all(
    (eraResult.data ?? []).map(async (era) => {
      const { count, error } = await supabase
        .from("watch_videos")
        .select("id", { count: "exact", head: true })
        .eq("era_id", era.id);

      return {
        ...era,
        video_count: error ? null : count ?? 0,
      };
    })
  );

  return (
    <main className="min-h-screen bg-[#08090d] px-4 py-10 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <AdminPageHeader
          eyebrow="MONSTER ARCHIVE / ARCHIVE"
          title="Era management."
          description="Maintain the central era catalog used to organize BABYMONSTER videos."
          actions={(
            <Link href="/admin/videos" className={adminButton.secondary}>
              <AdminText>MANAGE VIDEOS →</AdminText>
            </Link>
          )}
        />

        <div className="mt-10">
          <AdminEraManager initialEras={eras} initialReleases={releaseResult.data ?? []} suggestedName={suggested} />
        </div>

        <footer className="mt-16 border-t border-white/10 pt-7 text-xs text-zinc-500">
          <AdminText>MONSTER ARCHIVE ADMIN · Restricted access</AdminText>
        </footer>
      </div>
    </main>
  );
}
