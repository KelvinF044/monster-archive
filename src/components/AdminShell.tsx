"use client";

import NavigationLink from "@/components/NavigationLink";
import { usePathname } from "next/navigation";
import { Suspense, use, useState, type ReactNode } from "react";

import AdminLogoutButton from "@/components/AdminLogoutButton";
import AdminQuickSearch from "@/components/AdminQuickSearch";
import AdminIcon from "@/components/admin-ui/AdminIcon";
import { useLanguage } from "@/components/LanguageProvider";
import { adminNavigation, reviewHref, type AdminNavItem } from "@/lib/admin/navigation";
import { useAdminText } from "@/components/useAdminText";

/**
 * Admin frame: a fixed sidebar on the left (a drawer on phones) and a slim top
 * bar with search, language and the public site link. The public site header
 * is hidden on these pages (see globals.css, [data-admin-shell]).
 */
export default function AdminShell({
  children,
  reviewCount,
}: {
  children: ReactNode;
  reviewCount?: Promise<number>;
}) {
  const pathname = usePathname();
  const t = useAdminText();
  const { locale, setLocale } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Keep the authentication screens focused and free of admin navigation.
  if (pathname.startsWith("/admin/login") || pathname.startsWith("/admin/verify")) {
    return <>{children}</>;
  }

  function linkItem(item: AdminNavItem) {
    const active = item.match(pathname);
    return (
      <NavigationLink
        key={item.href}
        href={item.href}
        prefetch={null}
        title={collapsed ? t(item.label) : t(item.description)}
        aria-current={active ? "page" : undefined}
        onClick={() => setDrawerOpen(false)}
        className={`group relative flex h-10 items-center gap-3 rounded-lg text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-purple-400 ${
          collapsed ? "md:justify-center md:px-0" : ""
        } px-3 ${
          active
            ? "bg-purple-500/15 text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-purple-400"
            : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
        }`}
      >
        <span className={active ? "text-purple-300" : "text-zinc-500 group-hover:text-zinc-200"}><AdminIcon name={item.icon} /></span>
        <span className={`min-w-0 flex-1 truncate ${collapsed ? "md:sr-only" : ""}`}>{t(item.label)}</span>
        {item.href === reviewHref && reviewCount && (
          <Suspense fallback={null}>
            <ReviewBadge count={reviewCount} floating={collapsed} />
          </Suspense>
        )}
      </NavigationLink>
    );
  }

  const sidebarWidth = collapsed ? "md:w-[68px]" : "md:w-[232px]";

  return (
    <div data-admin-shell className={`admin-scope min-h-screen transition-[padding] duration-200 ${collapsed ? "md:pl-[68px]" : "md:pl-[232px]"}`}>
      {drawerOpen && (
        <button
          type="button"
          aria-label={t("Close admin navigation")}
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] md:hidden"
        />
      )}

      <aside
        aria-label={t("Admin navigation")}
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col pt-[env(safe-area-inset-top)] border-r border-white/10 bg-[#0b0b10] text-white transition-transform duration-200 md:translate-x-0 ${sidebarWidth} ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className={`flex h-14 shrink-0 items-center border-b border-white/10 ${collapsed ? "md:justify-center md:px-0" : ""} px-4`}>
          <NavigationLink href="/admin" onClick={() => setDrawerOpen(false)} className="flex items-baseline gap-2" aria-label={t("Dashboard")}>
            <span className="text-sm font-black tracking-[0.16em]">{collapsed ? <span className="hidden md:inline">M<span className="text-purple-400">.</span></span> : null}<span className={collapsed ? "md:hidden" : ""}>MONSTER<span className="text-purple-400">.</span></span></span>
            <span className={`text-[10px] font-bold tracking-[0.2em] text-zinc-500 ${collapsed ? "md:hidden" : ""}`}>ADMIN</span>
          </NavigationLink>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label={t("Close admin navigation")}
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white md:hidden"
          >
            <AdminIcon name="close" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4">
          {adminNavigation.map((section) => {
            const items = section.items.filter((item) => !item.hidden);
            return (
              <div key={section.id} className="mb-5 last:mb-0">
                <p className={`mb-1.5 px-3 text-[10px] font-bold tracking-[0.18em] text-zinc-600 ${collapsed ? "md:hidden" : ""}`}>{t(section.label)}</p>
                {collapsed && <hr className="mx-3 mb-2 hidden border-white/10 md:block" aria-hidden="true" />}
                <div className="space-y-0.5">{items.map(linkItem)}</div>
              </div>
            );
          })}
        </nav>

        <div className="hidden shrink-0 border-t border-white/10 p-2.5 md:block">
          <button
            type="button"
            onClick={() => setCollapsed((current) => !current)}
            aria-expanded={!collapsed}
            title={collapsed ? t("Expand navigation") : t("Collapse navigation")}
            className={`flex h-9 w-full items-center gap-3 rounded-lg px-3 text-xs font-semibold text-zinc-500 transition hover:bg-white/[0.05] hover:text-white ${collapsed ? "justify-center px-0" : ""}`}
          >
            <AdminIcon name="collapse" className={`h-4 w-4 transition-transform ${collapsed ? "rotate-180" : ""}`} />
            {!collapsed && t("Collapse navigation")}
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-[calc(3.5rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] items-center gap-2 border-b border-white/10 bg-[#08090d]/90 px-3 backdrop-blur-xl sm:gap-3 sm:px-5">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label={t("Open admin navigation")}
          aria-expanded={drawerOpen}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white md:hidden"
        >
          <AdminIcon name="menu" />
        </button>
        <div className="min-w-0 flex-1 sm:max-w-md">
          <AdminQuickSearch />
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div role="group" aria-label={t("Language")} className="flex rounded-lg border border-white/10 p-0.5 text-[11px] font-bold">
            {(["pt-BR", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                aria-pressed={locale === code}
                className={`rounded-md px-2 py-1.5 transition ${locale === code ? "bg-white text-black" : "text-zinc-400 hover:text-white"}`}
              >
                {code === "pt-BR" ? "PT" : "EN"}
              </button>
            ))}
          </div>
          <NavigationLink
            href="/"
            title={t("View public website")}
            className="flex h-9 items-center gap-2 rounded-lg border border-white/10 px-2.5 text-xs font-bold text-zinc-300 transition hover:border-white/25 hover:text-white"
          >
            <AdminIcon name="external" className="h-4 w-4" />
            <span className="hidden lg:inline">{t("View public website")}</span>
          </NavigationLink>
          <AdminLogoutButton compact />
        </div>
      </header>

      {children}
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
        floating ? "md:absolute md:right-1 md:top-1" : ""
      }`}
    >
      {value > 99 ? "99+" : value}
      <span className="sr-only"> {t("pending")}</span>
    </span>
  );
}
