"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getAccount } from "@/lib/auth/session";
import { avatarImageFields, avatarImageUrl } from "@/lib/profiles/avatar-images";
import { createClient } from "@/lib/supabase/server";
import { coverStorageResult } from "@/lib/admin/editorial/cover-storage-result";
import { feedUrl } from "@/lib/admin/editorial/model";
import { readPublicBytes } from "@/lib/admin/editorial/read-feed";
import { avatarFileExtension, avatarMime, avatarObjectPath, avatarUploadLimit } from "./files";
import { avatarBatchSize, type UploadedAvatar } from "./batch";

type Database = Awaited<ReturnType<typeof createClient>>;
const uuid = /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const outcomes = ["saved", "invalid", "unavailable", "imageUnavailable", "stale", "duplicate"] as const;
type Status = (typeof outcomes)[number] | "uploadFailed" | "sourceDisabled";
export type AvatarActionState = { status?: Status };

function field(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

async function getAdminDb() {
  return (await getAccount())?.role === "admin" ? createClient() : null;
}

export async function saveManualAvatar(form: FormData): Promise<AvatarActionState> {
  const db = await getAdminDb();
  if (!db) return { status: "unavailable" };

  const member = field(form, "member");
  const era = field(form, "era");
  const expectedReference = field(form, "reference");
  const credit = field(form, "credit");
  const source = field(form, "sourceUrl");
  const imageSource = source ? feedUrl(source) : null;
  let path = field(form, "uploadedPath");
  const directLink = field(form, "imageUrl");
  const imageUrl = directLink ? feedUrl(directLink) : null;

  if (!uuid.test(member) || !uuid.test(era) || expectedReference.length > 2000 ||
      credit.length > 200 || source.length > 2000 || (source && !imageSource) ||
      directLink.length > 2000 || Boolean(path) === Boolean(directLink) ||
      (path && !avatarObjectPath.test(path)) || (directLink && !imageUrl)) return { status: "invalid" };

  const bucket = db.storage.from("archive-images");
  if (imageUrl) {
    const host = new URL(imageUrl).hostname;
    if (/(^|\.)(?:fandom\.com|wikia\.com|wikia\.nocookie\.net)$/.test(host)) {
      return { status: "sourceDisabled" };
    }
    const bytes = await readPublicBytes(imageUrl, "image/jpeg,image/png,image/webp", avatarUploadLimit).catch(() => null);
    const ext = bytes && avatarFileExtension(bytes);
    if (!bytes || !ext) return { status: "imageUnavailable" };
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 32);
    path = `avatars/catalog/${hash}.${ext}`;
    const { error } = await bucket.upload(path, bytes, {
      contentType: avatarMime[ext], cacheControl: "31536000", upsert: false,
    });
    if (error && coverStorageResult(error) !== "existing") return { status: "uploadFailed" };
  }

  const status = await recordAvatarUpload(db, { member, era, path, reference: expectedReference || null }, imageSource ?? imageUrl, credit || null);
  refreshAvatarPages([status]);
  return { status };
}

async function recordAvatarUpload(db: Database, upload: UploadedAvatar, imageSource: string | null = null, credit: string | null = null): Promise<Status> {
  const { member, era, path, reference } = upload;
  if (typeof member !== "string" || typeof era !== "string" || !uuid.test(member) || !uuid.test(era) ||
      typeof path !== "string" || !avatarObjectPath.test(path) ||
      (reference !== null && (typeof reference !== "string" || reference.length > 2000))) return "invalid";

  const { data, error } = await db.rpc("save_manual_era_avatar", {
    member, era, object_path: path, expected_reference: reference,
    image_source: imageSource ?? db.storage.from("archive-images").getPublicUrl(path).data.publicUrl,
    credit,
  });
  return !error && outcomes.includes(data) ? data : "unavailable";
}

function refreshAvatarPages(statuses: Status[]) {
  if (statuses.includes("saved") || statuses.includes("stale")) revalidatePath("/admin/visual");
  if (statuses.includes("saved")) {
    revalidatePath("/account");
    revalidatePath("/u/[handle]", "page");
  }
}

