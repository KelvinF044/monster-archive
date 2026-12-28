
import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { members } from "@/data/members";
import { RELEASES, SONGS } from "@/lib/discography/content";
import { isEditorialIndexable } from "@/lib/editorial/metadata";
import { LANGUAGES, type Lang } from "@/lib/i18n/config";
import { hasLanguageAddress, languageUrls, pageUrl, SITE_URL } from "@/lib/i18n/paths";
import { loadGuideCards } from "@/lib/shows/data";
import { createClient, createStatelessAuthClient } from "@/lib/supabase/server";

const basePages: MetadataRoute.Sitemap = [
  {
    url: SITE_URL,
    changeFrequency: "weekly",
    priority: 1,
  },
  {
    url: `${SITE_URL}/members`,
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    url: `${SITE_URL}/start-here`,
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    url: `${SITE_URL}/discography`,
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    url: `${SITE_URL}/on-this-day`,
    changeFrequency: "daily",
    priority: 0.5,
  },
  {
    url: `${SITE_URL}/whats-new`,
    changeFrequency: "daily",
    priority: 0.7,
  },
  {
    url: `${SITE_URL}/app`,
    changeFrequency: "monthly",
    priority: 0.5,
  },
  {
    url: `${SITE_URL}/status/charts`,
    changeFrequency: "daily",
    priority: 0.7,
  },
  {
    url: `${SITE_URL}/status/trophies`,
    changeFrequency: "weekly",
    priority: 0.6,
  },
  ...["/ranking", "/ranking/members", "/ranking/songs"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  {
    url: `${SITE_URL}/votes`,
    changeFrequency: "daily",
    priority: 0.7,
  },
  ...["/games", "/games/monster-stage", "/games/daily-archive", "/games/monster-stage/daily"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  })),
  {
    url: `${SITE_URL}/watch`,
    changeFrequency: "weekly",
    priority: 0.9,
  },
];

