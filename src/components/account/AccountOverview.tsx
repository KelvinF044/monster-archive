"use client";

import Link from "@/components/SiteLink";
import type { CSSProperties, ReactNode } from "react";

import CelebrationCard from "@/components/editorial/CelebrationCard";
import { formatShortDate } from "@/components/HomeFresh";
import { useLanguage } from "@/components/LanguageProvider";
import YouTubeThumbnail from "@/components/YouTubeThumbnail";
import { eraAccent, memberAccent } from "@/lib/design/colors";
import { formatPlaybackPosition, historyHref } from "@/lib/history/model";
import { listsHref, ownerListHref } from "@/lib/lists/model";
import type { AccountOverview as Overview } from "@/lib/profiles/overview";
import Icon from "@/components/Icon";

const copy = {
  "pt-BR": {
    continue: "Continuar assistindo", history: "Ver histórico", resume: "Continuar em",
    bias: "Da sua bias", biasVideos: "Vídeos mais recentes", biasEvents: "Próximos eventos", profile: "Ver perfil",
    noEvents: "Nenhum evento marcado por enquanto.",
    favorites: "Seus favoritos", allFavorites: "Ver todos",
    lists: "Suas listas", allLists: "Ver listas", newList: "+ Nova lista", public: "Pública", private: "Privada",
    emptyTitle: "Seu espaço ainda está vazio",
    emptyText: "Assista vídeos, toque no coração para favoritar e escolha sua bias em Editar perfil. Tudo aparece aqui.",
    summary: "Seu resumo de fã", videos: "vídeos assistidos", finished: "até o fim", minutes: "minutos de BABYMONSTER",
    game: "Arquivo Diário", gameStreak: "dias seguidos acertando", gameWins: "acertos", gameLongest: "melhor sequência", gamePlay: "Jogar hoje",
    topMember: "Integrante que você mais vê", topEra: "Era que você mais vê", summaryNote: "Calculado com o seu histórico.",
    explore: "Explorar vídeos", chooseBias: "Escolha sua bias em Editar perfil para ver os vídeos e a agenda dela aqui.",
  },
  en: {
    continue: "Continue watching", history: "View history", resume: "Resume at",
    bias: "From your bias", biasVideos: "Latest videos", biasEvents: "Upcoming events", profile: "View profile",
    noEvents: "No events scheduled for now.",
    favorites: "Your favorites", allFavorites: "See all",
    lists: "Your lists", allLists: "See lists", newList: "+ New list", public: "Public", private: "Private",
    emptyTitle: "Your space is still empty",
    emptyText: "Watch videos, tap the heart to save favorites and pick your bias in Edit profile. Everything shows up here.",
    summary: "Your fan summary", videos: "videos watched", finished: "to the end", minutes: "minutes of BABYMONSTER",
    game: "Daily Archive", gameStreak: "days in a row", gameWins: "wins", gameLongest: "longest streak", gamePlay: "Play today",
    topMember: "Member you watch the most", topEra: "Era you watch the most", summaryNote: "Based on your watch history.",
    explore: "Explore videos", chooseBias: "Pick your bias in Edit profile to see her videos and schedule here.",
  },
};

const row = "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4";
const card = "group block w-[70%] shrink-0 snap-start overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-purple-400/50 focus-visible:outline-2 focus-visible:outline-purple-400 sm:w-auto";
const more = "shrink-0 text-sm font-bold text-purple-300 hover:text-purple-200";

