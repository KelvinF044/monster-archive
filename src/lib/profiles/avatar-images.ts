import type { SupabaseClient } from "@supabase/supabase-js";

export const avatarImageFields = "storage_path,archive_image_url" as const;

export type AvatarImage = { storage_path: string | null; archive_image_url: string | null };

export function avatarImageUrl(db: SupabaseClient, photo: AvatarImage) {
  if (photo.archive_image_url) return photo.archive_image_url;
  return photo.storage_path
    ? db.storage.from("archive-images").getPublicUrl(photo.storage_path).data.publicUrl
    : null;
}
