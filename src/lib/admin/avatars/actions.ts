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

  const { data, error } = await db.rpc("save_manual_era_avatar", {
    member, era, object_path: path, expected_reference: expectedReference || null,
    image_source: imageSource ?? imageUrl ?? bucket.getPublicUrl(path).data.publicUrl,
    credit: credit || null,
  });
  if (error || !outcomes.includes(data)) return { status: "unavailable" };
  if (data === "saved") {
    revalidatePath("/admin/visual");
    revalidatePath("/account");
    revalidatePath("/u/[handle]", "page");
  } else if (data === "stale") {
    revalidatePath("/admin/visual");
  }
  return { status: data };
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
