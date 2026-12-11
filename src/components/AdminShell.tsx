"use client";

import NavigationLink from "@/components/NavigationLink";
import { usePathname } from "next/navigation";
import { Suspense, use, useState, useSyncExternalStore, type ReactNode } from "react";

import AdminLogoutButton from "@/components/AdminLogoutButton";
import AdminQuickSearch from "@/components/AdminQuickSearch";
import { adminNavigation, reviewHref, type AdminNavItem } from "@/lib/admin/navigation";
import { useAdminText } from "@/components/useAdminText";

const mobileQuery = "(max-width: 767px)";
function subscribeMobile(onChange: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const readMobile = () => window.matchMedia(mobileQuery).matches;

export default function AdminShell({
  children,
  reviewCount,
}: {
  children: ReactNode;
  reviewCount?: Promise<number>;
}) {
  const pathname = usePathname();
  const t = useAdminText();
  // On phones the menu starts closed so it never covers the page on arrival.
  const isMobile = useSyncExternalStore(subscribeMobile, readMobile, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const collapsed = choice ?? isMobile;
  const setCollapsed = (next: boolean | ((current: boolean) => boolean)) =>
    setChoice(typeof next === "function" ? next(collapsed) : next);

  function closeOnMobile() {
    if (readMobile()) setCollapsed(true);
  }

  function linkItem(item: AdminNavItem) {
    const active = item.match(pathname);

    return (
      <NavigationLink
        key={item.href}
        href={item.href}
        title={collapsed ? t(item.label) : undefined}
        aria-label={t(item.label)}
        aria-current={active ? "page" : undefined}
        onClick={closeOnMobile}
        className={`group relative flex min-h-11 items-center gap-3 rounded-lg border transition focus-visible:outline-2 focus-visible:outline-purple-400 ${
          collapsed ? "justify-center px-1" : "px-3"
        } ${
          active
            ? "border-purple-400/20 bg-purple-500/15 text-white"
            : "border-transparent text-zinc-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-white"
        }`}
      >
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-black transition ${
          active
            ? "bg-purple-500 text-white"
            : "bg-white/[0.06] text-zinc-400 group-hover:bg-white/10 group-hover:text-white"
        }`}>
          {item.icon}
        </span>
        {!collapsed && (
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold">{t(item.label)}</span>
            <span className="mt-1 block truncate text-[10px] text-zinc-500">{t(item.description)}</span>
          </span>
        )}
        {item.href === reviewHref && reviewCount && (
          <Suspense fallback={null}>
            <ReviewBadge count={reviewCount} floating={collapsed} />
          </Suspense>
        )}
      </NavigationLink>
    );
  }

  // Keep the authentication screen focused and free of admin navigation.
  if (pathname.startsWith("/admin/login")) {
    return <>{children}</>;
  }

  return (
    <div
      className={`admin-scope min-h-screen transition-[padding] duration-300 ${
        collapsed ? "md:pr-16" : "md:pr-[284px]"
      }`}
    >
      {children}

      {!collapsed && (
        <button
          type="button"
          aria-label={t("Close admin navigation")}
          onClick={() => setCollapsed(true)}
          className="fixed inset-x-0 bottom-0 top-20 z-40 bg-black/65 backdrop-blur-[2px] md:hidden"
        />
      )}

      <aside
        aria-label={t("Admin navigation")}
        className={`fixed right-0 top-20 z-[45] flex h-[calc(100dvh-5rem)] flex-col border-l border-white/10 bg-[#0d0e13] text-white shadow-2xl transition-[width] duration-300 ${
          collapsed ? "w-14" : "w-[min(84vw,276px)]"
        }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed((current) => !current)}
          aria-label={collapsed ? t("Expand admin navigation") : t("Collapse admin navigation")}
          aria-expanded={!collapsed}
          title={collapsed ? t("Expand navigation") : t("Collapse navigation")}
          className="absolute -left-4 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-purple-400/40 bg-[#171820] text-purple-300 shadow-xl transition hover:border-purple-300 hover:bg-purple-500 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400"
        >
          <svg
            viewBox="0 0 24 24"
            className={`h-4 w-4 transition-transform duration-300 ${collapsed ? "" : "rotate-180"}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m14 18-6-6 6-6" />
          </svg>
        </button>

        <div className={`border-b border-white/10 py-4 ${collapsed ? "px-2" : "px-4"}`}>
          {!collapsed && (
            <div className="mb-3">
              <p className="text-sm font-black tracking-[0.16em]">
                MONSTER<span className="text-purple-400">.</span>
              </p>
              <p className="mt-1 text-[10px] font-bold tracking-[0.24em] text-zinc-500">
                {t("ADMIN WORKSPACE")}
              </p>
            </div>
          )}
          <AdminQuickSearch compact={collapsed} />
        </div>

        <nav className={`flex-1 overflow-y-auto py-4 ${collapsed ? "px-2" : "px-3"}`}>
          {adminNavigation.map((section) => (
            <div key={section.id} className="mb-4 last:mb-0">
              {collapsed ? (
                <hr className="mx-2 mb-2 border-white/10 first:hidden" aria-hidden="true" />
              ) : (
                <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.2em] text-zinc-500">
                  {t(section.label)}
                </p>
              )}
              <div className="space-y-1">{section.items.map(linkItem)}</div>
            </div>
          ))}
        </nav>

        <div className={`border-t border-white/10 p-3 ${collapsed ? "flex flex-col items-center gap-2 px-2" : ""}`}>
          <NavigationLink
            href="/"
            title={collapsed ? t("View public website") : undefined}
            aria-label={t("View public website")}
            className={`flex items-center gap-3 rounded-lg text-xs font-semibold text-zinc-400 transition hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-purple-400 ${
              collapsed ? "h-10 w-10 justify-center" : "mb-3 px-3 py-2"
            }`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/[0.06] text-[10px]" aria-hidden="true">
              ⌂
            </span>
            {!collapsed && t("View public website")}
          </NavigationLink>

          <AdminLogoutButton compact={collapsed} />
        </div>
      </aside>
    </div>
  );
}

function ReviewBadge({ count, floating }: { count: Promise<number>; floating: boolean }) {
  const t = useAdminText();
  const value = use(count);
  if (value <= 0) return null;
  return (
    <span
      className={`rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-black leading-none text-black ${
        floating ? "absolute -right-1 -top-1" : ""
      }`}
    >
      {value > 99 ? "99+" : value}
      <span className="sr-only"> {t("pending")}</span>
    </span>
  );
}
