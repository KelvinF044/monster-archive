import type { Metadata } from "next";
import Link from "@/components/SiteLink";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getTranslate, redirectPath } from "@/lib/i18n/server";
import { createClient, createStatelessAuthClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "MONSTER ARCHIVE", robots: { index: false, follow: false } };

type SearchParams = { url?: string | string[]; text?: string | string[]; title?: string | string[] };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/** Finds a YouTube video id in whatever the phone shared (YouTube puts the link in "text" or "url"). */
function youtubeId(shared: string) {
  const match = shared.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|live\/|embed\/))([A-Za-z0-9_-]{11})/);
  return match?.[1] ?? null;
}

async function isAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (typeof userId !== "string") return false;
  const { data: admin } = await supabase.from("admin_users").select("user_id").eq("user_id", userId).eq("is_active", true).maybeSingle();
  return Boolean(admin);
}

/**
 * Target of the Android "Share" menu (manifest share_target).
 * - Admin: the shared YouTube video opens in the admin import, ready to review.
 * - Fans: the video's page in the archive, when it is there.
 */
export default async function SharePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const t = await getTranslate();
  await connection();
  const params = await searchParams;
  const shared = [first(params.url), first(params.text), first(params.title)].join(" ");
  const id = youtubeId(shared);

  if (id) {
    if (await isAdmin()) redirect(`/admin/import?videos=${id}`);

    const db = createStatelessAuthClient();
    const { data: video } = await db.from("watch_videos").select("id, slug").eq("status", "published").eq("youtube_video_id", id).maybeSingle();
    if (video) {
      const { data: links } = await db.from("watch_video_collections").select("collection_id").eq("video_id", video.id);
      const ids = (links ?? []).map((link) => link.collection_id as string);
      const { data: collection } = ids.length
        ? await db.from("watch_collections").select("slug").eq("is_active", true).in("id", ids).order("display_order").limit(1).maybeSingle()
        : { data: null };
      if (collection) redirect(await redirectPath(`/watch/${encodeURIComponent(collection.slug)}/${encodeURIComponent(video.slug)}`));
    }
  }

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center px-6 py-16 text-center text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon-192.png" alt="" width={72} height={72} className="rounded-[18px]" />
      <h1 className="mt-6 text-3xl uppercase tracking-wide">
        {id ? t("Ainda não está no arquivo", "Not in the archive yet") : t("Nada para abrir", "Nothing to open")}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400">
        {id
          ? t("Esse vídeo ainda não foi adicionado ao Monster Archive.", "This video hasn't been added to Monster Archive yet.")
          : t("Compartilhe um link de vídeo do YouTube para abrir no app.", "Share a YouTube video link to open it in the app.")}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {id && (
          <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-bold text-white">
            {t("Abrir no YouTube", "Open on YouTube")}
          </a>
        )}
        <Link href="/watch" className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2.5 text-sm font-bold text-white">
          {t("Ver vídeos", "Browse videos")}
        </Link>
      </div>
    </main>
  );
}
