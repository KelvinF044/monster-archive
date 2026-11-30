"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getAccount } from "@/lib/auth/session";
import { avatarImageFields, avatarImageUrl } from "@/lib/profiles/avatar-images";
import { createClient } from "@/lib/supabase/server";
import { coverStorageResult } from "@/lib/admin/editorial/cover-storage-result";
import { feedUrl } from "@/lib/admin/editorial/model";
import { readPublicBytes } from "@/lib/admin/editorial/read-feed";
import { validateRaster } from "@/lib/admin/editorial/yg-report";
import { fandomGalleries, parsePromotionalGallery, type AvatarEra, type GalleryPhoto } from "./gallery";

const imageLimit = 3 * 1024 * 1024;
type Database = Awaited<ReturnType<typeof createClient>>;
type CatalogPhoto = GalleryPhoto & { memberId: string };
type Status = "saved" | "invalid" | "existing" | "unavailable" | "imageUnavailable" | "sourceDisabled";
export type AvatarActionState = { status?: Status };
export type AvatarScanState = AvatarActionState & { photos?: CatalogPhoto[]; failedMembers?: string[]; catalogCount?: number };

function field(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function fromFandom(url: string) {
  const host = new URL(url).hostname;
  return host === "fandom.com" || host.endsWith(".fandom.com") ||
    host === "wikia.com" || host.endsWith(".wikia.com") ||
    host === "wikia.nocookie.net" || host.endsWith(".wikia.nocookie.net");
}

async function getAdminDb() {
  return (await getAccount())?.role === "admin" ? createClient() : null;
}

export async function discoverAvatarPhotos(): Promise<AvatarScanState> {
  const db = await getAdminDb();
  if (!db) return { status: "unavailable" };
  if (process.env.FANDOM_AVATAR_IMPORT_ENABLED !== "1") {
    const { count, error } = await db.from("community_era_avatars")
      .select("member_id, members!inner(is_active), watch_eras!inner(is_active)", { count: "exact", head: true })
      .eq("is_active", true).eq("members.is_active", true).eq("watch_eras.is_active", true);
    return error || count === null ? { status: "unavailable" } : { catalogCount: count };
  }

  const [members, eras, catalog] = await Promise.all([
    db.from("members").select("id,slug,name").eq("is_active", true).order("display_order"),
    db.from("watch_eras").select("id,slug,name").eq("is_active", true).returns<AvatarEra[]>(),
    db.from("community_era_avatars").select("member_id,era_id").eq("is_active", true),
  ]);
  if (members.error || eras.error || catalog.error) return { status: "unavailable" };
  const known = new Set(catalog.data.map((row) => `${row.member_id}/${row.era_id}`));
  const sources = members.data.filter((member) => Object.hasOwn(fandomGalleries, member.slug));
  const results = await Promise.allSettled(sources.map(async (member) => {
    const url = fandomGalleries[member.slug];
    const bytes = await readPublicBytes(url, "text/html,application/xhtml+xml", 5 * 1024 * 1024);
    return parsePromotionalGallery(bytes.toString("utf8"), url, eras.data)
      .filter(({ eraId }) => !known.has(`${member.id}/${eraId}`))
      .map((photo) => ({ ...photo, memberId: member.id }));
  }));
  const photos: CatalogPhoto[] = [];
  const failedMembers: string[] = [];
  results.forEach((result, index) => {
    if (result.status === "fulfilled") photos.push(...result.value);
    else failedMembers.push(sources[index].name);
  });
  return { photos, failedMembers, catalogCount: catalog.data.length };
}

export async function addAvatarPhoto(_: AvatarActionState, form: FormData): Promise<AvatarActionState> {
  const db = await getAdminDb();
  if (!db) return { status: "unavailable" };

  const memberId = field(form, "member");
  const eraId = field(form, "era");
  const imageUrl = feedUrl(field(form, "imageUrl"));
  const sourceUrl = feedUrl(field(form, "sourceUrl"));
  const credit = field(form, "credit");
  const uuid = /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
  if (!uuid.test(memberId) || !uuid.test(eraId) || !imageUrl || !sourceUrl ||
      imageUrl.length > 2000 || sourceUrl.length > 2000 || !credit || credit.length > 200 ||
      form.get("approved") !== "on") return { status: "invalid" };
  if (fromFandom(imageUrl) && process.env.FANDOM_AVATAR_IMPORT_ENABLED !== "1") {
    return { status: "sourceDisabled" };
  }

  const [member, era, existing] = await Promise.all([
    db.from("members").select("id").eq("id", memberId).eq("is_active", true).maybeSingle(),
    db.from("watch_eras").select("id").eq("id", eraId).eq("is_active", true).maybeSingle(),
    db.from("community_era_avatars").select("storage_path").eq("member_id", memberId).eq("era_id", eraId).maybeSingle(),
  ]);
  if (member.error || era.error || existing.error) return { status: "unavailable" };
  if (!member.data || !era.data) return { status: "invalid" };
  if (existing.data) return { status: "existing" };

  const bytes = await readPublicBytes(imageUrl, "image/jpeg,image/png,image/webp", imageLimit).catch(() => null);
  const image = bytes && validateRaster(bytes);
  if (!image) return { status: "imageUnavailable" };

  const ext = image.mime === "image/jpeg" ? "jpg" : image.mime.split("/")[1];
  const hash = createHash("sha256").update(image.bytes).digest("hex").slice(0, 32);
  const path = `avatars/${memberId}/${eraId}/${hash}.${ext}`;
  const { error: uploadError } = await db.storage.from("archive-images").upload(path, image.bytes, {
    contentType: image.mime, cacheControl: "31536000", upsert: false,
  });
  if (uploadError && coverStorageResult(uploadError) !== "existing") return { status: "unavailable" };

  const { error } = await db.from("community_era_avatars").insert({
    member_id: memberId, era_id: eraId, storage_path: path,
    source_url: sourceUrl, image_credit: credit, is_active: true,
  });
  if (error?.code === "23505") return { status: "existing" };
  if (error) return { status: "unavailable" };

  revalidatePath("/admin/visual");
  revalidatePath("/account");
  return { status: "saved" };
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