/** Every page once per language, each entry naming the others. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await pages()).flatMap((page) => {
    const path = page.url.slice(SITE_URL.length) || "/";
    if (!hasLanguageAddress(path)) return [page];
    // The show guides are written only in English and Portuguese.
    const langs: Lang[] = path.startsWith("/shows/") ? ["en", "pt-BR"] : LANGUAGES.map((item) => item.code);
    return langs.map((lang) => ({ ...page, url: pageUrl(path, lang), alternates: { languages: languageUrls(path, langs) } }));
  });
}

/** The pages of the site, in English. */
async function pages(): Promise<MetadataRoute.Sitemap> {
  // Gera o sitemap no momento da requisição,
  // permitindo consultar os dados atuais do Supabase.
  await connection();

  // Perfis são definidos pela lista estática do projeto.
  const memberPages: MetadataRoute.Sitemap = members.map((member) => ({
    url: `${SITE_URL}/members/${encodeURIComponent(member.slug)}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const musicPages: MetadataRoute.Sitemap = [
    ...RELEASES.map((release) => `/discography/${release.slug}`),
    ...SONGS.map((song) => `/songs/${song.slug}`),
  ].map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: "weekly", priority: 0.7 }));

  const editorialPages: MetadataRoute.Sitemap = isEditorialIndexable
    ? [
        { url: `${SITE_URL}/news`, changeFrequency: "weekly", priority: 0.8 },
        { url: `${SITE_URL}/schedule`, changeFrequency: "weekly", priority: 0.8 },
      ]
    : [];
  const editorialItems = isEditorialIndexable ? await editorialEntries() : [];
  const guides = await loadGuideCards(createStatelessAuthClient()).catch(() => []);
  const guidePages: MetadataRoute.Sitemap = guides.map((guide) => ({ url: `${SITE_URL}/shows/${guide.slug}`, changeFrequency: "weekly", priority: 0.8 }));
  const fallbackSitemap = [...basePages, ...editorialPages, ...guidePages, ...musicPages, ...memberPages, ...editorialItems];

  try {
    const supabase = await createClient();

    // 1. Buscar somente coleções ativas.
    const { data: collectionsData, error: collectionsError } =
      await supabase
        .from("watch_collections")
        .select("id, slug")
        .eq("is_active", true);

    if (collectionsError) {
      console.error(
        "Sitemap: error loading active collections:",
        collectionsError.message
      );

      return fallbackSitemap;
    }

    const collections = collectionsData ?? [];

    const collectionPages: MetadataRoute.Sitemap = collections.map(
      (collection) => ({
        url: `${SITE_URL}/watch/${encodeURIComponent(collection.slug)}`,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    );

    // Não consultar relacionamentos se não houver coleções.
    if (collections.length === 0) {
      return [...fallbackSitemap, ...collectionPages];
    }

    const collectionIds = collections.map(
      (collection) => collection.id
    );

    // 2. Buscar os vídeos relacionados às coleções ativas.
    const { data: relationshipsData, error: relationshipsError } =
      await supabase
        .from("watch_video_collections")
        .select("collection_id, video_id")
        .in("collection_id", collectionIds);

    if (relationshipsError) {
      console.error(
        "Sitemap: error loading video relationships:",
        relationshipsError.message
      );

      return [...fallbackSitemap, ...collectionPages];
    }

    const relationships = relationshipsData ?? [];

    const videoIds = [
      ...new Set(relationships.map((item) => item.video_id)),
    ];

    // Não consultar vídeos se não houver relacionamentos.
    if (videoIds.length === 0) {
      return [...fallbackSitemap, ...collectionPages];
    }

    // 3. Buscar somente vídeos publicados.
    const { data: videosData, error: videosError } = await supabase
      .from("watch_videos")
      .select("id, slug")
      .in("id", videoIds)
      .eq("status", "published");

    if (videosError) {
      console.error(
        "Sitemap: error loading published videos:",
        videosError.message
      );

      return [...fallbackSitemap, ...collectionPages];
    }

    const videos = videosData ?? [];

    // 4. Criar mapas para confirmar cada relacionamento.
    const collectionsById = new Map(
      collections.map((collection) => [collection.id, collection])
    );

    const videosById = new Map(
      videos.map((video) => [video.id, video])
    );

    // Evitar URLs duplicadas caso um relacionamento seja repetido.
    const videoPagesByUrl = new Map<
      string,
      MetadataRoute.Sitemap[number]
    >();

    for (const relationship of relationships) {
      const collection = collectionsById.get(
        relationship.collection_id
      );

      const video = videosById.get(relationship.video_id);

      // Não incluir vídeos sem coleção ativa ou não publicados.
      if (!collection || !video) {
        continue;
      }

      const videoUrl =
        `${SITE_URL}/watch/` +
        `${encodeURIComponent(collection.slug)}/` +
        `${encodeURIComponent(video.slug)}`;

      videoPagesByUrl.set(videoUrl, {
        url: videoUrl,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }

    return [
      ...fallbackSitemap,
      ...collectionPages,
      ...videoPagesByUrl.values(),
    ];
  } catch (error) {
    console.error("Sitemap: unexpected generation error:", error);

    // Mantém as páginas estáticas disponíveis mesmo
    // quando o Supabase estiver temporariamente indisponível.
    return fallbackSitemap;
  }
}

// Each published news article and event, only where editorial pages are indexable.
async function editorialEntries(): Promise<MetadataRoute.Sitemap> {
  try {
    const supabase = await createClient();
    const now = new Date().toISOString();
    const [news, events] = await Promise.all([
      supabase.from("public_news_feed").select("slug, display_date").order("display_date", { ascending: false }).limit(1000),
      supabase.from("agenda_events").select("slug, updated_at").eq("status", "published").lte("published_at", now).limit(1000),
    ]);
    if (news.error) console.error("Sitemap: error loading news:", news.error.message);
    if (events.error) console.error("Sitemap: error loading events:", events.error.message);
    return [
      ...(news.data ?? []).map((article) => ({
        url: `${SITE_URL}/news/${encodeURIComponent(article.slug)}`,
        ...(article.display_date ? { lastModified: article.display_date } : {}),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
      ...(events.data ?? []).map((event) => ({
        url: `${SITE_URL}/schedule/${encodeURIComponent(event.slug)}`,
        ...(event.updated_at ? { lastModified: event.updated_at } : {}),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ];
  } catch (error) {
    console.error("Sitemap: unexpected editorial error:", error);
    return [];
  }
}