function Section({ id, title, link, children, accent }: { id: string; title: ReactNode; link?: ReactNode; children: ReactNode; accent?: string }) {
  return (
    <section aria-labelledby={id} className="min-w-0 space-y-3" style={accent ? { "--accent": accent } as CSSProperties : undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={id} className="text-xl font-black sm:text-2xl">{title}</h2>
        {link}
      </div>
      {children}
    </section>
  );
}

function VideoCard({ href, title, videoId, thumbnail, badge }: { href: string; title: string; videoId: string; thumbnail: string | null; badge?: string }) {
  return (
    <Link href={href} prefetch={false} className={card}>
      <div className="relative">
        <YouTubeThumbnail videoId={videoId} thumbnailUrl={thumbnail} alt="" sizes="(max-width: 639px) 72vw, 320px" fallbackGradient="from-purple-950 to-black" />
        {badge && <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-0.5 text-[11px] font-bold">{badge}</span>}
      </div>
      <p className="line-clamp-2 p-3 text-sm font-bold leading-snug group-hover:text-purple-100">{title}</p>
    </Link>
  );
}

export default function AccountOverview({ data, hasBias }: { data: Overview; hasBias: boolean }) {
  const { locale, t } = useLanguage();
  const text = t.all(copy[locale]);
  const bias = data.bias;
  const summary = data.summary;
  const game = data.game;
  const empty = !summary && !game && !data.continueWatching.length && !data.favorites.length && !data.lists.length && !bias;

  if (empty) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
        <p className="text-lg font-black">{text.emptyTitle}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-300">{text.emptyText}</p>
        <Link href="/watch" className="mt-4 inline-block rounded-full bg-purple-600 px-5 py-2.5 text-sm font-bold hover:bg-purple-500">{text.explore}</Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {summary && (
        <section aria-labelledby="overview-summary" className="rounded-2xl border border-white/10 bg-gradient-to-br from-purple-950/60 via-[#140f1f] to-[#0d0a14] p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="overview-summary" className="text-xl font-black sm:text-2xl">{text.summary}</h2>
            <span className="text-[11px] text-zinc-400">{text.summaryNote}</span>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <li className="min-w-0 rounded-xl bg-white/[0.04] p-3">
              <p className="text-2xl font-black tabular-nums">{summary.watched}</p>
              <p className="text-xs text-zinc-400">{text.videos}{summary.completed ? ` · ${summary.completed} ${text.finished}` : ""}</p>
            </li>
            <li className="min-w-0 rounded-xl bg-white/[0.04] p-3">
              <p className="text-2xl font-black tabular-nums">{summary.minutes}</p>
              <p className="text-xs text-zinc-400">{text.minutes}</p>
            </li>
            {summary.topMember && (
              <li className="min-w-0 rounded-xl p-3" style={{ background: `color-mix(in oklab, ${memberAccent(summary.topMember.slug)} 16%, transparent)` }}>
                <p className="break-words text-lg font-black leading-tight sm:text-2xl" style={{ color: memberAccent(summary.topMember.slug) }}>{summary.topMember.name}</p>
                <p className="text-xs text-zinc-300">{text.topMember}</p>
              </li>
            )}
            {summary.topEra && (
              <li className="min-w-0 rounded-xl p-3" style={{ background: `color-mix(in oklab, ${eraAccent(summary.topEra.slug)} 16%, transparent)` }}>
                <p className="break-words text-lg font-black leading-tight sm:text-2xl" style={{ color: eraAccent(summary.topEra.slug) }}>{summary.topEra.name}</p>
                <p className="text-xs text-zinc-300">{text.topEra}</p>
              </li>
            )}
          </ul>
        </section>
      )}
      {game && (
        <section aria-labelledby="overview-game" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="min-w-0">
            <h2 id="overview-game" className="text-lg font-black">{text.game}</h2>
            <p className="mt-1 text-sm text-zinc-300">
              <span className="text-2xl font-black tabular-nums text-white"><Icon name="flame" className="text-amber-300" /> {game.streak}</span> {text.gameStreak}
              <span className="text-zinc-400"> · </span>{game.wins} {text.gameWins}
              <span className="text-zinc-400"> · </span>{game.longest} {text.gameLongest}
            </p>
          </div>
          <Link href="/games/daily-archive" className="rounded-full bg-purple-600 px-4 py-2 text-sm font-bold hover:bg-purple-500">{text.gamePlay} →</Link>
        </section>
      )}
      {data.continueWatching.length > 0 && (
        <Section id="overview-continue" title={text.continue} link={<Link href={historyHref} className={more}>{text.history} →</Link>}>
          <div className={row}>
            {data.continueWatching.map((video) => (
              <VideoCard key={video.id} href={video.href} title={video.title} videoId={video.youtube_video_id} thumbnail={video.thumbnail_url}
                badge={`▶ ${text.resume} ${formatPlaybackPosition(video.position_seconds)}`} />
            ))}
          </div>
        </Section>
      )}

      {bias ? (
        <Section id="overview-bias" accent={memberAccent(bias.slug)}
          title={<>{text.bias} <span style={{ color: memberAccent(bias.slug) }}>{bias.name}</span></>}
          link={<Link href={`/members/${bias.slug}`} className={more}>{text.profile} →</Link>}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            {bias.highlights.latest.length > 0 && (
              <div className="min-w-0">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">{text.biasVideos}</p>
                <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0">
                  {bias.highlights.latest.map((video) => (
                    <VideoCard key={video.id} href={video.href} title={video.title} videoId={video.youtube_video_id} thumbnail={video.thumbnail_url}
                      badge={formatShortDate(video.published_at, t)} />
                  ))}
                </div>
              </div>
            )}
            <div className="min-w-0">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">{text.biasEvents}</p>
              {bias.celebrations.length > 0 && (
                <div className="mb-2 grid grid-cols-2 gap-2">
                  {bias.celebrations.map((item) => (
                    <CelebrationCard key={`${item.kind}-${item.slug}-${item.date}`} item={item} members={bias.members} />
                  ))}
                </div>
              )}
              {bias.highlights.events.length > 0 && (
                <ul className="space-y-2">
                  {bias.highlights.events.map((event) => (
                    <li key={event.href}>
                      <Link href={event.href} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-[color:var(--accent)]">
                        <span className="chip chip-accent shrink-0">{formatShortDate(event.date, t)}</span>
                        <span className="line-clamp-2 text-sm font-semibold">{t.pick({ pt: event.title_pt, en: event.title_en })}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {!bias.celebrations.length && !bias.highlights.events.length && <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-zinc-400">{text.noEvents}</p>}
            </div>
          </div>
        </Section>
      ) : !hasBias && <p className="rounded-xl border border-dashed border-white/15 p-4 text-center text-sm text-zinc-400">{text.chooseBias}</p>}

      {data.favorites.length > 0 && (
        <Section id="overview-favorites" title={text.favorites} link={<Link href="/library" className={more}>{text.allFavorites} →</Link>}>
          <div className={row}>
            {data.favorites.slice(0, 4).map((video) => (
              <VideoCard key={video.id} href={video.href} title={video.title} videoId={video.youtube_video_id} thumbnail={video.thumbnail_url} badge="♥" />
            ))}
          </div>
        </Section>
      )}

      <Section id="overview-lists" title={text.lists} link={<Link href={listsHref} className={more}>{text.allLists} →</Link>}>
        <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {data.lists.map((list) => (
            <Link key={list.id} href={ownerListHref(list.id)} className="shrink-0 snap-start rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 hover:border-purple-400/60">
              <span className="block max-w-48 truncate text-sm font-bold">{list.title}</span>
              <span className="text-[11px] text-zinc-400">{list.is_public ? text.public : text.private}</span>
            </Link>
          ))}
          <Link href={`${listsHref}#new-list`} className="grid shrink-0 snap-start place-items-center rounded-2xl border border-dashed border-purple-400/50 px-4 py-3 text-sm font-bold text-purple-200 hover:bg-purple-500/10">{text.newList}</Link>
        </div>
      </Section>
    </div>
  );
}
