"use client";

import { coverStorageResult } from "@/lib/admin/editorial/cover-storage-result";
import { createClient } from "@/lib/supabase/client";
import { eraSlugFromLabel, fandomGalleries, readFandomImage, readPromotionalGallery, resolveFiles } from "./fandom";
import { avatarFileExtension, avatarMime } from "./files";

type Entry = { id: string; slug: string };
export type FandomImportProgress = { phase: "reading" | "downloading" | "done"; done: number; total: number };
export type FandomImportResult = { added: number; failed: number; unmatched: string[] };

/**
 * Collects era photo suggestions in the admin's browser: reads the member galleries, downloads a
 * 640px copy of each new photo, stores it in our bucket and records it as a private suggestion.
 */
export async function importFandomSuggestions(
  members: Entry[], eras: Entry[], known: Set<string>, onProgress: (progress: FandomImportProgress) => void,
): Promise<FandomImportResult> {
  const eraBySlug = new Map(eras.map((era) => [era.slug, era.id]));
  const unmatched = new Set<string>();
  const pending: { member: string; era: string; file: string; caption: string; position: number }[] = [];

  onProgress({ phase: "reading", done: 0, total: members.length });
  for (const [index, member] of members.entries()) {
    const page = fandomGalleries[member.slug];
    if (page) {
      for (const photo of await readPromotionalGallery(page)) {
        const era = eraBySlug.get(eraSlugFromLabel(photo.label));
        if (era) pending.push({ member: member.id, era, file: photo.file, caption: photo.caption, position: photo.position });
        else unmatched.add(photo.label);
      }
    }
    onProgress({ phase: "reading", done: index + 1, total: members.length });
  }

  const files = await resolveFiles(pending.map((item) => item.file));
  const todo = pending.flatMap((item) => {
    const found = files.get(item.file.replace(/_/g, " "));
    return found && !known.has(found.page) ? [{ ...item, ...found }] : [];
  });

  const db = createClient();
  const bucket = db.storage.from("archive-images");
  let added = 0;
  let failed = 0;
  let next = 0;
  onProgress({ phase: "downloading", done: 0, total: todo.length });

  async function worker() {
    while (next < todo.length) {
      const item = todo[next++];
      try {
        const bytes = await readFandomImage(item.image);
        const ext = avatarFileExtension(bytes);
        if (!ext) throw new Error("Unsupported image");
        const digest = await crypto.subtle.digest("SHA-256", bytes);
        const hash = Array.from(new Uint8Array(digest).slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
        const path = `avatars/catalog/${hash}.${ext}`;
        const upload = await bucket.upload(path, new Blob([bytes], { type: avatarMime[ext] }), { cacheControl: "31536000", upsert: false });
        if (upload.error && coverStorageResult(upload.error) !== "existing") throw upload.error;
        const { error } = await db.from("community_era_avatar_candidates").insert({
          member_id: item.member, era_id: item.era, storage_path: path,
          source_url: item.page, caption: item.caption || null, position: item.position,
        });
        if (error && error.code !== "23505") throw error;
        added += 1;
      } catch (error) {
        console.error("Fandom suggestion failed", item.file, error);
        failed += 1;
      }
      onProgress({ phase: "downloading", done: added + failed, total: todo.length });
    }
  }

  await Promise.all(Array.from({ length: 4 }, worker));
  onProgress({ phase: "done", done: todo.length, total: todo.length });
  return { added, failed, unmatched: [...unmatched].sort() };
}
