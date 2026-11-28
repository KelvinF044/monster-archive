"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { useAdminText } from "@/components/useAdminText";

type Collection = {
  id: string;
  slug: string;
  title: string;
  category: string;
};

type Member = {
  id: string;
  slug: string;
  name: string;
};

type Era = {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  is_active: boolean;
};

type VideoStatus = "draft" | "published";

type InitialVideo = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  published_at: string | null;
  youtube_video_id: string;
  source_name: string;
  status: VideoStatus;
  is_featured: boolean;
  era: string | null;
  era_id: string | null;
  metadata_source: "manual" | "youtube_api" | "unavailable";
  youtube_metadata_refreshed_at: string | null;
  collectionIds: string[];
  memberIds: string[];
  profileMemberIds: string[];
};

type Props = {
  collections: Collection[];
  members: Member[];
  eras: Era[];
  initialVideo?: InitialVideo | null;
};

function extractYouTubeId(value: string): string | null {
  const input = value.trim();

  if (/^[A-Za-z0-9_-]{11}$/.test(input)) {
    return input;
  }

  try {
    const url = new URL(input);

    const host = url.hostname
      .replace(/^www\./i, "")
      .toLowerCase();

    if (host === "youtu.be") {
      return url.pathname.split("/").filter(Boolean)[0] ?? null;
    }

    const validHosts = [
      "youtube.com",
      "m.youtube.com",
      "youtube-nocookie.com",
    ];

    if (!validHosts.includes(host)) {
      return null;
    }

    const watchId = url.searchParams.get("v");

    if (watchId) {
      return watchId;
    }

    const segments = url.pathname.split("/").filter(Boolean);

    if (["embed", "shorts", "live"].includes(segments[0] ?? "")) {
      return segments[1] ?? null;
    }

    return null;
  } catch {
    return null;
  }
}

function createSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90)
    .replace(/-+$/g, "");
}

