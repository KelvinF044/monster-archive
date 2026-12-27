import type { Metadata } from "next";

import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";

import HomeHero from "@/components/HomeHero";
import HomeCatalog, {
  type HomeCollection,
} from "@/components/HomeCatalog";
import HomeAboutFooter from "@/components/HomeAboutFooter";
import HomeEditorial from "@/components/HomeEditorial";
import HomeFresh from "@/components/HomeFresh";
import HomeHighlight from "@/components/HomeHighlight";
import HighlightIntro from "@/components/HighlightIntro";
import { HomeEditorialSkeleton, HomeFreshSkeleton } from "@/components/Skeletons";
import SeasonCard from "@/components/season/SeasonCard";
import { currentHighlight, HIGHLIGHT_COOKIE, HIGHLIGHT_INTRO_COOKIE } from "@/lib/home/highlight";
import HomeVotes from "@/components/votes/HomeVotes";
import { loadCurrentVotes } from "@/lib/votes/data";
import GuideCard from "@/components/shows/GuideCard";
import { loadGuideCards } from "@/lib/shows/data";
import { guideIsCurrent } from "@/lib/shows/model";
import { getAccount } from "@/lib/auth/session";
import { getContinueWatching, getRecentVideos } from "@/lib/watch/recent";
import { homeNews, homeEvents } from "@/lib/editorial/data";
import { loadMoments } from "@/lib/on-this-day/data";
import { archiveToday, momentsOn, pastDates } from "@/lib/on-this-day/model";

import { createClient, createStatelessAuthClient } from "@/lib/supabase/server";
import { getTranslate } from "@/lib/i18n/server";
import { DEFAULT_SOCIAL_IMAGE, pageAddresses, SITE_NAME, socialLocales } from "@/lib/seo";

/** Home title and description in the visitor's language (a shared /pt link previews in Portuguese). */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate();
  await connection();
  const title = t("MONSTER ARCHIVE | Arquivo de fãs do BABYMONSTER", "MONSTER ARCHIVE | BABYMONSTER Fan Archive");
  const description = t("Arquivo independente feito por fãs do BABYMONSTER. Perfis das integrantes, apresentações, MVs, agenda e momentos marcantes de cada era.", "An independent, fan-made archive dedicated to BABYMONSTER. Explore member profiles, performances, music videos, and memorable moments from every era.");
  const { url, alternates } = pageAddresses("/", t.lang);
  return {
    title: { absolute: title },
    description,
    alternates,
    openGraph: {
      type: "website", url, siteName: SITE_NAME, title, description, images: [DEFAULT_SOCIAL_IMAGE],
      ...socialLocales(t.lang),
    },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_SOCIAL_IMAGE.url] },
  };
}

