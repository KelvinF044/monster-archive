import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { FavoriteCard } from "@/lib/favorites/data";
import type { Profile, Sharing } from "./model";
import { avatarImageFields, avatarImageUrl, type AvatarImage } from "./avatar-images";

export type OwnedProfile = Profile & { moderation_hidden: boolean };

type ProfileDb = Awaited<ReturnType<typeof createClient>>;

const fields = "handle,display_name,bio,avatar_member_id,avatar_era_id,bias_member_id,favorite_era_id,theme,is_public";

type AvatarPhoto = AvatarImage & { member_id: string; era_id: string };

async function getAvatarPhotos(db: ProfileDb, profile?: Profile) {
  const photos = db.from("community_era_avatars").select(`member_id,era_id,${avatarImageFields}`).eq("is_active", true);
  if (!profile) return photos.returns<AvatarPhoto[]>();
  if (!profile.avatar_member_id || !profile.avatar_era_id) return { data: [], error: null };
  return photos.eq("member_id", profile.avatar_member_id).eq("era_id", profile.avatar_era_id).returns<AvatarPhoto[]>();
}

async function getCatalog(db: ProfileDb, profile?: Profile) {
  const [members, eras, photos] = await Promise.all([
    db.from("members").select("id,name,slug,image_url").eq("is_active", true).order("display_order"),
    db.from("watch_eras").select("id,name,slug").eq("is_active", true).order("display_order").order("name"),
    getAvatarPhotos(db, profile),
  ]);

  if (members.error || eras.error || (!profile && photos.error)) return null;
  const avatars = (photos.data ?? []).flatMap((photo) => {
    const image_url = avatarImageUrl(db, photo);
    return image_url ? [{ member_id: photo.member_id, era_id: photo.era_id, image_url }] : [];
  });
  return { members: members.data, eras: eras.data, avatars };
}

export type ProfileCatalog = NonNullable<Awaited<ReturnType<typeof getCatalog>>>;

export async function getOwnProfile(userId: string) {
  const db = await createClient();
  const [profile, sharing, catalog] = await Promise.all([
    db.from("community_profiles").select(`${fields},moderation_hidden`).eq("user_id", userId).maybeSingle<OwnedProfile>(),
    db.from("community_profile_settings")
      .select("share_favorites,share_history")
      .eq("user_id", userId).maybeSingle<Sharing>(),
    getCatalog(db),
  ]);

  if (profile.error || sharing.error || !catalog) return null;
  return { profile: profile.data, sharing: sharing.data, catalog };
}

export async function getPublicProfile(handle: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Public profile database unavailable");

  // Resolve the page with the same permissions for owners, staff and visitors.
  const db = createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
  const { data: profile, error } = await db.from("community_profiles")
    .select(fields).eq("handle", handle).maybeSingle<Profile>();
  if (error) throw new Error("Unable to read public profile");
  if (!profile) return null;

  const [catalog, favorites, history] = await Promise.all([
    getCatalog(db, profile),
    db.rpc("get_shared_community_favorites", { profile_handle: profile.handle }),
    db.rpc("get_shared_community_watch_history", { profile_handle: profile.handle }),
  ]);
  if (!catalog) throw new Error("Unable to read profile catalog");
  return {
    profile, catalog,
    favorites: Array.isArray(favorites.data) ? favorites.data as FavoriteCard[] : [],
    history: Array.isArray(history.data) ? history.data as FavoriteCard[] : [],
  };

}

/** Counters shown on the account header. Each one is null when it could not be read. */
export async function getAccountStats(userId: string) {
  const db = await createClient();
  const count = (table: string) => db.from(table).select("user_id", { count: "exact", head: true }).eq("user_id", userId)
    .then(({ count: total, error }) => (error ? null : total ?? 0));
  const [favorites, lists, watched] = await Promise.all([
    count("community_favorites"),
    count("community_video_lists"),
    count("community_watch_history"),
  ]);
  return { favorites, lists, watched };
}

/** The photo shown for a profile: the chosen era photo, else the member's main photo. */
export function profileAvatarUrl(profile: { avatar_member_id: string | null; avatar_era_id: string | null } | null, catalog: ProfileCatalog) {
  if (!profile?.avatar_member_id) return null;
  return catalog.avatars.find((photo) => photo.member_id === profile.avatar_member_id && photo.era_id === profile.avatar_era_id)?.image_url
    ?? catalog.members.find((member) => member.id === profile.avatar_member_id)?.image_url ?? null;
}
