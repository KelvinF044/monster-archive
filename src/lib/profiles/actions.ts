"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionClaims } from "@/lib/auth/session";
import { MEMBER_ACCENTS } from "@/lib/design/colors";
import { createClient } from "@/lib/supabase/server";
import { handleProblem, signupName, tidyHandle, type HandleProblem } from "./handle";
import { themeStyles } from "./model";

export type ProfileState = {
  result?: "invalid" | "invalidAvatar" | "unavailable";
  /** About the username only, with the name it is about. Shown next to the field. */
  handleError?: HandleProblem | "taken";
  handle?: string;
};

/** First visit: only the username. The full form fills in the rest later. */
export async function createProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const claims = await getSessionClaims();
  if (!claims) return { result: "unavailable" };

  const handle = tidyHandle(String(form.get("handle") ?? ""));

  // The database function replaces a profile that exists. This form has nothing to put in its place,
  // so an account that already has one (another tab, a second click) just sees it.
  const db = await createClient();
  const current = await db.from("community_profiles").select("user_id").eq("user_id", claims.sub).maybeSingle();
  if (current.error) return { result: "unavailable" };
  if (current.data) {
    revalidatePath("/account");
    redirect("/account");
  }

  const problem = handleProblem(handle);
  if (problem) return { handleError: problem, handle };

  // The bias comes from the device: anything that is not a member of the catalog is left empty.
  const bias = String(form.get("bias") ?? "");
  const member = Object.hasOwn(MEMBER_ACCENTS, bias)
    ? await db.from("members").select("id").eq("slug", bias).eq("is_active", true).maybeSingle()
    : null;

  const { error } = await db.rpc("save_community_profile_with_avatar", {
    profile_handle: handle,
    profile_display_name: signupName(claims.user_metadata) || handle,
    profile_bio: "",
    profile_avatar_member_id: null,
    profile_avatar_era_id: null,
    profile_bias_member_id: member?.data?.id ?? null,
    profile_favorite_era_id: null,
    profile_theme: "violet",
    profile_is_public: false,
    profile_share_favorites: false,
    profile_share_history: false,
  });

  if (error?.code === "23505") return { handleError: "taken", handle };
  if (error) return { result: "unavailable" };

  revalidatePath("/account");
  redirect("/account?status=profile-created");
}

export async function saveProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const claims = await getSessionClaims();
  if (!claims) return { result: "unavailable" };

  const field = (name: string) => String(form.get(name) ?? "").trim();
  const handle = tidyHandle(field("handle"));
  const displayName = field("displayName");
  const bio = field("bio");
  const theme = field("theme");
  const avatar = field("avatarMember");
  const avatarEra = field("avatarEra");
  const avatarEraId = avatarEra === "default" ? "" : avatarEra;
  const bias = field("bias");
  const era = field("era");

  const uuid = /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
  const problem = handleProblem(handle);
  if (problem) return { handleError: problem, handle };
  if (
    !displayName || displayName.length > 40 || bio.length > 280
    || !Object.hasOwn(themeStyles, theme) || [avatar, avatarEraId, bias, era].some((id) => id && !uuid.test(id))
  ) return { result: "invalid" };
  if (Boolean(avatarEra) !== Boolean(avatar)) return { result: "invalidAvatar" };

  const db = await createClient();
  if (avatarEra === "default") {
    const { data: current, error } = await db.from("community_profiles")
      .select("avatar_member_id").eq("user_id", claims.sub).maybeSingle();
    if (error) return { result: "unavailable" };
    if (current?.avatar_member_id !== avatar) return { result: "invalidAvatar" };
  }

  const { error } = await db.rpc("save_community_profile_with_avatar", {
    profile_handle: handle,
    profile_display_name: displayName,
    profile_bio: bio,
    profile_avatar_member_id: avatar || null,
    profile_avatar_era_id: avatarEraId || null,
    profile_bias_member_id: bias || null,
    profile_favorite_era_id: era || null,
    profile_theme: theme,
    profile_is_public: form.get("visibility") === "public",
    profile_share_favorites: form.get("shareFavorites") === "on",
    profile_share_history: form.get("shareHistory") === "on",
  });

  if (error?.code === "23505") return { handleError: "taken", handle };
  if (error?.code === "23514" && error.message === "Invalid avatar era for this member") {
    return { result: "invalidAvatar" };
  }
  if (error?.code === "23514" || error?.code === "23503") return { result: "invalid" };
  if (error) return { result: "unavailable" };

  revalidatePath("/account");
  redirect("/account?status=profile-saved");
}
