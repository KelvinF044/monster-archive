import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import AdminText from "@/components/AdminText";
import AdminLocalizedInput from "@/components/AdminLocalizedInput";
import AdminVideoBulkList from "@/components/AdminVideoBulkList";
import { AdminPageHeader, adminButton } from "@/components/admin-ui";

type SearchParams = {
  q?: string | string[];
  status?: string | string[];
  era?: string | string[];
  collection?: string | string[];
  members?: string | string[];
  size?: string | string[];
  page?: string | string[];
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

const PAGE_SIZES = [20, 50, 100] as const;

function getParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

function buildPageUrl(
  page: number,
  filters: {
    q: string;
    status: string;
    era: string;
    collection: string;
    members: string;
    size: number;
  }
) {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.era) params.set("era", filters.era);
  if (filters.collection) {
    params.set("collection", filters.collection);
  }
  if (filters.members) params.set("members", filters.members);
  if (filters.size !== PAGE_SIZES[0]) params.set("size", String(filters.size));

  params.set("page", String(page));

  return `/admin/videos?${params.toString()}`;
}

function AdminVideosLoading() {
  return (
    <main className="min-h-screen bg-[#08090d] px-4 py-10 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-4 w-48 rounded bg-purple-400/20" />
        <div className="mt-5 h-12 w-72 rounded bg-white/10" />

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 rounded-xl border border-white/10 bg-white/[0.03]"
            />
          ))}
        </div>

        <div className="mt-10 h-64 rounded-xl border border-white/10 bg-white/[0.03]" />
      </div>
    </main>
  );
}

