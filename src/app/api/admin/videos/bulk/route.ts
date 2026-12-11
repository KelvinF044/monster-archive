import { NextRequest, NextResponse } from "next/server";

import { isUuid, readObject } from "@/lib/admin/news/model";
import { requireActiveAdmin } from "@/lib/admin/requireActiveAdmin";

const MAX_VIDEOS = 100;

export type BulkVideoAction =
  | "set_era"
  | "add_collection"
  | "remove_collection"
  | "add_members"
  | "remove_members"
  | "publish"
  | "unpublish";

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const uuidList = (value: unknown, max: number) => {
  if (!Array.isArray(value)) return null;
  const ids = Array.from(new Set(value));
  return ids.length > 0 && ids.length <= max && ids.every(isUuid) ? (ids as string[]) : null;
};

/**
 * Bulk changes from the admin video list. Every action only touches the
 * selected videos and reports how many were changed and how many skipped.
 */
export async function POST(request: NextRequest) {
  const admin = await requireActiveAdmin();
  if (!admin) return reply({ error: "unauthorized" }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply({ error: "invalid_request" }, 415);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (origin && origin !== `${request.nextUrl.protocol}//${host}`) return reply({ error: "invalid_request" }, 403);

  const raw = await request.text();
  if (raw.length > 20000) return reply({ error: "invalid_request" }, 413);
  let input: Record<string, unknown> | null;
  try { input = readObject(JSON.parse(raw)); } catch { input = null; }
  const videoIds = input ? uuidList(input.videoIds, MAX_VIDEOS) : null;
  if (!input || !videoIds) return reply({ error: "invalid_request" }, 400);
  const db = admin.supabase;

  const existing = await db.from("watch_videos").select("id, status").in("id", videoIds);
  if (existing.error) return reply({ error: "database_error" }, 500);
  const found = existing.data ?? [];
  if (found.length !== videoIds.length) return reply({ error: "stale" }, 409);

  switch (input.action) {
    case "set_era": {
      let era: { id: string; name: string } | null = null;
      if (input.eraId !== null) {
        if (!isUuid(input.eraId)) return reply({ error: "invalid_request" }, 400);
        const result = await db.from("watch_eras").select("id, name").eq("id", input.eraId).eq("is_active", true).maybeSingle();
        if (result.error) return reply({ error: "database_error" }, 500);
        if (!result.data) return reply({ error: "invalid_relation" }, 400);
        era = result.data;
      }
      // The legacy text column stays in sync, as in the video form.
      const { data, error } = await db.from("watch_videos")
        .update({ era_id: era?.id ?? null, era: era?.name ?? null }).in("id", videoIds).select("id");
      if (error) return reply({ error: "database_error" }, 500);
      return reply({ updated: data?.length ?? 0, skipped: videoIds.length - (data?.length ?? 0) });
    }

    case "add_collection":
    case "remove_collection": {
      if (!isUuid(input.collectionId)) return reply({ error: "invalid_request" }, 400);
      const collection = await db.from("watch_collections").select("id").eq("id", input.collectionId).eq("is_active", true).maybeSingle();
      if (collection.error) return reply({ error: "database_error" }, 500);
      if (!collection.data) return reply({ error: "invalid_relation" }, 400);
      const targetCollection: string = collection.data.id;

      if (input.action === "add_collection") {
        const { data, error } = await db.from("watch_video_collections")
          .upsert(videoIds.map((video_id) => ({ video_id, collection_id: targetCollection, display_order: 0 })), { onConflict: "video_id,collection_id", ignoreDuplicates: true })
          .select("video_id");
        if (error) return reply({ error: "database_error" }, 500);
        return reply({ updated: data?.length ?? 0, skipped: videoIds.length - (data?.length ?? 0) });
      }

      // A video always keeps at least one collection: its public address depends on it.
      const links = await db.from("watch_video_collections").select("video_id, collection_id").in("video_id", videoIds);
      if (links.error) return reply({ error: "database_error" }, 500);
      const removable = videoIds.filter((id) => {
        const own = (links.data ?? []).filter((link) => link.video_id === id);
        return own.some((link) => link.collection_id === targetCollection) && own.length > 1;
      });
      if (!removable.length) return reply({ updated: 0, skipped: videoIds.length });
      const { data, error } = await db.from("watch_video_collections").delete()
        .eq("collection_id", targetCollection).in("video_id", removable).select("video_id");
      if (error) return reply({ error: "database_error" }, 500);
      return reply({ updated: data?.length ?? 0, skipped: videoIds.length - (data?.length ?? 0) });
    }

    case "add_members":
    case "remove_members": {
      const memberIds = uuidList(input.memberIds, 20);
      if (!memberIds) return reply({ error: "invalid_request" }, 400);
      const active = await db.from("members").select("id").in("id", memberIds).eq("is_active", true);
      if (active.error) return reply({ error: "database_error" }, 500);
      if ((active.data ?? []).length !== memberIds.length) return reply({ error: "invalid_relation" }, 400);

      if (input.action === "remove_members") {
        const { data, error } = await db.from("watch_video_members").delete()
          .in("video_id", videoIds).in("member_id", memberIds).select("video_id");
        if (error) return reply({ error: "database_error" }, 500);
        const changed = new Set((data ?? []).map((row) => row.video_id)).size;
        return reply({ updated: changed, skipped: videoIds.length - changed });
      }

      const showOnProfile = input.showOnProfile === true;
      const rows = videoIds.flatMap((video_id) => memberIds.map((member_id) => ({ video_id, member_id, show_on_profile: showOnProfile })));
      const inserted = await db.from("watch_video_members")
        .upsert(rows, { onConflict: "video_id,member_id", ignoreDuplicates: true }).select("video_id");
      if (inserted.error) return reply({ error: "database_error" }, 500);
      const changed = new Set((inserted.data ?? []).map((row) => row.video_id));
      if (showOnProfile) {
        // Members that were already linked also start showing on their profile.
        const shown = await db.from("watch_video_members").update({ show_on_profile: true })
          .in("video_id", videoIds).in("member_id", memberIds).eq("show_on_profile", false).select("video_id");
        if (shown.error) return reply({ error: "database_error" }, 500);
        for (const row of shown.data ?? []) changed.add(row.video_id);
      }
      return reply({ updated: changed.size, skipped: videoIds.length - changed.size });
    }

    case "publish":
    case "unpublish": {
      const from = input.action === "publish" ? "draft" : "published";
      const to = input.action === "publish" ? "published" : "draft";
      let targets = found.filter((video) => video.status === from).map((video) => video.id);
      if (input.action === "publish" && targets.length) {
        // Only videos with a collection can be published: the public page needs one.
        const links = await db.from("watch_video_collections").select("video_id").in("video_id", targets);
        if (links.error) return reply({ error: "database_error" }, 500);
        const withCollection = new Set((links.data ?? []).map((link) => link.video_id));
        targets = targets.filter((id) => withCollection.has(id));
      }
      if (!targets.length) return reply({ updated: 0, skipped: videoIds.length });
      const { data, error } = await db.from("watch_videos").update({ status: to }).in("id", targets).eq("status", from).select("id");
      if (error) return reply({ error: "database_error" }, 500);
      return reply({ updated: data?.length ?? 0, skipped: videoIds.length - (data?.length ?? 0) });
    }

    default:
      return reply({ error: "invalid_request" }, 400);
  }
}