export default function AdminVideoForm({
  collections,
  members,
  eras,
  initialVideo = null,
}: Props) {
  const router = useRouter();
  const t = useAdminText();

  const isEditing = Boolean(initialVideo);

  const [title, setTitle] = useState(
    initialVideo?.title ?? ""
  );

  const [description, setDescription] = useState(
    initialVideo?.description ?? ""
  );

  const [youtubeUrl, setYoutubeUrl] = useState(
    initialVideo?.youtube_video_id
      ? `https://www.youtube.com/watch?v=${initialVideo.youtube_video_id}`
      : ""
  );

  const [publishedAt, setPublishedAt] = useState(
    initialVideo?.published_at?.slice(0, 10) ?? ""
  );

  const [sourceName, setSourceName] = useState(
    initialVideo?.source_name ?? "BABYMONSTER Official YouTube"
  );

  const legacyEra = initialVideo?.era
    ?.trim()
    .replace(/\s+/g, " ")
    .toLocaleUpperCase("en-US");

  const initialEraId =
    initialVideo?.era_id ??
    eras.find(
      (item) => item.name.toLocaleUpperCase("en-US") === legacyEra
    )?.id ??
    "";

  const [selectedEraId, setSelectedEraId] = useState(initialEraId);

  const [selectedCollections, setSelectedCollections] =
    useState<string[]>(
      initialVideo?.collectionIds ?? []
    );

  const [selectedMembers, setSelectedMembers] =
    useState<string[]>(
      initialVideo?.memberIds ?? []
    );

  const [profileMembers, setProfileMembers] = useState(
    initialVideo?.profileMemberIds ?? []
  );

  const [status, setStatus] = useState<VideoStatus>(
    initialVideo?.status ?? "draft"
  );

  const [isFeatured, setIsFeatured] = useState(
    initialVideo?.is_featured ?? false
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOfficialId, setConfirmedOfficialId] = useState<string | null>(null);
  const currentYouTubeId = extractYouTubeId(youtubeUrl);
  const needsOfficialConfirmation = collections.some((collection) =>
    collection.category === "MV" && selectedCollections.includes(collection.id) && (
      !initialVideo?.collectionIds.includes(collection.id) || currentYouTubeId !== initialVideo?.youtube_video_id
    )
  );
  const [success, setSuccess] = useState("");

  function toggleSelection(
    id: string,
    current: string[],
    update: (value: string[]) => void
  ) {
    update(
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanTitle = title.trim();
    const cleanSource = sourceName.trim();
    const slug = initialVideo?.slug ?? createSlug(cleanTitle);
    const selectedEraRecord =
      eras.find((item) => item.id === selectedEraId) ?? null;
    const youtubeId = extractYouTubeId(youtubeUrl);

    if (!cleanTitle || !slug) {
      setError(t("Please enter a valid video title."));
      return;
    }

    if (
      !youtubeId ||
      !/^[A-Za-z0-9_-]{11}$/.test(youtubeId)
    ) {
      setError(t("Invalid YouTube link. Check the video URL."));
      return;
    }

    if (!cleanSource) {
      setError(t("Please enter the original video source."));
      return;
    }

    if (selectedEraId && !selectedEraRecord) {
      setError(t("The selected era is no longer available. Refresh and choose an active era."));
      return;
    }

    if (
      selectedEraRecord &&
      !selectedEraRecord.is_active &&
      selectedEraRecord.id !== initialEraId
    ) {
      setError(t("Inactive eras cannot be assigned to new videos."));
      return;
    }

    if (selectedCollections.length === 0) {
      setError(t("Select at least one collection."));
      return;
    }

    if (needsOfficialConfirmation && confirmedOfficialId !== youtubeId) {
      setError(t("Confirm that the video is an official music video before assigning it to MV."));
      return;
    }

    if (
      publishedAt &&
      !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)
    ) {
      setError(t("Please enter a valid publication date."));
      return;
    }

    setSaving(true);

    const supabase = createClient();

    const cleanDescription = description.trim() || null;
    const cleanPublishedAt = publishedAt || null;
    const apiMetadataWasManuallyChanged =
      Boolean(initialVideo) &&
      (
        cleanTitle !== initialVideo?.title ||
        cleanDescription !== initialVideo?.description ||
        cleanPublishedAt !== initialVideo?.published_at
      );
    const sourceChanged = Boolean(initialVideo && youtubeId !== initialVideo.youtube_video_id);
    const metadataSource =
      apiMetadataWasManuallyChanged || sourceChanged
        ? "manual"
        : initialVideo?.metadata_source ?? "manual";

    const videoPayload = {
      slug,
      title: cleanTitle,
      description: cleanDescription,
      published_at: cleanPublishedAt,
      metadata_source: metadataSource,
      // Keep the last API verification timestamp even when an admin
      // edits the display text; the maintenance job still verifies availability.
      youtube_metadata_refreshed_at:
        sourceChanged ? null : initialVideo?.youtube_metadata_refreshed_at ?? null,
      youtube_video_id: youtubeId,
      source_name: cleanSource,
      source_url: `https://www.youtube.com/watch?v=${youtubeId}`,
      status,
      is_featured: isFeatured,
      // Keep the legacy text column synchronized during the transition.
      era: selectedEraRecord?.name ?? null,
      era_id: selectedEraRecord?.id ?? null,
    };

    function memberLink(videoId: string, memberId: string) {
      return {
        video_id: videoId,
        member_id: memberId,
        show_on_profile: profileMembers.includes(memberId),
      };
    }

    try {
      // --------------------------------------------------
      // EDIT EXISTING VIDEO
      // --------------------------------------------------

      if (initialVideo) {
        const previousCollections =
          initialVideo.collectionIds;

        const previousMembers =
          initialVideo.memberIds;

        const collectionsToAdd = selectedCollections.filter(
          (id) => !previousCollections.includes(id)
        );

        const collectionsToRemove = previousCollections.filter(
          (id) => !selectedCollections.includes(id)
        );

        const membersToAdd = selectedMembers.filter(
          (id) => !previousMembers.includes(id)
        );

        const membersToRemove = previousMembers.filter(
          (id) => !selectedMembers.includes(id)
        );

        let addedCollectionLinks = false;
        let addedMemberLinks = false;

        // Add new collection relationships first.

        if (collectionsToAdd.length > 0) {
          const collectionLinks = collectionsToAdd.map(
            (collectionId) => ({
              video_id: initialVideo.id,
              collection_id: collectionId,
              display_order: 0,
            })
          );

          const { error: collectionError } = await supabase
            .from("watch_video_collections")
            .insert(collectionLinks);

          if (collectionError) {
            throw new Error(
              `Could not add collections: ${collectionError.message}`
            );
          }

          addedCollectionLinks = true;
        }

        // Add new member relationships.

        if (membersToAdd.length > 0) {
          const memberLinks = membersToAdd.map((memberId) => memberLink(initialVideo.id, memberId));

          const { error: memberError } = await supabase
            .from("watch_video_members")
            .insert(memberLinks);

          if (memberError) {
            if (addedCollectionLinks) {
              await supabase
                .from("watch_video_collections")
                .delete()
                .eq("video_id", initialVideo.id)
                .in("collection_id", collectionsToAdd);
            }

            throw new Error(
              `Could not add participating members: ${memberError.message}`
            );
          }

          addedMemberLinks = true;
        }

        // Update the main video information.

        const { error: updateError } = await supabase
          .from("watch_videos")
          .update(videoPayload)
          .eq("id", initialVideo.id);

        if (updateError) {
          // Roll back newly added relationships if the main update fails.

          if (addedCollectionLinks) {
            await supabase
              .from("watch_video_collections")
              .delete()
              .eq("video_id", initialVideo.id)
              .in("collection_id", collectionsToAdd);
          }

          if (addedMemberLinks) {
            await supabase
              .from("watch_video_members")
              .delete()
              .eq("video_id", initialVideo.id)
              .in("member_id", membersToAdd);
          }

          if (updateError.code === "23505") {
            throw new Error(
              t("Another video already uses this title or slug. Please choose a different title.")
            );
          }

          if (updateError.code === "42501") {
            throw new Error(
              t("You are not authorized to edit videos. Please sign in with an active administrator account.")
            );
          }

          throw new Error(updateError.message);
        }

        const profileChanges = selectedMembers
          .filter((id) => previousMembers.includes(id) &&
            profileMembers.includes(id) !== initialVideo.profileMemberIds.includes(id))
          .map((id) => memberLink(initialVideo.id, id));

        if (profileChanges.length > 0) {
          const { error: profileError } = await supabase
            .from("watch_video_members")
            .upsert(profileChanges, { onConflict: "video_id,member_id" });

          if (profileError) {
            router.refresh();
            throw new Error(t("Could not save profile visibility. Reopen the video to review its member settings."));
          }
        }

        // --------------------------------------------------
        // REMOVE OLD RELATIONSHIPS
        // --------------------------------------------------

        let removalErrorMessage = "";

        if (collectionsToRemove.length > 0) {
          const { error: collectionRemovalError } = await supabase
            .from("watch_video_collections")
            .delete()
            .eq("video_id", initialVideo.id)
            .in("collection_id", collectionsToRemove);

          if (collectionRemovalError) {
            removalErrorMessage =
              collectionRemovalError.message;
          }
        }

        if (membersToRemove.length > 0) {
          const { error: memberRemovalError } = await supabase
            .from("watch_video_members")
            .delete()
            .eq("video_id", initialVideo.id)
            .in("member_id", membersToRemove);

          if (memberRemovalError && !removalErrorMessage) {
            removalErrorMessage =
              memberRemovalError.message;
          }
        }

        if (removalErrorMessage) {
          router.refresh();

          throw new Error(
            `The video information was updated, but some old relationships could not be removed. Please reopen the video and review its collections and members. Details: ${removalErrorMessage}`
          );
        }

        setSuccess(t("Video updated successfully!"));

        router.push("/admin/videos");
        router.refresh();

        return;
      }

      // --------------------------------------------------
      // CREATE NEW VIDEO
      // --------------------------------------------------

      const { data: video, error: videoError } = await supabase
        .from("watch_videos")
        .insert(videoPayload)
        .select("id, slug")
        .single();

      if (videoError) {
        if (videoError.code === "23505") {
          throw new Error(
            t("This video or its address is already registered. Check the title and YouTube link.")
          );
        }

        if (videoError.code === "42501") {
          throw new Error(
            t("You are not authorized to register videos. Please sign in with an active administrator account.")
          );
        }

        throw new Error(videoError.message);
      }

      // Connect selected collections.

      const collectionLinks = selectedCollections.map(
        (collectionId) => ({
          video_id: video.id,
          collection_id: collectionId,
          display_order: 0,
        })
      );

      const { error: collectionError } = await supabase
        .from("watch_video_collections")
        .insert(collectionLinks);

      if (collectionError) {
        await supabase
          .from("watch_videos")
          .delete()
          .eq("id", video.id);

        throw new Error(
          `Could not connect the collections: ${collectionError.message}`
        );
      }

      // Connect selected members.

      if (selectedMembers.length > 0) {
        const memberLinks = selectedMembers.map((memberId) => memberLink(video.id, memberId));

        const { error: memberError } = await supabase
          .from("watch_video_members")
          .insert(memberLinks);

        if (memberError) {
          await supabase
            .from("watch_videos")
            .delete()
            .eq("id", video.id);

          throw new Error(
            `Could not connect the members: ${memberError.message}`
          );
        }
      }

      setSuccess(t("Video registered successfully!"));

      router.push("/admin/videos");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("An unexpected error occurred.")
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      {/* BASIC INFORMATION */}

      <section className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-xl font-black">
          {t("Video information")}
        </h2>

        <p className="mt-2 text-sm text-zinc-500">
          {t("Enter the basic details of the original video.")}
        </p>

        <div className="mt-7 space-y-6">

          <div>
            <label
              htmlFor="video-title"
              className="mb-2 block text-xs font-bold tracking-widest text-zinc-400"
            >
              {t("VIDEO TITLE *")}
            </label>

            <input
              id="video-title"
              required
              maxLength={200}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t("Example: BABYMONSTER - SHEESH Performance")}
              className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none transition focus:border-purple-400"
            />
          </div>

          <div>
            <label
              htmlFor="youtube-url"
              className="mb-2 block text-xs font-bold tracking-widest text-zinc-400"
            >
              {t("YOUTUBE URL *")}
            </label>

            <input
              id="youtube-url"
              required
              value={youtubeUrl}
              onChange={(event) => setYoutubeUrl(event.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none transition focus:border-purple-400"
            />

            <p className="mt-2 text-xs text-zinc-600">
              {t("Standard links, Shorts, youtu.be and embed links are supported.")}
            </p>
          </div>

          <div>
            <label
              htmlFor="video-description"
              className="mb-2 block text-xs font-bold tracking-widest text-zinc-400"
            >
              {t("DESCRIPTION")}
            </label>

            <textarea
              id="video-description"
              rows={4}
              maxLength={3000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={t("Describe the video and provide additional context...")}
              className="w-full resize-y rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none transition focus:border-purple-400"
            />
          </div>

          {/* ERA */}

          <div>
            <label
              htmlFor="video-era"
              className="mb-2 block text-xs font-bold tracking-widest text-zinc-400"
            >
              {t("ERA (OPTIONAL)")}
            </label>

            <select
              id="video-era"
              value={selectedEraId}
              onChange={(event) => setSelectedEraId(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-purple-400"
            >
              <option value="">{t("No era / Not era-specific")}</option>

              {eras
                .filter(
                  (item) =>
                    item.is_active || item.id === selectedEraId
                )
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                    {!item.is_active ? t(" — INACTIVE (CURRENT VIDEO)") : ""}
                  </option>
                ))}
            </select>

            <p className="mt-2 text-xs leading-6 text-zinc-600">
              {t("Choose an era from the central catalog. New videos can only be assigned to active eras. Manage the catalog in")}{" "}
              <Link
                href="/admin/eras"
                className="font-bold text-purple-300 transition hover:text-purple-200"
              >
                {t("Era Management")}
              </Link>
              .
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">

            <div>
              <label
                htmlFor="published-at"
                className="mb-2 block text-xs font-bold tracking-widest text-zinc-400"
              >
                {t("PUBLICATION DATE")}
              </label>

              <input
                id="published-at"
                type="date"
                value={publishedAt}
                onChange={(event) => setPublishedAt(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-purple-400"
              />
            </div>

            <div>
              <label
                htmlFor="source-name"
                className="mb-2 block text-xs font-bold tracking-widest text-zinc-400"
              >
                {t("ORIGINAL SOURCE *")}
              </label>

              <input
                id="source-name"
                required
                maxLength={150}
                value={sourceName}
                onChange={(event) => setSourceName(event.target.value)}
                placeholder={t("Original YouTube channel or broadcaster")}
                className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-purple-400"
              />
            </div>

          </div>
        </div>
      </section>

      {/* COLLECTIONS */}

      <section className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-xl font-black">
          {t("Collections *")}
        </h2>

        <p className="mt-2 text-sm text-zinc-500">
          {t("Select one or more collections for this video.")}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {collections.map((collection) => (
            <label
              key={collection.id}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                selectedCollections.includes(collection.id)
                  ? "border-purple-400 bg-purple-400/10"
                  : "border-white/10 bg-black/20 hover:border-white/30"
              }`}
            >
              <input
                type="checkbox"
                checked={selectedCollections.includes(collection.id)}
                onChange={() =>
                  toggleSelection(
                    collection.id,
                    selectedCollections,
                    setSelectedCollections
                  )
                }
                className="mt-1 h-4 w-4 accent-purple-500"
              />

              <span>
                <span className="block text-sm font-bold">
                  {collection.title}
                </span>

                <span className="mt-1 block text-xs text-zinc-500">
                  {collection.category}
                </span>
              </span>
            </label>
          ))}
        </div>
        {needsOfficialConfirmation && (
          <label className="mt-4 flex items-start gap-3 rounded-lg border border-purple-400/25 p-4 text-sm text-purple-100">
            <input
              type="checkbox"
              checked={currentYouTubeId !== null && confirmedOfficialId === currentYouTubeId}
              onChange={(event) => setConfirmedOfficialId(event.target.checked ? currentYouTubeId : null)}
              className="mt-0.5 size-4 shrink-0 accent-purple-500"
            />
            {t("I verified that this is an official music video.")}
          </label>
        )}
      </section>

      {/* MEMBERS */}

      <section className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-xl font-black">
          {t("Participating members")}
        </h2>

        <p className="mt-2 text-sm text-zinc-500">
          {t("Select the members who appear in this content. This field is optional.")}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {members.map((member) => {
            const selected = selectedMembers.includes(member.id);

            return (
              <div
                key={member.id}
                className={`rounded-lg border p-4 ${selected ? "border-purple-400 bg-purple-400/10" : "border-white/10 bg-black/20"}`}
              >
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => {
                      toggleSelection(member.id, selectedMembers, setSelectedMembers);
                      if (selected) {
                        setProfileMembers((current) => current.filter((id) => id !== member.id));
                      }
                    }}
                    className="h-4 w-4 accent-purple-500"
                  />
                  <span className="text-sm font-bold">{member.name}</span>
                </label>
                {selected && (
                  <label className="mt-3 flex cursor-pointer items-start gap-2 text-xs text-zinc-300">
                    <input
                      type="checkbox"
                      checked={profileMembers.includes(member.id)}
                      onChange={() => toggleSelection(member.id, profileMembers, setProfileMembers)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-purple-500"
                    />
                    {t("Show on member profile")}
                    <span className="sr-only"> · {member.name}</span>
                  </label>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* PUBLICATION SETTINGS */}

      <section className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-xl font-black">
          {t("Publication settings")}
        </h2>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">

          <div>
            <label
              htmlFor="video-status"
              className="mb-2 block text-xs font-bold tracking-widest text-zinc-400"
            >
              {t("VIDEO STATUS")}
            </label>

            <select
              id="video-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as VideoStatus)
              }
              className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-purple-400"
            >
              <option value="draft">
                {t("Draft — Not visible publicly")}
              </option>

              <option value="published">
                {t("Published — Visible in WATCH")}
              </option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-black/20 p-4">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(event) => setIsFeatured(event.target.checked)}
              className="h-4 w-4 accent-purple-500"
            />

            <span>
              <span className="block text-sm font-bold">
                {t("Featured content")}
              </span>

              <span className="mt-1 block text-xs text-zinc-500">
                {t("Mark this video as featured for future homepage sections.")}
              </span>
            </span>
          </label>

        </div>
      </section>

      {/* FEEDBACK */}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-green-500/20 bg-green-500/10 p-5 text-sm text-green-400"
        >
          {success}
        </div>
      )}

      {/* ACTIONS */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/videos"
          className="rounded-lg border border-white/10 px-6 py-4 text-xs font-bold text-zinc-400 transition hover:text-white"
        >
          {t("CANCEL")}
        </Link>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-white px-8 py-4 text-xs font-black text-black transition hover:bg-purple-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving
            ? isEditing
              ? t("UPDATING VIDEO...")
              : t("SAVING VIDEO...")
            : isEditing
              ? t("UPDATE VIDEO →")
              : t("SAVE VIDEO →")}
        </button>
      </div>
    </form>
  );
}