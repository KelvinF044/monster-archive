"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAdminText } from "@/components/useAdminText";

type Tab = { href: string; label: string };

/** The screens behind the single "Sources" menu entry. */
export const SOURCE_TABS: Tab[] = [
  { href: "/admin/sources", label: "Health" },
  { href: "/admin/import", label: "YouTube videos" },
  { href: "/admin/editorial", label: "News and agenda" },
];

/** The screens behind the single "Community" menu entry. */
export const COMMUNITY_TABS: Tab[] = [
  { href: "/admin/profiles", label: "Profiles" },
  { href: "/admin/moderation", label: "Reports" },
];

/** The screens behind the single "Visual" menu entry. */
export const VISUAL_TABS: Tab[] = [
  { href: "/admin/visual", label: "Site images" },
  { href: "/admin/visual/era-photos", label: "Era photos" },
];

/** Underlined tabs that link sibling admin screens (exact match wins). */
export function AdminTabs({ tabs, label }: { tabs: Tab[]; label: string }) {
  const pathname = usePathname();
  const t = useAdminText();
  const exact = tabs.some((tab) => tab.href === pathname);
  return (
    <nav aria-label={t(label)} className="-mt-1 mb-6 flex gap-1 overflow-x-auto border-b border-white/10">
      {tabs.map((tab) => {
        const active = exact ? pathname === tab.href : pathname.startsWith(tab.href + "/");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-bold transition ${
              active ? "border-purple-400 text-white" : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            {t(tab.label)}
          </Link>
        );
      })}
    </nav>
  );
}

export default function SourcesTabs() {
  return <AdminTabs tabs={SOURCE_TABS} label="Sources" />;
}
