import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import AdminEraPhotoSuggestions, { type SuggestionData } from "@/components/AdminEraPhotoSuggestions";
import AdminText from "@/components/AdminText";
import { AdminPageHeader } from "@/components/admin-ui";
import { getAccount } from "@/lib/auth/session";
import { avatarImageFields, avatarImageUrl } from "@/lib/profiles/avatar-images";
import { createClient } from "@/lib/supabase/server";

// Fetching suggestions downloads several images in one action.
export const maxDuration = 60;

export default async function EraPhotosPage() {
  await connection();
  const account = await getAccount();
  if (account?.role !== "admin") redirect("/admin/login?access=denied");

  const db = await createClient();
  const [members, eras, current, candidates] = await Promise.all([
    db.from("members").select("id,slug,name").eq("is_active", true).order("display_order"),
    db.from("watch_eras").select("id,slug,name").eq("is_active", true).order("display_order").order("name"),
    db.from("community_era_avatars").select(`member_id,era_id,${avatarImageFields}`).eq("is_active", true),
    db.from("community_era_avatar_candidates")
      .select("id,member_id,era_id,storage_path,source_url,caption,position,dismissed")
      .order("position"),
  ]);

  const failed = members.error || eras.error || current.error || candidates.error;
  const bucket = db.storage.from("archive-images");
  const data: SuggestionData | null = failed ? null : {
    members: members.data,
    eras: eras.data,
    current: current.data.flatMap((photo) => {
      const imageUrl = avatarImageUrl(db, photo);
      return imageUrl ? [{ memberId: photo.member_id, eraId: photo.era_id, imageUrl, reference: photo.storage_path ?? photo.archive_image_url }] : [];
    }),
    candidates: candidates.data.map((row) => ({
      id: row.id, memberId: row.member_id, eraId: row.era_id, storagePath: row.storage_path,
      imageUrl: bucket.getPublicUrl(row.storage_path).data.publicUrl,
      sourceUrl: row.source_url, caption: row.caption, dismissed: row.dismissed,
    })),
  };

  return (
    <main className="min-h-screen bg-[#08090d] px-4 py-10 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <AdminPageHeader
          eyebrow="MONSTER ARCHIVE / VISUAL STUDIO"
          title="Era photos for avatars"
          description="Suggestions come from the member galleries on the K-pop Fandom wiki (official YG promotional photos). Nothing is shown to fans until you choose a photo."
          actions={<Link href="/admin/visual" className="rounded-full border border-white/15 px-4 py-2 text-xs font-bold hover:bg-white/10"><AdminText>← Visual Studio</AdminText></Link>}
        />
        {data
          ? <AdminEraPhotoSuggestions data={data} />
          : <p role="alert" className="mt-8 text-sm text-red-300"><AdminText>The era photo catalog is temporarily unavailable.</AdminText></p>}
      </div>
    </main>
  );
}