export async function saveBatchAvatars(uploads: UploadedAvatar[]): Promise<Status[]> {
  if (!Array.isArray(uploads) || uploads.length > avatarBatchSize) return [];
  const db = await getAdminDb();
  if (!db) return uploads.map(() => "unavailable");

  const results = await Promise.allSettled(uploads.map((upload) =>
    upload && typeof upload === "object" ? recordAvatarUpload(db, upload) : "invalid" as const));
  const statuses = results.map((result) => result.status === "fulfilled" ? result.value : "unavailable");
  refreshAvatarPages(statuses);
  return statuses;
}

async function setMemberPortrait(db: Database, memberId: string, eraId: string) {
  const [photo, member] = await Promise.all([
    db.from("community_era_avatars").select(`${avatarImageFields},source_url,image_credit`)
      .eq("member_id", memberId).eq("era_id", eraId).eq("is_active", true).maybeSingle(),
    db.from("members").select("name,slug").eq("id", memberId).eq("is_active", true).maybeSingle(),
  ]);
  if (photo.error || member.error) return { status: "unavailable" } as const;
  if (!photo.data || !member.data) return { status: "invalid" } as const;

  const imageUrl = avatarImageUrl(db, photo.data);
  if (!imageUrl) return { status: "invalid" } as const;
  const { source_url, image_credit } = photo.data;
  const { data, error } = await db.from("members").update({
    image_url: imageUrl,
    image_alt: `${member.data.name} — BABYMONSTER`,
    image_credit,
    image_source_url: source_url,
  }).eq("id", memberId).eq("is_active", true).select("id").maybeSingle();
  if (error || !data) return { status: "unavailable" } as const;

  revalidatePath("/members");
  revalidatePath(`/members/${member.data.slug}`);
  revalidatePath("/account");
  revalidatePath("/admin/visual");
  return { status: "saved" } as const;
}

export async function useEraPortrait(_: AvatarActionState, form: FormData): Promise<AvatarActionState> {
  const db = await getAdminDb();
  if (!db) return { status: "unavailable" };
  return setMemberPortrait(db, field(form, "member"), field(form, "era"));
}

// ---------------------------------------------------------------------------
// Era photo suggestions from the K-pop Fandom wiki galleries.

const fandomCredit = "© YG Entertainment · via Kpop Wiki (Fandom)";

export async function chooseFandomSuggestion(candidateId: string): Promise<AvatarActionState> {
  const db = await getAdminDb();
  if (!db || !uuid.test(candidateId)) return { status: "invalid" };
  const { data: candidate, error } = await db.from("community_era_avatar_candidates")
    .select("member_id,era_id,storage_path,source_url").eq("id", candidateId).maybeSingle();
  if (error || !candidate) return { status: "unavailable" };

  const { data: current, error: currentError } = await db.from("community_era_avatars")
    .select(avatarImageFields).eq("member_id", candidate.member_id).eq("era_id", candidate.era_id)
    .eq("is_active", true).maybeSingle();
  if (currentError) return { status: "unavailable" };
  const reference = current ? current.storage_path ?? current.archive_image_url : null;
  if (reference === candidate.storage_path) return { status: "saved" };

  const { data, error: saveError } = await db.rpc("save_manual_era_avatar", {
    member: candidate.member_id, era: candidate.era_id, object_path: candidate.storage_path,
    expected_reference: reference, image_source: candidate.source_url, credit: fandomCredit,
  });
  const status: Status = !saveError && outcomes.includes(data) ? data : "unavailable";
  refreshAvatarPages([status]);
  revalidatePath("/admin/visual/era-photos");
  return { status };
}

export async function chooseFandomSuggestions(candidateIds: string[]): Promise<{ saved: number; failed: number }> {
  if (!Array.isArray(candidateIds) || candidateIds.length > 200) return { saved: 0, failed: 0 };
  let saved = 0;
  let failed = 0;
  for (const id of candidateIds) {
    const { status } = await chooseFandomSuggestion(id);
    if (status === "saved") saved += 1;
    else failed += 1;
  }
  return { saved, failed };
}

export async function dismissFandomSuggestions(candidateIds: string[], dismissed: boolean): Promise<AvatarActionState> {
  const db = await getAdminDb();
  if (!db || !Array.isArray(candidateIds) || candidateIds.length > 200 || !candidateIds.every((id) => uuid.test(id))) {
    return { status: "invalid" };
  }
  const { error } = await db.from("community_era_avatar_candidates").update({ dismissed }).in("id", candidateIds);
  revalidatePath("/admin/visual/era-photos");
  return { status: error ? "unavailable" : "saved" };
}
