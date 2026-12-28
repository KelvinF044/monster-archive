
"use client";

import Image from "next/image";
import SiteSearch from "@/components/SiteSearch";
import AppBackButton from "@/components/app/AppBackButton";
import NotificationBell from "@/components/app/NotificationBell";
import { isRootPath } from "@/lib/app/native";
import { useInstallPlatform } from "@/lib/app/install";
import NavigationLink from "@/components/NavigationLink";
import BrandMark from "@/components/BrandMark";
import SeasonToggle from "@/components/season/SeasonToggle";
import { useSeason } from "@/components/season/SeasonProvider";
import MobileTabBar from "@/components/MobileTabBar";
import { useSitePath } from "@/lib/i18n/navigation";
import { useEffect, useRef, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { preloadLanguage } from "@/lib/i18n/tables";
import { watchCollections } from "@/data/watch";
import { memberAccent } from "@/lib/design/colors";
import { useMemberImages } from "@/lib/design/useMemberImages";

import { isBeta, languageOf, LANGUAGES, type Lang } from "@/lib/i18n/config";
import Icon, { type IconName } from "@/components/Icon";

/** Time to bring the mouse back before the language list closes. */
const CLOSE_DELAY = 300;

function LanguageSwitcher({
  lang,
  changing,
  onChange,
}: {
  lang: Lang;
  changing: boolean;
  onChange: (lang: Lang) => void;
}) {
  const [open, setOpen] = useState(false);
  const closing = useRef<number | undefined>(undefined);
  // Opened by passing the mouse: the first click on the button keeps the list open instead of closing it.
  const hovered = useRef(false);

  const current = languageOf(lang);

  useEffect(() => () => window.clearTimeout(closing.current), []);

  return (
    <div
      className="relative shrink-0"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          window.clearTimeout(closing.current);
          if (!open) hovered.current = true;
          setOpen(true);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") {
          window.clearTimeout(closing.current);
          closing.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
        }
      }}
      onBlur={(event) => {
        const nextTarget = event.relatedTarget as Node | null;

        if (
          !nextTarget ||
          !event.currentTarget.contains(nextTarget)
        ) {
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        onClick={() => {
          setOpen(hovered.current || !open);
          hovered.current = false;
        }}
        aria-label={`Selected language: ${current.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-busy={changing}
        className="tap-target flex h-10 w-10 shrink-0 sm:w-[88px] items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-0 text-xs font-bold text-white transition hover:border-purple-400/50 hover:bg-white/10"
      >
        <span lang={current.tag} className={changing ? "animate-pulse" : undefined}>{current.short}</span>

        <svg
          className={`hidden h-3 w-3 transition-transform sm:block ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* The space under the button belongs to the list, so the mouse can cross it without closing. */}
      {open && (
        <div className="absolute right-0 top-full z-[60] pt-2">
          <div
            role="menu"
            aria-label="Available languages"
            className="min-w-44 overflow-hidden rounded-2xl border border-white/10 bg-night-800 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
          >
            {LANGUAGES.map((option) => {
              const selected = lang === option.code;

              return (
                <button
                  key={option.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  lang={option.tag}
                  onPointerEnter={() => preloadLanguage(option.code)}
                  onClick={() => {
                    onChange(option.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-5 rounded-xl px-3.5 py-2.5 text-left text-xs transition ${
                    selected
                      ? "bg-purple-500/15 font-bold text-purple-300"
                      : "text-zinc-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>
                    {option.name}
                    {isBeta(option.code) && <span lang="en" className="ml-2 rounded-full bg-white/10 px-1.5 py-0.5 text-[11px] font-bold text-zinc-300">beta</span>}
                  </span>

                  {selected && (
                    <span className="text-purple-400">✓</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

type NavigationEntry = {
  href: string;
  label: string;
  icon?: IconName;
  accent?: string;
  image?: string;
};

type NavigationItem = NavigationEntry & {
  id: string;
  children?: NavigationEntry[];
};

function matchesPath(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : !href.includes("#") && (pathname === href || pathname.startsWith(href + "/") || (href === "/discography" && pathname.startsWith("/songs/")));
}

function DesktopNavigationItem({
  item,
  pathname,
  open,
  onOpenChange,
}: {
  item: NavigationItem;
  pathname: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const active =
    matchesPath(pathname, item.href) ||
    Boolean(item.children?.some((entry) => matchesPath(pathname, entry.href)));

  const linkClass = `nav-link block w-full whitespace-nowrap px-1 text-center text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400 ${
    active ? "is-active text-white" : "text-zinc-400 hover:text-white"
  }`;

  if (!item.children?.length) {
    return (
      <NavigationLink href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={linkClass}>
        {item.label}
      </NavigationLink>
    );
  }

  const id = `desktop-${item.id}-menu`;

  return (
    <div
      className="relative flex h-full items-center justify-center"
      onMouseEnter={() => onOpenChange(true)}
      onMouseLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) onOpenChange(false);
      }}
      onFocusCapture={() => onOpenChange(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          onOpenChange(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          triggerRef.current?.focus();
          onOpenChange(false);
        }
      }}
    >
      <NavigationLink
        ref={triggerRef}
        href={item.href}
        aria-current={pathname === item.href ? "page" : undefined}
        aria-expanded={open}
        aria-controls={id}
        className={linkClass}
        onClick={() => onOpenChange(false)}
      >
        {item.label}
      </NavigationLink>
      <div
        className={`absolute left-1/2 top-full z-[70] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 pt-2 transition-all duration-200 ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <ul
          id={id}
          aria-label={item.label}
          className={`relative grid gap-1 overflow-hidden rounded-2xl border border-white/10 bg-night-800 p-2 shadow-2xl shadow-black/60 backdrop-blur-xl before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-violet-400/70 before:to-transparent ${
            item.children.length > 5 ? "min-w-80 grid-cols-2" : "min-w-56"
          }`}
        >
          {item.children.map((entry) => {
            const selected = matchesPath(pathname, entry.href);
            return (
              <li key={entry.href}>
                <NavigationLink
                  href={entry.href}
                  aria-current={pathname === entry.href ? "page" : undefined}
                  onClick={() => onOpenChange(false)}
                  className={`group/item flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-purple-400 ${
                    selected
                      ? "bg-violet-500/20 text-white"
                      : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {entry.accent ? (
                    <span aria-hidden="true" className="relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full text-xs font-black text-black ring-2 transition group-hover/item:scale-110" style={{ background: entry.accent, ["--tw-ring-color" as string]: entry.accent }}>
                      {entry.image ? (
                        <Image src={entry.image} alt="" width={32} height={32} sizes="32px" className="h-full w-full object-cover object-top" />
                      ) : entry.label.slice(0, 1)}
                    </span>
                  ) : entry.icon ? (
                    <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-sm transition group-hover/item:scale-110">
                      <Icon name={entry.icon} className="size-4 text-violet-200" />
                    </span>
                  ) : null}
                  <span>{entry.label}</span>
                  <span aria-hidden="true" className="ml-auto pl-2 text-xs text-zinc-400 opacity-0 transition group-hover/item:translate-x-0.5 group-hover/item:opacity-100">→</span>
                </NavigationLink>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function SiteHeader({
  memberLinks,
  signedIn,
}: {
  signedIn: boolean;
  memberLinks: { slug: string; name: string }[];
}) {
  const pathname = useSitePath();
  const [menuOpen, setMenuOpen] = useState(false);
  const [desktopGroup, setDesktopGroup] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const { lang, setLang, changing, dictionary, t } = useLanguage();
  const memberImages = useMemberImages();

  const collectionIcons: Record<string, IconName> = {
    MV: "clapper", "Pre-debut": "sprout", Stages: "mic", Variety: "tv", Behind: "reel", Events: "tent", Awards: "trophy",
  };

  const categoryFilterKeys = {
    MV: "musicVideos",
    "Pre-debut": "preDebut",
    Stages: "stages",
    Variety: "variety",
    Behind: "behind",
    Events: "events",
    Awards: "awards",
  } as const;

  const navigation: NavigationItem[] = [
    {
      id: "home",
      label: dictionary.navigation.home,
      href: "/",
      children: [
        { label: t("Comece aqui", "Start here"), href: "/start-here", icon: "compass" },
        { label: t("Discografia", "Discography"), href: "/discography", icon: "disc" },
        { label: dictionary.navigation.news, href: "/news", icon: "news" },
        { label: dictionary.navigation.events, href: "/schedule", icon: "calendar" },
        { label: t("Novidades", "What's new"), href: "/whats-new", icon: "sparkles" },
        { label: t("Votações", "Votes"), href: "/votes", icon: "vote" },
        { label: t("Neste dia", "On this day"), href: "/on-this-day", icon: "history" },
      ],
    },
    {
      id: "members",
      label: dictionary.navigation.members,
      href: "/members",
      children: memberLinks.map((member) => ({
        label: member.name,
        href: `/members/${member.slug}`,
        accent: memberAccent(member.slug),
        image: memberImages[member.slug],
      })),
    },
    {
      id: "watch",
      label: dictionary.navigation.watch,
      href: "/watch",
      children: watchCollections.map((collection) => ({
        href: `/watch/${collection.slug}`,
        label: dictionary.watch.filters[categoryFilterKeys[collection.category]],
        icon: collectionIcons[collection.category],
      })),
    },
    {
      id: "status",
      label: t("Status", "Status"),
      href: "/status/charts",
      children: [
        { label: "Charts", href: "/status/charts", icon: "chart" },
        { label: t("Sala de Troféus", "Trophy Room"), href: "/status/trophies", icon: "trophy" },
      ],
    },
    {
      id: "games",
      label: dictionary.navigation.games,
      href: "/games",
      children: [
        { label: "Monster Stage", href: "/games/monster-stage", icon: "mic" },
        { label: t("Arquivo Diário", "Daily Archive"), href: "/games/daily-archive", icon: "clapper" },
        { label: t("Audição do dia", "Daily audition"), href: "/games/monster-stage/daily", icon: "star" },
        { label: t("Quem você seria?", "Which member are you?"), href: "/which-member", icon: "heart" },
      ],
    },
    {
      id: "about",
      label: dictionary.navigation.about,
      href: "/#about",
    },
  ];

  function closeMobileNavigation() {
    setMenuOpen(false);
    setMobileGroup(null);
  }

  const installPlatform = useInstallPlatform();
  const showTabBar = !pathname.startsWith("/admin") && !pathname.startsWith("/games/");
  const showBack = installPlatform === "installed" && !isRootPath(pathname) && !pathname.startsWith("/admin");

  return (
    <>
    <header data-site-header className="sticky top-0 z-50 pt-[env(safe-area-inset-top)] border-b border-white/10 bg-[#07060b]/95 text-white backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6">
        <div className="flex min-w-0 items-center lg:justify-self-start">
          {showBack && <AppBackButton pathname={pathname} t={t} />}
          <NavigationLink
            href="/"
            onClick={closeMobileNavigation}
            className={`shrink-0 sm:text-2xl ${showBack ? "text-lg" : "text-xl"}`}
            aria-label="MONSTER ARCHIVE"
          >
            <BrandMark />
          </NavigationLink>
        </div>

        <nav
          aria-label={t("Navegação principal", "Main navigation")}
          className="hidden h-full items-center gap-6 lg:flex lg:justify-self-center xl:gap-8"
        >
          {navigation.map((item) => (
            <DesktopNavigationItem
              key={item.id}
              item={item}
              pathname={pathname}
              open={desktopGroup === item.id}
              onOpenChange={(open) =>
                setDesktopGroup((current) => open ? item.id : current === item.id ? null : current)
              }
            />
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 lg:justify-self-end">
          <NotificationBell />
          <SiteSearch memberLinks={memberLinks} />
          <LanguageSwitcher lang={lang} changing={changing} onChange={setLang} />
          <NavigationLink
            href={signedIn ? "/account" : "/login"}
            prefetch={false}
            onClick={closeMobileNavigation}
            aria-label={signedIn ? t("Conta", "Account") : t("Login", "Log in")}
            className="tap-target flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-violet-400/40 bg-violet-500/15 text-xs font-bold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 sm:w-[88px] sm:border-0 sm:bg-gradient-to-r sm:from-violet-600 sm:to-fuchsia-600 sm:shadow-lg sm:shadow-violet-900/40"
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] sm:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
            </svg>
            <span className="hidden sm:inline">{signedIn ? t("Conta", "Account") : t("Login", "Log in")}</span>
          </NavigationLink>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((previous) => !previous);
              setMobileGroup(null);
            }}
            aria-label={(menuOpen ? t("Fechar menu de navegação", "Close navigation menu") : t("Abrir menu de navegação", "Open navigation menu"))}
            aria-expanded={menuOpen}
            aria-controls="mobile-site-navigation"
            className={`tap-target h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white transition hover:border-purple-400/50 hover:bg-white/10 lg:hidden ${showTabBar ? "hidden" : "flex"}`}
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-site-navigation"
          aria-label={t("Navegação principal", "Main navigation")}
          className="max-h-[calc(100dvh-4rem-env(safe-area-inset-top))] sm:max-h-[calc(100dvh-5rem-env(safe-area-inset-top))] overflow-y-auto border-t border-white/10 bg-[#07060b] px-3 py-4 lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navigation.map((item) => {
              const expanded = mobileGroup === item.id;
              const active = matchesPath(pathname, item.href) ||
                item.children?.some((entry) => matchesPath(pathname, entry.href));
              const groupId = `mobile-${item.id}-menu`;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border transition-colors ${
                    expanded ? "border-white/10 bg-white/[0.04]" : "border-transparent"
                  }`}
                >
                  <div className="flex min-h-14 items-center justify-between gap-3 pl-4 pr-2">
                    <NavigationLink
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      onClick={closeMobileNavigation}
                      className={`flex flex-1 items-center gap-3 py-3 font-display text-2xl uppercase tracking-wide transition-colors ${
                        active ? "text-white" : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-5 w-1 rounded-full ${active ? "bg-gradient-to-b from-violet-400 to-hot" : "bg-white/10"}`}
                      />
                      {item.label}
                    </NavigationLink>
                    {!!item.children?.length && (
                      <button
                        type="button"
                        onClick={() => setMobileGroup((current) => current === item.id ? null : item.id)}
                        aria-expanded={expanded}
                        aria-controls={groupId}
                        aria-label={expanded ? t("Recolher {label}", "Collapse {label}", { label: item.label }) : t("Expandir {label}", "Expand {label}", { label: item.label })}
                        className={`tap-target flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                          expanded
                            ? "border-violet-400/40 bg-violet-500/15 text-white"
                            : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-purple-400/50 hover:text-white"
                        }`}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"
                          className={`h-4 w-4 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}>
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                    )}
                  </div>
                  {item.children && (
                    <ul id={groupId} hidden={!expanded} className="grid grid-cols-2 gap-2 px-4 pb-4">
                      {item.children.map((entry) => (
                        <li key={entry.href} className="min-w-0">
                          <NavigationLink
                            href={entry.href}
                            aria-current={pathname === entry.href ? "page" : undefined}
                            onClick={closeMobileNavigation}
                            className={`flex min-h-11 items-center gap-2.5 rounded-full border px-3.5 text-[13px] font-bold transition ${
                              matchesPath(pathname, entry.href)
                                ? "border-violet-400/50 bg-violet-500/20 text-white"
                                : "border-white/10 bg-white/[0.03] text-zinc-200 hover:border-purple-400/50 hover:text-white"
                            }`}
                          >
                            {entry.icon ? <Icon name={entry.icon} className="size-[18px] text-violet-300" /> : entry.accent ? (
                              <span aria-hidden="true" className="-ml-1.5 h-7 w-7 shrink-0 overflow-hidden rounded-full ring-2" style={{ background: entry.accent, ["--tw-ring-color" as string]: entry.accent }}>
                                {entry.image ? <Image src={entry.image} alt="" width={28} height={28} sizes="28px" className="h-full w-full object-cover object-top" /> : null}
                              </span>
                            ) : null}
                            <span className="min-w-0 truncate">{entry.label}</span>
                          </NavigationLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
            {installPlatform === "installed" && (
              <NavigationLink
                href="/app#notificacoes"
                onClick={closeMobileNavigation}
                className="mx-2 mt-2 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/40 to-fuchsia-500/30 text-white">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0" /></svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-white">{t("Notificações", "Notifications")}</span>
                  <span className="block text-xs text-zinc-400">{t("Escolha o que você quer receber", "Choose what you want to get")}</span>
                </span>
              </NavigationLink>
            )}
            {installPlatform !== "installed" && installPlatform !== "unknown" && (
              <NavigationLink
                href="/app"
                onClick={closeMobileNavigation}
                className="mx-2 mt-2 flex items-center gap-3 rounded-2xl border border-violet-400/30 bg-gradient-to-r from-violet-500/15 to-fuchsia-500/10 p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/icon-192.png" alt="" width={40} height={40} className="h-10 w-10 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-white">{t("Instalar o app", "Install the app")}</span>
                  <span className="block text-xs text-zinc-400">{t("Grátis, sem loja, funciona sem internet", "Free, no store, works offline")}</span>
                </span>
              </NavigationLink>
            )}
            <SeasonMenuItem />
            <div className="mx-4 mt-2 border-t border-white/10 pt-4 text-[11px] font-bold tracking-widest text-zinc-400">
              {dictionary.navigation.globalArchive}
            </div>
          </div>
        </nav>
      )}
    </header>
    {showTabBar && (
      <MobileTabBar
        pathname={pathname}
       
        labels={{ home: dictionary.navigation.home, watch: dictionary.navigation.watch, members: dictionary.navigation.members }}
        menuOpen={menuOpen}
        onMore={() => {
          setMenuOpen((previous) => !previous);
          setMobileGroup(null);
          window.scrollTo({ top: 0 });
        }}
        onNavigate={closeMobileNavigation}
      />
    )}
    </>
  );
}

/** During a seasonal theme, the mobile menu also offers its switch (the Home card can be closed). */
function SeasonMenuItem() {
  if (!useSeason()) return null;
  return <div className="mx-2 mt-2 flex justify-center"><SeasonToggle /></div>;
}
