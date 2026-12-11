"use client";

import Link from "next/link";
import { ListMetadataForm } from "@/components/CommunityListForms";
import FavoriteVideoCards from "@/components/FavoriteVideoCards";
import RefreshLibraryHistory from "@/components/RefreshLibraryHistory";
import HistoryCommandButton from "@/components/HistoryCommandButton";
import { favoritesMessages } from "@/lib/favorites/messages";
import { historyMessages } from "@/lib/history/messages";
import { formatPlaybackPosition } from "@/lib/history/model";
import { listsMessages } from "@/lib/lists/messages";
import { ownerListHref } from "@/lib/lists/model";
import type { getLibraryFavorites } from "@/lib/favorites/data";
import type { getLibraryHistory } from "@/lib/history/data";
import type { getLibraryLists } from "@/lib/lists/data";
import { useLanguage } from "@/components/LanguageProvider";
import AccountTabs, { AccountMiniHeader } from "@/components/account/AccountTabs";

type Props = {
  favorites: Awaited<ReturnType<typeof getLibraryFavorites>>;
  history: Awaited<ReturnType<typeof getLibraryHistory>>;
  lists: Awaited<ReturnType<typeof getLibraryLists>>;
  historyTab: boolean;
  listsTab: boolean;
  tabPath: string;
  page: number;
  identity: { name: string; handle: string | null; avatarUrl: string | null };
  stats: { favorites: number | null; lists: number | null; watched: number | null };
};

export default function LibraryView({ favorites, history, lists, historyTab, listsTab, tabPath, page, identity, stats }: Props) {
  const { locale } = useLanguage();
  const list = lists ?? history ?? favorites;
  const copy = favoritesMessages(locale);
  const historyCopy = historyMessages(locale);
  const listsCopy = listsMessages(locale);
  const tabTitle = listsTab ? listsCopy.lists : historyTab ? historyCopy.history : copy.favorites;
  const pageLink = (number: number) => number === 1 ? tabPath : `${tabPath}${historyTab || listsTab ? "&" : "?"}page=${number}`;

  return (
    <main className="community-surface min-h-[calc(100svh-5rem)] text-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <h1 className="sr-only">{copy.library}</h1>
        <div className="mb-4">
          <AccountMiniHeader name={identity.name} handle={identity.handle} avatarUrl={identity.avatarUrl} />
        </div>
        <div className="mb-7">
          <AccountTabs active={listsTab ? "lists" : historyTab ? "history" : "favorites"} counts={stats} />
        </div>

        <section aria-labelledby="library-section">
          <h2 id="library-section" className="mb-4 text-xl font-bold">{tabTitle}</h2>
          {listsTab && (
            <div className="mb-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <section id="new-list" className="scroll-mt-28 rounded-xl border border-white/10 bg-[#15111d] p-5">
                <h3 className="mb-4 font-bold">{listsCopy.create}</h3>
                <ListMetadataForm />
              </section>
              {!lists ? <p role="alert" className="text-red-200">{listsCopy.loadError}</p> : lists.cards.length ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {lists.cards.map((item) => (
                    <li key={item.id}>
                      <Link href={ownerListHref(item.id)} className="block min-w-0 rounded-xl border border-white/10 bg-[#15111d] p-4 hover:border-purple-400 focus-visible:outline-2 focus-visible:outline-purple-400">
                        <h3 className="break-words font-bold">{item.title}</h3>
                        {item.description && <p className="mt-2 line-clamp-2 break-words text-sm text-zinc-300">{item.description}</p>}
                        <p className="mt-3 text-xs text-purple-200">{item.is_public ? listsCopy.public : listsCopy.private}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <p className="rounded-xl border border-white/10 bg-[#15111d] p-6 text-sm text-zinc-300">{listsCopy.empty}</p>}
            </div>
          )}
          {historyTab && <RefreshLibraryHistory />}
          {history && (
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#15111d] p-4">
              <p className="py-2 text-sm text-zinc-300">{history.paused ? historyCopy.paused : historyCopy.active}</p>
              <div className="flex flex-wrap items-start gap-2">
                <HistoryCommandButton command={history.paused ? "resume" : "pause"} />
                {!!history.cards.length && <HistoryCommandButton command="clear" />}
              </div>
            </div>
          )}
          {!listsTab && (!list ? <p role="alert" className="text-red-200">{historyTab ? historyCopy.loadError : copy.loadError}</p> : !list.cards.length ? (
            <div className="rounded-2xl border border-white/10 bg-[#15111d] p-7 text-zinc-200">
              <p>{historyTab ? historyCopy.empty : copy.empty}</p>
              <Link href="/watch" className="mt-4 inline-block text-sm font-semibold text-purple-200 hover:underline">{copy.browse}</Link>
            </div>
          ) : history ? (
            <FavoriteVideoCards cards={history.cards} actions={(video) => (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-4">
                {video.completed ? (
                  <span className="text-sm text-zinc-300">{historyCopy.completed}</span>
                ) : video.position_seconds > 0 && (
                  <Link href={`/watch/${video.collection_slug}/${video.video_slug}?resume=1`} prefetch={false} className="text-sm font-semibold text-purple-200 hover:underline">
                    {historyCopy.continueAt} {formatPlaybackPosition(video.position_seconds)}
                  </Link>
                )}
                <HistoryCommandButton command="remove" videoId={video.video_id} title={video.title} />
              </div>
            )} />
          ) : favorites && <FavoriteVideoCards cards={favorites.cards} editable />)}
          {list && (page > 1 || list.hasNext) && (
            <nav aria-label={tabTitle} className="mt-6 flex gap-4 text-sm font-semibold text-purple-200">
              {page > 1 && <Link href={pageLink(page - 1)} className="hover:underline">{copy.previous}</Link>}
              {list.hasNext && <Link href={pageLink(page + 1)} className="hover:underline">{copy.next}</Link>}
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}
