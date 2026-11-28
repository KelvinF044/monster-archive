"use client";

import { ReportContent } from "@/components/CommunityReportForms";
import FavoriteVideoCards from "@/components/FavoriteVideoCards";
import { listsMessages } from "@/lib/lists/messages";
import type { getSharedList } from "@/lib/lists/data";
import { useLanguage } from "@/components/LanguageProvider";

export default function SharedListView({ list, canReport, id }: { list: NonNullable<Awaited<ReturnType<typeof getSharedList>>>; canReport: boolean; id: string }) {
  const { locale } = useLanguage();
  return (
    <main className="community-surface min-h-[calc(100svh-5rem)] text-white">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="break-words text-3xl font-black sm:text-4xl">{list.title}</h1>
        {list.description && <p className="mt-3 max-w-2xl whitespace-pre-wrap break-words text-zinc-300">{list.description}</p>}
        {canReport && <ReportContent kind="list" target={id.toLowerCase()} />}
        <div className="mt-7">
          {list.videos.length ? <FavoriteVideoCards cards={list.videos} /> : <p className="text-zinc-300">{listsMessages(locale).emptyVideos}</p>}
        </div>
      </div>
    </main>
  );
}
