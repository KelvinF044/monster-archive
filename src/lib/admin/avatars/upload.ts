"use client";

import { coverStorageResult } from "@/lib/admin/editorial/cover-storage-result";
import { createClient } from "@/lib/supabase/client";
import { avatarFileExtension, avatarMime, avatarUploadLimit } from "./files";

export async function uploadAvatarFile(file: File): Promise<{ path: string } | { status: "imageUnavailable" | "uploadFailed" }> {
  if (file.size > avatarUploadLimit) return { status: "imageUnavailable" };
  const bytes = await file.arrayBuffer();
  const extension = avatarFileExtension(new Uint8Array(bytes));
  if (!extension) return { status: "imageUnavailable" };

  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hash = Array.from(new Uint8Array(digest).slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const path = `avatars/catalog/${hash}.${extension}`;
  const original = new Blob([bytes], { type: avatarMime[extension] });
  const { error } = await createClient().storage.from("archive-images").upload(path, original, {
    cacheControl: "31536000", upsert: false,
  });
  if (error && coverStorageResult(error) !== "existing") return { status: "uploadFailed" };
  return { path };
}
