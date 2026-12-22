"use client";

import NavigationLink from "@/components/NavigationLink";
import { haptic } from "@/lib/app/native";
import type { Locale } from "@/lib/i18n/config";

type Tab = {
  id: string;
  href: string;
  label: string;
  icon: React.ReactNode;
  match: (pathname: string) => boolean;
};

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  className: "h-[22px] w-[22px]",
};

const icons = {
  home: <svg {...iconProps}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h5v-6h4v6h5V9.5" /></svg>,
  watch: <svg {...iconProps}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9.5 5 2.5-5 2.5Z" fill="currentColor" /></svg>,
  schedule: <svg {...iconProps}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" /></svg>,
  status: <svg {...iconProps}><path d="M4 20h16" /><path d="M7 16v-5" /><path d="M12 16V7" /><path d="M17 16v-8" /></svg>,
  members: <svg {...iconProps}><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5" /><path d="M16 5.2a3.3 3.3 0 0 1 0 6.6M18 14.8c1.9.6 3.1 2.3 3.5 5.2" /></svg>,
  more: <svg {...iconProps}><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none" /></svg>,
};

const startsWith = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(prefix + "/");

/**
 * App-style bottom navigation for phones and small tablets (hidden from lg up,
 * where the header shows the full menu). "More" opens the same menu as the header button.
 */
export default function MobileTabBar({
  pathname,
  locale,
  labels,
  menuOpen,
  onMore,
  onNavigate,
}: {
  pathname: string;
  locale: Locale;
  labels: { home: string; watch: string; members: string };
  menuOpen: boolean;
  onMore: () => void;
  onNavigate: () => void;
}) {
  const pt = locale === "pt-BR";
  const tabs: Tab[] = [
    { id: "home", href: "/", label: labels.home, icon: icons.home,
      match: (path) => path === "/" || startsWith(path, "/news") || startsWith(path, "/whats-new") || startsWith(path, "/votes") || startsWith(path, "/start-here") || startsWith(path, "/discography") || startsWith(path, "/songs") || startsWith(path, "/on-this-day") },
    { id: "watch", href: "/watch", label: labels.watch, icon: icons.watch, match: (path) => startsWith(path, "/watch") },
    { id: "schedule", href: "/schedule", label: pt ? "Agenda" : "Schedule", icon: icons.schedule, match: (path) => startsWith(path, "/schedule") },
    { id: "status", href: "/status/charts", label: "Status", icon: icons.status, match: (path) => startsWith(path, "/status") },
  ];

  const item = (active: boolean) =>
    `group flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-[10.5px] font-bold leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-purple-400 ${
      active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
    }`;
  const pill = (active: boolean) =>
    `relative flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200 ${
      active ? "bias-pill bg-gradient-to-r from-violet-500/35 to-fuchsia-500/25 text-white shadow-[0_0_18px_rgba(139,92,246,0.35)]" : "group-active:bg-white/10"
    }`;

  return (
    <nav
      aria-label={pt ? "Navegação rápida" : "Quick navigation"}
      className="mobile-tabbar fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#07060b]/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto flex max-w-xl items-stretch px-1">
        {tabs.map((tab) => {
          const active = !menuOpen && tab.match(pathname);
          return (
            <NavigationLink
              key={tab.id}
              href={tab.href}
              onClick={() => { haptic(); onNavigate(); }}
              aria-current={active ? "page" : undefined}
              className={item(active)}
            >
              <span className={pill(active)}>{tab.icon}</span>
              <span className="max-w-full truncate px-0.5">{tab.label}</span>
            </NavigationLink>
          );
        })}
        <button
          type="button"
          onClick={() => { haptic(); onMore(); }}
          aria-expanded={menuOpen}
          aria-controls="mobile-site-navigation"
          className={item(menuOpen)}
        >
          <span className={pill(menuOpen)}>{icons.more}</span>
          <span>{pt ? "Mais" : "More"}</span>
        </button>
      </div>
    </nav>
  );
}
