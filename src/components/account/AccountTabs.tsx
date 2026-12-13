"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { favoritesMessages } from "@/lib/favorites/messages";
import { historyMessages } from "@/lib/history/messages";
import { historyHref } from "@/lib/history/model";
import { listsMessages } from "@/lib/lists/messages";
import { listsHref } from "@/lib/lists/model";
import { profileMessages } from "@/lib/profiles/messages";

export type AccountTab = "profile" | "favorites" | "history" | "lists" | "settings";
type Counts = { favorites: number | null; lists: number | null; watched: number | null };

/** One navigation for everything that belongs to the fan: profile and library sections. */
export default function AccountTabs({ active, counts }: { active: AccountTab; counts?: Counts }) {
  const { locale } = useLanguage();
  const tabs: { id: AccountTab; href: string; label: string; count?: number | null }[] = [
    { id: "profile", href: "/account", label: profileMessages(locale).yourProfile },
    { id: "favorites", href: "/library", label: favoritesMessages(locale).favorites, count: counts?.favorites },
    { id: "history", href: historyHref, label: historyMessages(locale).history, count: counts?.watched },
    { id: "lists", href: listsHref, label: listsMessages(locale).lists, count: counts?.lists },
    { id: "settings", href: "/account/settings", label: profileMessages(locale).settings },
  ];

  return (
    <nav aria-label={favoritesMessages(locale).library} className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 sm:top-[calc(5rem+env(safe-area-inset-top))] -mx-4 border-b border-white/10 bg-[#0d0a14]/90 px-4 backdrop-blur sm:mx-0 sm:rounded-full sm:border sm:px-1.5">
      <ul className="flex snap-x gap-1 overflow-x-auto py-1.5 [scrollbar-width:none]">
        {tabs.map((tab) => {
          const current = tab.id === active;
          return (
            <li key={tab.id} className="shrink-0 snap-start">
              <Link href={tab.href} aria-current={current ? "page" : undefined} prefetch={false}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-purple-400 ${current ? "bg-white text-black" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`}>
                {tab.label}
                {typeof tab.count === "number" && (
                  <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${current ? "bg-black/10" : "bg-white/10"}`}>{tab.count}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Small identity strip used above the library sections. */
export function AccountMiniHeader({ name, handle, avatarUrl }: { name: string; handle?: string | null; avatarUrl?: string | null }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
  return (
    <Link href="/account" className="flex items-center gap-3 rounded-2xl p-1 hover:bg-white/5">
      <span aria-hidden="true" className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-purple-400/60 bg-black/30 text-sm font-black">
        {avatarUrl ? <Image src={avatarUrl} alt="" fill sizes="48px" className="object-cover object-top" /> : initials}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-lg font-black">{name}</span>
        {handle && <span className="block truncate text-xs text-zinc-400">@{handle}</span>}
      </span>
    </Link>
  );
}
