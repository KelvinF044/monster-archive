import SourcesTabs from "@/components/admin-ui/SourcesTabs";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import AdminImportCenter from "@/components/AdminImportCenter";
import { createClient } from "@/lib/supabase/server";
import AdminText from "@/components/AdminText";
import { isImportAiEnabled } from "@/lib/admin/import/gateway";
import { IMPORT_BATCH_LIMIT, uuidPattern, youtubeVideoIdPattern } from "@/lib/admin/import/review";
import { AdminPageHeader } from "@/components/admin-ui";

type SearchParams = { source?: string | string[]; videos?: string | string[] };

const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function AdminImportPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const params = await searchParams;
  const requestedSource = first(params.source);
  const initialSourceId = requestedSource && uuidPattern.test(requestedSource) ? requestedSource : null;
  const initialVideoIds = (first(params.videos) ?? "").split(",")
    .filter((id) => youtubeVideoIdPattern.test(id)).slice(0, IMPORT_BATCH_LIMIT);

  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (claimsError || typeof userId !== "string" || !userId) {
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

  const [sourcesResult, collectionsResult, erasResult, membersResult] =
    await Promise.all([
      supabase
        .from("watch_import_sources")
        .select("id, name, playlist_id, playlist_url, default_collection_id, default_era_id, is_active, last_scanned_at, created_at, source_type, title_filter")
        .order("created_at", { ascending: false }),

      supabase
        .from("watch_collections")
        .select("id, slug, title, category")
        .eq("is_active", true)
        .order("display_order"),

      supabase
        .from("watch_eras")
        .select("id, name, display_order, is_active")
        .order("display_order")
        .order("name"),

      supabase
        .from("members")
        .select("id, slug, name")
        .eq("is_active", true)
        .order("display_order"),
    ]);

  const loadError =
    sourcesResult.error ||
    collectionsResult.error ||
    erasResult.error ||
    membersResult.error;

  if (loadError) {
    return (
      <main className="min-h-screen bg-[#08090d] px-4 py-6 text-white sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl rounded-xl border border-red-500/20 bg-red-500/5 p-7">
          <h1 className="text-2xl font-black text-red-400">
            <AdminText>Unable to load Content Import Center.</AdminText>
          </h1>
          <p className="mt-3 text-sm text-zinc-400">{loadError.message}</p>
          <p className="mt-3 text-xs leading-6 text-zinc-500">
            <AdminText>Confirm that migration 202611230005_content_import_center.sql has been applied in Supabase.</AdminText>
          </p>
          <Link href="/admin" className="mt-6 inline-block text-xs font-bold text-purple-300">
            <AdminText>← Back to dashboard</AdminText>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#08090d] px-4 py-6 text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">
        <AdminPageHeader
          eyebrow="MONSTER ARCHIVE / ARCHIVE"
          title="Sources."
          description="Discover videos from public YouTube playlists, avoid duplicates and register reviewed batches as drafts in the archive."
        />
        <SourcesTabs />

        <div>
          <AdminImportCenter
            initialSources={sourcesResult.data ?? []}
            collections={collectionsResult.data ?? []}
            eras={erasResult.data ?? []}
            members={membersResult.data ?? []}
            aiEnabled={isImportAiEnabled()}
            initialSourceId={initialSourceId}
            initialVideoIds={initialVideoIds}
            apiConfigured={Boolean(process.env.YOUTUBE_API_KEY)}
            refreshConfigured={
              Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) &&
              Boolean(process.env.CRON_SECRET)
            }
          />
        </div>
      </div>
    </main>
  );
}