function HomeFallback() {
  return (
    <main className="min-h-screen bg-transparent text-white">
      <section className="min-h-[650px] overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#151020] via-[#0c0c12] to-[#07060b] px-6 py-28 md:min-h-[760px] md:py-36">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="mb-8 h-3 w-64 rounded bg-white/10" />

          <div className="h-28 max-w-4xl rounded bg-white/5" />

          <div className="mt-8 h-5 max-w-xl rounded bg-white/10" />

          <div className="mt-10 flex gap-4">
            <div className="h-14 w-48 rounded bg-white/10" />
            <div className="h-14 w-44 rounded bg-white/5" />
          </div>
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  // Mantém os dados dinâmicos protegidos pelo Suspense.
  await connection();

  const supabase = await createClient();

  const now = new Date();
  const mark = currentHighlight(now);
  const saved = await cookies();
  const count = (result: { count: number | null; error: unknown }) => (result.error ? null : result.count);
  const [heroResult, collectionsResult, videosCount, eventsCount, nextEvents, latest] = await Promise.all([
    supabase
      .from("site_assets")
      .select("image_url")
      .eq("asset_key", "home_hero")
      .maybeSingle(),

    supabase
      .from("watch_collections")
      .select(`
        id,
        slug,
        title,
        category,
        label,
        description,
        display_order,
        cover_image_url,
        cover_image_alt
      `)
      .eq("is_active", true)
      .order("display_order", { ascending: true }),

    supabase.from("watch_videos").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("agenda_events").select("id", { count: "exact", head: true }).eq("status", "published").lte("published_at", now.toISOString()),
    homeEvents(now).catch(() => []),
    getRecentVideos(supabase, { limit: 1 }),
  ]);

  const stats = { videos: count(videosCount), events: count(eventsCount) };

  if (heroResult.error) {
    console.error(
      "Error loading Home image:",
      heroResult.error.message
    );
  }

  if (collectionsResult.error) {
    console.error(
      "Error loading Home collections:",
      collectionsResult.error.message
    );
  }

  const heroImage = heroResult.data?.image_url ?? null;

  const collections = (
    collectionsResult.data ?? []
  ) as HomeCollection[];

  const collectionsError = Boolean(collectionsResult.error);

  return (
    <main className="min-h-screen bg-transparent text-white">
      {mark?.intro && <HighlightIntro highlight={mark.highlight} image={heroImage} seen={saved.get(HIGHLIGHT_INTRO_COOKIE)?.value ?? ""} />}

      <HomeHero heroImage={heroImage} stats={stats} nextEvent={nextEvents[0] ?? null} latest={latest?.[0] ?? null} now={now.toISOString()} />

      <SeasonCard />

      {mark && <HomeHighlight highlight={mark.highlight} closed={saved.get(HIGHLIGHT_COOKIE)?.value ?? ""} />}

      <Suspense fallback={null}>
        <HomeGuideContent />
      </Suspense>

      <Suspense fallback={null}>
        <HomeVotesContent />
      </Suspense>

      <Suspense fallback={<HomeEditorialSkeleton />}>
        <HomeEditorialContent />
      </Suspense>

      <Suspense fallback={<HomeFreshSkeleton />}>
        <HomeFreshContent />
      </Suspense>

      <HomeCatalog
        collections={collections}
        collectionsError={collectionsError}
      />

      <HomeAboutFooter />
    </main>
  );
}

async function HomeEditorialContent() {
  const now = new Date();
  const today = archiveToday(now);
  const [news, events, moments] = await Promise.allSettled([homeNews(), homeEvents(now), loadMoments(createStatelessAuthClient(), now, pastDates(today.slice(5), today))]);
  // The birthday has its own party on the Home, with the countdown and the theme.
  const past = moments.status === "fulfilled" ? momentsOn(moments.value, today.slice(5), today).filter((moment) => moment.kind !== "birthday") : [];

  return (
    <HomeEditorial
      news={news.status === "fulfilled" ? news.value : null}
      events={events.status === "fulfilled" ? events.value : null}
      moments={past.slice(0, 3)}
      momentCount={past.length}
      today={today}
      now={now.toISOString()}
    />
  );
}

async function HomeVotesContent() {
  const supabase = await createClient();
  const now = new Date();
  const votes = await loadCurrentVotes(supabase, now, 0).catch(() => []);
  return votes.length ? <HomeVotes votes={votes} now={now.toISOString()} /> : null;
}

/** The show guide comes to the Home in the month before the show and stays a few days after it, for the setlist. */
async function HomeGuideContent() {
  const supabase = await createClient();
  const now = new Date();
  const guides = (await loadGuideCards(supabase).catch(() => [])).filter((guide) => guideIsCurrent(guide, now, 30, 5));
  if (!guides.length) return null;
  return (
    <div className="mx-auto max-w-7xl space-y-3 px-4 pt-6 sm:px-6">
      {guides.map((guide) => <GuideCard key={guide.slug} guide={guide} now={now.toISOString()} />)}
    </div>
  );
}

async function HomeFreshContent() {
  const supabase = await createClient();
  const account = await getAccount();
  const [recent, continueWatching] = await Promise.all([
    getRecentVideos(supabase, { limit: 8 }),
    account ? getContinueWatching(supabase, account.claims.sub) : Promise.resolve([]),
  ]);

  return <HomeFresh recent={recent ?? []} continueWatching={continueWatching} />;
}
