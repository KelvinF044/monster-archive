"use client";

import Link from "next/link";

import { formatShortDate, RecentVideoCard } from "@/components/HomeFresh";
import { useLanguage } from "@/components/LanguageProvider";
import type { RecentVideo } from "@/lib/watch/recent";

type Item = { href: string; title_pt: string | null; title_en: string | null; date: string | null; image: string | null };

const copy = {
  "pt-BR": {
    label: "MONSTER ARCHIVE / NOVIDADES",
    title: "Novidades no acervo",
    intro: (days: number) => `Os vídeos e notícias mais recentes pela data oficial, e os eventos que entraram na agenda nos últimos ${days} dias.`,
    videos: "Vídeos mais recentes",
    news: "Notícias",
    events: "Novos na agenda",
    added: "Publicado em",
    event: "Data do evento",
    emptyVideos: "Nenhum vídeo publicado ainda.",
    empty: "Nada novo neste período.",
    failed: "Não foi possível carregar esta parte agora.",
    allVideos: "Ver todos os vídeos",
  },
  en: {
    label: "MONSTER ARCHIVE / WHAT'S NEW",
    title: "What's new in the archive",
    intro: (days: number) => `The newest videos and news by official date, and events added to the schedule in the last ${days} days.`,
    videos: "Latest videos",
    news: "News",
    events: "New on the schedule",
    added: "Released",
    event: "Event date",
    emptyVideos: "No videos published yet.",
    empty: "Nothing new in this period.",
    failed: "This part could not be loaded right now.",
    allVideos: "Browse all videos",
  },
};

const box = "rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-zinc-400";

export default function WhatsNewView({ days, videos, news, events }: { days: number; videos: RecentVideo[] | null; news: Item[] | null; events: Item[] | null }) {
  const { locale } = useLanguage();
  const text = copy[locale === "pt-BR" ? "pt-BR" : "en"];
  const title = (item: Item) => (locale === "pt-BR" ? item.title_pt || item.title_en : item.title_en || item.title_pt) ?? "";

  const list = (items: Item[] | null, dateLabel?: string) => !items ? <p className={box}>{text.failed}</p> : !items.length ? <p className={box}>{text.empty}</p> : (
    <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.03]">
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="flex items-center gap-4 px-4 py-3 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-purple-400">
            {item.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded object-cover" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold tracking-widest text-zinc-400">{dateLabel ? `${dateLabel.toUpperCase()} ` : ""}{formatShortDate(item.date, locale)}</span>
              <span className="mt-1 block line-clamp-2 text-sm font-semibold text-zinc-100">{title(item)}</span>
            </span>
            <span aria-hidden="true" className="text-purple-300">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <main className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <p className="mb-5 text-xs font-bold tracking-[0.3em] text-purple-400">{text.label}</p>
        <h1 className="text-4xl font-black md:text-6xl">{text.title}</h1>
        <p className="mt-4 max-w-2xl text-zinc-400">{text.intro(days)}</p>

        <section aria-labelledby="new-videos" className="mt-14">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="new-videos" className="text-2xl font-black">{text.videos}{videos?.length ? <span className="ml-2 text-base font-bold text-zinc-400">{videos.length}</span> : null}</h2>
            <Link href="/watch" className="text-sm font-bold text-purple-300 hover:text-purple-200">{text.allVideos} <span aria-hidden="true">→</span></Link>
          </div>
          {!videos ? <p className={box}>{text.failed}</p> : !videos.length ? <p className={box}>{text.emptyVideos}</p> : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {videos.map((video, index) => <RecentVideoCard key={video.id} video={video} label={text.added.toUpperCase()} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 300px" priority={index === 0} />)}
            </div>
          )}
        </section>

        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          <section aria-labelledby="new-news">
            <h2 id="new-news" className="mb-5 text-2xl font-black">{text.news}</h2>
            {list(news)}
          </section>
          <section aria-labelledby="new-events">
            <h2 id="new-events" className="mb-5 text-2xl font-black">{text.events}</h2>
            {list(events, text.event)}
          </section>
        </div>
      </div>
    </main>
  );
}