export default function AdminVideosPage({
  searchParams,
}: PageProps) {
  return (
    <Suspense fallback={<AdminVideosLoading />}>
      <AdminVideosContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminVideosContent({
  searchParams,
}: PageProps) {
  await connection();

  const supabase = await createClient();

  const params = await searchParams;

  // --------------------------------------------------
  // AUTHENTICATION
  // --------------------------------------------------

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

  // --------------------------------------------------
  // FILTER PARAMETERS
  // --------------------------------------------------

  const searchText = getParam(params.q).trim().slice(0, 100);

  const requestedStatus = getParam(params.status);

  const statusFilter =
    requestedStatus === "published" ||
    requestedStatus === "draft"
      ? requestedStatus
      : "";

  const eraFilter = getParam(params.era).trim();

  const requestedCollection = getParam(params.collection);

  const requestedSize = Number.parseInt(getParam(params.size), 10);
  const PAGE_SIZE: number = PAGE_SIZES.find((size) => size === requestedSize) ?? PAGE_SIZES[0];
  const requestedMembers = getParam(params.members).trim();

  const requestedPage = Math.max(
    1,
    Number.parseInt(getParam(params.page) || "1", 10) || 1
  );

  // Remove characters that could interfere with PostgREST OR syntax.
  const safeSearch = searchText
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  // --------------------------------------------------
  // LOAD FILTER OPTIONS AND STATISTICS
  // --------------------------------------------------

  const [
    collectionsResult,
    erasResult,
    totalResult,
    publishedResult,
    draftsResult,
    membersResult,
  ] = await Promise.all([
    supabase
      .from("watch_collections")
      .select("id, slug, title, category")
      .eq("is_active", true)
      .order("display_order"),

    supabase
      .from("watch_eras")
      .select("id, name, slug, display_order, is_active")
      .order("display_order")
      .order("name"),

    supabase
      .from("watch_videos")
      .select("id", {
        count: "exact",
        head: true,
      }),

    supabase
      .from("watch_videos")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "published"),

    supabase
      .from("watch_videos")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "draft"),

    supabase
      .from("members")
      .select("id, name")
      .eq("is_active", true)
      .order("display_order"),
  ]);
  const members = membersResult.data ?? [];
  const memberFilter =
    requestedMembers === "none" || members.some((member) => member.id === requestedMembers)
      ? requestedMembers
      : "";

  const collections = collectionsResult.data ?? [];

  const eras = erasResult.data ?? [];
  const selectedEra = eras.find(
    (item) =>
      item.id === eraFilter ||
      item.name.toLocaleUpperCase("en-US") ===
        eraFilter.toLocaleUpperCase("en-US")
  );
  const eraFilterId = selectedEra?.id ?? "";

  const selectedCollection = collections.find(
    (item) => item.id === requestedCollection
  );

  const collectionFilter = selectedCollection?.id ?? "";

  const total = totalResult.count ?? 0;
  const published = publishedResult.count ?? 0;
  const drafts = draftsResult.count ?? 0;

  // --------------------------------------------------
  // COLLECTION FILTER
  // --------------------------------------------------

  let collectionVideoIds: string[] | null = null;
  let relationErrorMessage = "";

  if (collectionFilter) {
    const { data: relations, error: relationsError } =
      await supabase
        .from("watch_video_collections")
        .select("video_id")
        .eq("collection_id", collectionFilter)
        .limit(10000);

    if (relationsError) {
      relationErrorMessage = relationsError.message;
      collectionVideoIds = [];
    } else {
      collectionVideoIds = Array.from(
        new Set((relations ?? []).map((item) => item.video_id))
      );
    }
  }

  // Member filter: one member, or videos that have no member yet.
  let memberVideoIds: string[] | null = null;
  let excludedVideoIds: string[] | null = null;

  if (memberFilter && !relationErrorMessage) {
    let memberQuery = supabase.from("watch_video_members").select("video_id").limit(20000);
    if (memberFilter !== "none") memberQuery = memberQuery.eq("member_id", memberFilter);
    const { data: memberRows, error: memberError } = await memberQuery;
    if (memberError) {
      relationErrorMessage = memberError.message;
    } else {
      const ids = Array.from(new Set((memberRows ?? []).map((item) => item.video_id as string)));
      if (memberFilter === "none") excludedVideoIds = ids;
      else memberVideoIds = ids;
    }
  }

  // --------------------------------------------------
  // VIDEO QUERY
  // --------------------------------------------------

  let videos: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
    published_at: string | null;
    source_name: string;
    source_url: string;
    created_at: string;
    era: string | null;
    era_id: string | null;
  }> = [];

  let filteredCount = 0;
  let listError = relationErrorMessage;

  const filters = {
    q: searchText,
    status: statusFilter,
    era: eraFilterId,
    collection: collectionFilter,
    members: memberFilter,
    size: PAGE_SIZE,
  };

  if (!listError) {
    if (
      (collectionVideoIds === null || collectionVideoIds.length > 0) &&
      (memberVideoIds === null || memberVideoIds.length > 0)
    ) {
      let videoQuery = supabase
        .from("watch_videos")
        .select(
          `
            id,
            slug,
            title,
            status,
            published_at,
            source_name,
            source_url,
            created_at,
            era,
            era_id
          `,
          { count: "exact" }
        )
        .order("created_at", { ascending: false });

      if (statusFilter) {
        videoQuery = videoQuery.eq("status", statusFilter);
      }

      if (eraFilterId) {
        videoQuery = videoQuery.eq("era_id", eraFilterId);
      }

      if (safeSearch) {
        videoQuery = videoQuery.or(
          [
            `title.ilike.%${safeSearch}%`,
            `era.ilike.%${safeSearch}%`,
            `source_name.ilike.%${safeSearch}%`,
            `slug.ilike.%${safeSearch}%`,
          ].join(",")
        );
      }

      if (collectionVideoIds !== null) {
        videoQuery = videoQuery.in("id", collectionVideoIds);
      }

      if (memberVideoIds !== null) {
        videoQuery = videoQuery.in("id", memberVideoIds);
      }

      if (excludedVideoIds !== null && excludedVideoIds.length > 0) {
        videoQuery = videoQuery.not("id", "in", `(${excludedVideoIds.join(",")})`);
      }

      const { data, error, count } = await videoQuery
        .range(
          (requestedPage - 1) * PAGE_SIZE,
          requestedPage * PAGE_SIZE - 1
        );

      if (error) {
        listError = error.message;
      } else {
        videos = data ?? [];
        filteredCount = count ?? 0;
      }
    }
  }

  // Collections and members of the videos on this page, shown in the list
  // and used by the bulk actions.
  const pageIds = videos.map((video) => video.id);
  const [pageCollections, pageMembers] = pageIds.length
    ? await Promise.all([
        supabase.from("watch_video_collections").select("video_id, collection_id").in("video_id", pageIds),
        supabase.from("watch_video_members").select("video_id, member_id").in("video_id", pageIds),
      ])
    : [{ data: [] as { video_id: string; collection_id: string }[] }, { data: [] as { video_id: string; member_id: string }[] }];
  const listVideos = videos.map((video) => ({
    ...video,
    collectionIds: (pageCollections.data ?? []).filter((row) => row.video_id === video.id).map((row) => row.collection_id as string),
    memberIds: (pageMembers.data ?? []).filter((row) => row.video_id === video.id).map((row) => row.member_id as string),
  }));

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCount / PAGE_SIZE)
  );

  // If the user requests a page beyond the result set,
  // the list will remain empty rather than silently changing filters.
  const currentPage = Math.min(requestedPage, totalPages);

  const firstRecord =
    filteredCount === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const lastRecord = Math.min(
    currentPage * PAGE_SIZE,
    filteredCount
  );

  return (
    <main className="min-h-screen bg-[#08090d] px-4 py-10 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">

        <AdminPageHeader
          eyebrow="MONSTER ARCHIVE / ARCHIVE"
          title="Watch Videos."
          description="Manage your audiovisual archive."
          actions={(
            <Link href="/admin/videos/new" className={adminButton.primary}>
              <AdminText>+ ADD NEW VIDEO</AdminText>
            </Link>
          )}
        />

        {/* STATISTICS */}

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            { label: "TOTAL VIDEOS", value: total },
            { label: "PUBLISHED", value: published },
            { label: "DRAFTS", value: drafts },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-6"
            >
              <p className="text-xs font-bold tracking-widest text-zinc-500">
                <AdminText>{item.label}</AdminText>
              </p>

              <p className="mt-4 text-4xl font-black">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        {/* SEARCH AND FILTERS */}

        <section className="mt-12 rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-sm font-bold tracking-widest text-zinc-300">
              <AdminText>SEARCH AND FILTERS</AdminText>
            </h2>

            <p className="mt-2 text-xs leading-6 text-zinc-500">
              <AdminText>Search by video title, era or original source.</AdminText>
            </p>
          </div>

          <form
            method="get"
            action="/admin/videos"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12"
          >
            <div className="sm:col-span-2 lg:col-span-12">
              <label
                htmlFor="video-search"
                className="mb-2 block text-xs font-bold tracking-widest text-zinc-500"
              >
                <AdminText>SEARCH VIDEOS</AdminText>
              </label>

              <AdminLocalizedInput
                id="video-search"
                name="q"
                type="search"
                defaultValue={searchText}
                placeholder="Search by title, era or source..."
                className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-purple-400"
              />
            </div>

            <div className="sm:col-span-1 lg:col-span-3">
              <label
                htmlFor="collection-filter"
                className="mb-2 block text-xs font-bold tracking-widest text-zinc-500"
              >
                <AdminText>COLLECTION</AdminText>
              </label>

              <select
                id="collection-filter"
                name="collection"
                defaultValue={collectionFilter}
                className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-purple-400"
              >
                <option value=""><AdminText>All collections</AdminText></option>

                {collections.map((collection) => (
                  <option
                    key={collection.id}
                    value={collection.id}
                  >
                    {collection.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1 lg:col-span-3">
              <label
                htmlFor="era-filter"
                className="mb-2 block text-xs font-bold tracking-widest text-zinc-500"
              >
                <AdminText>ERA</AdminText>
              </label>

              <select
                id="era-filter"
                name="era"
                defaultValue={eraFilterId}
                className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-purple-400"
              >
                <option value=""><AdminText>All eras</AdminText></option>

                {eras.map((era) => (
                  <option key={era.id} value={era.id}>
                    {era.name}{!era.is_active && <AdminText> (inactive)</AdminText>}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1 lg:col-span-3">
              <label
                htmlFor="status-filter"
                className="mb-2 block text-xs font-bold tracking-widest text-zinc-500"
              >
                <AdminText>STATUS</AdminText>
              </label>

              <select
                id="status-filter"
                name="status"
                defaultValue={statusFilter}
                className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-purple-400"
              >
                <option value=""><AdminText>All statuses</AdminText></option>
                <option value="published"><AdminText>Published</AdminText></option>
                <option value="draft"><AdminText>Draft</AdminText></option>
              </select>
            </div>

            <div className="sm:col-span-1 lg:col-span-3">
              <label
                htmlFor="member-filter"
                className="mb-2 block text-xs font-bold tracking-widest text-zinc-500"
              >
                <AdminText>MEMBERS</AdminText>
              </label>

              <select
                id="member-filter"
                name="members"
                defaultValue={memberFilter}
                className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-purple-400"
              >
                <option value=""><AdminText>All members</AdminText></option>
                <option value="none"><AdminText>Without members</AdminText></option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-12">
              <button
                type="submit"
                className="rounded-lg bg-white px-6 py-3 text-xs font-black text-black transition hover:bg-purple-200"
              >
                <AdminText>APPLY FILTERS →</AdminText>
              </button>

              <Link
                href="/admin/videos"
                className="rounded-lg border border-white/10 px-6 py-3 text-xs font-bold text-zinc-400 transition hover:text-white"
              >
                <AdminText>CLEAR FILTERS</AdminText>
              </Link>

              <label className="ml-auto flex items-center gap-2 text-xs font-bold text-zinc-400">
                <AdminText>PER PAGE</AdminText>
                <select
                  name="size"
                  defaultValue={String(PAGE_SIZE)}
                  className="rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-purple-400"
                >
                  {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
              </label>
            </div>
          </form>
        </section>

        {/* VIDEO LIST */}

        <section className="mt-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold tracking-widest text-zinc-400">
              <AdminText>REGISTERED CONTENT</AdminText>
            </h2>

            <span className="text-xs text-zinc-500">
              {filteredCount.toLocaleString("en-US")} <AdminText>MATCHING RECORDS</AdminText>
            </span>
          </div>

          {collectionsResult.error || erasResult.error ? (
            <div className="mb-5 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-5 text-sm text-yellow-300">
              <AdminText>Some filter options could not be loaded. Refresh the page or check the database connection.</AdminText>
            </div>
          ) : null}

          {listError ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6">
              <p className="font-bold text-red-400">
                <AdminText>Unable to load videos</AdminText>
              </p>

              <p className="mt-3 text-sm text-zinc-400">
                {listError}
              </p>
            </div>
          ) : videos.length > 0 ? (
            <AdminVideoBulkList
              key={videos.map((video) => video.id).join(":")}
              videos={listVideos}
              eras={eras.filter((era) => era.is_active).map((era) => ({ id: era.id, name: era.name }))}
              collections={collections.map((collection) => ({ id: collection.id, name: collection.title }))}
              members={members}
            />
          ) : (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-20 text-center">
              <p className="text-xl font-black">
                <AdminText>No videos found.</AdminText>
              </p>

              <p className="mt-3 text-sm text-zinc-500">
                <AdminText>Try another search or clear the filters.</AdminText>
              </p>
            </div>
          )}

          {/* PAGINATION */}

          {!listError && filteredCount > 0 && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <p className="text-xs text-zinc-500">
                <AdminText>Showing</AdminText> {firstRecord.toLocaleString("en-US")}–{lastRecord.toLocaleString("en-US")} <AdminText>of</AdminText> {filteredCount.toLocaleString("en-US")} <AdminText>videos</AdminText>
              </p>

              <div className="flex items-center gap-3">
                {currentPage > 1 ? (
                  <Link
                    href={buildPageUrl(currentPage - 1, filters)}
                    className="rounded-lg border border-white/10 px-4 py-2 text-xs font-bold text-zinc-300 transition hover:border-purple-400/50 hover:text-white"
                  >
                    <AdminText>← PREVIOUS</AdminText>
                  </Link>
                ) : (
                  <span className="rounded-lg border border-white/5 px-4 py-2 text-xs font-bold text-zinc-500">
                    <AdminText>← PREVIOUS</AdminText>
                  </span>
                )}

                <span className="text-xs font-bold text-zinc-400">
                  {currentPage} / {totalPages}
                </span>

                {currentPage < totalPages ? (
                  <Link
                    href={buildPageUrl(currentPage + 1, filters)}
                    className="rounded-lg border border-white/10 px-4 py-2 text-xs font-bold text-zinc-300 transition hover:border-purple-400/50 hover:text-white"
                  >
                    <AdminText>NEXT →</AdminText>
                  </Link>
                ) : (
                  <span className="rounded-lg border border-white/5 px-4 py-2 text-xs font-bold text-zinc-500">
                    <AdminText>NEXT →</AdminText>
                  </span>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}