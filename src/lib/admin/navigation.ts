import { profilesHref } from "@/lib/admin/community-profiles/model";
import { moderationHref } from "@/lib/moderation/model";

export type AdminNavItem = {
  href: string;
  label: string;
  icon: string;
  description: string;
  /** Extra words that the quick search should also match. */
  keywords?: string;
  /** Reachable from the quick search only, not listed in the sidebar. */
  hidden?: boolean;
  match: (pathname: string) => boolean;
};

export type AdminNavSection = { id: string; label: string; items: AdminNavItem[] };

const startsWith = (base: string) => (pathname: string) => pathname === base || pathname.startsWith(base + "/");

export const reviewHref = "/admin/review";
export const gapsHref = "/admin/gaps";
export const sourceHealthHref = "/admin/sources";

/**
 * Single source of truth for the admin navigation, the dashboard shortcuts
 * and the quick search. Labels are English keys translated by useAdminText.
 */
export const adminNavigation: AdminNavSection[] = [
  {
    id: "overview",
    label: "OVERVIEW",
    items: [
      { href: "/admin", label: "Dashboard", icon: "home", description: "What needs attention today", keywords: "home inicio painel", match: (p) => p === "/admin" },
      { href: reviewHref, label: "Review", icon: "inbox", description: "Everything waiting for your decision", keywords: "inbox revisão caixa pendentes alertas", match: startsWith(reviewHref) },
    ],
  },
  {
    id: "content",
    label: "CONTENT",
    items: [
      {
        href: "/admin/videos", label: "Videos", icon: "video", description: "Browse and edit registered videos", keywords: "videos watch acervo",
        match: startsWith("/admin/videos"),
      },
      { href: "/admin/videos/new", label: "Add New Video", icon: "plus", description: "Register a new video", keywords: "novo adicionar", hidden: true, match: (p) => p === "/admin/videos/new" },
      { href: "/admin/news", label: "News", icon: "news", description: "Write and publish news", keywords: "noticias", match: startsWith("/admin/news") },
      { href: "/admin/schedule", label: "Agenda", icon: "calendar", description: "Manage the official schedule", keywords: "agenda eventos", match: startsWith("/admin/schedule") },
      { href: "/admin/milestones", label: "View milestones", icon: "trophy", description: "Videos that passed 10M, 50M, 100M views", keywords: "marcos visualizações views milhões recordes", match: startsWith("/admin/milestones") },
      { href: "/admin/charts", label: "Charts", icon: "chart", description: "Spotify streams and YouTube history for Status > Charts", keywords: "spotify streams kworb charts status álbuns músicas ouvintes", match: startsWith("/admin/charts") },
      { href: "/admin/trophies", label: "Trophies", icon: "medal", description: "Music show wins, awards and certifications for Status > Trophy Room", keywords: "troféus sala prêmios vitórias music show certificações premiações", match: startsWith("/admin/trophies") },
      { href: "/admin/votes", label: "Votes", icon: "ballot", description: "Award votes open for BABYMONSTER, shown on the Votes page and the Home", keywords: "votações votos premiações votar whosfan mnet idolchamp", match: startsWith("/admin/votes") },
      { href: "/admin/shows", label: "Show guides", icon: "ticket", description: "Guide page of a show: times, rules, what to bring and the setlist after each night", keywords: "guia do show são paulo setlist portões ingresso lightstick concerto", match: startsWith("/admin/shows") },
      { href: "/admin/eras", label: "Eras", icon: "layers", description: "Manage the central era catalog", keywords: "eras campanhas", match: startsWith("/admin/eras") },
    ],
  },
  {
    id: "automation",
    label: "AUTOMATION",
    items: [
      {
        href: sourceHealthHref, label: "Sources", icon: "rss", description: "YouTube playlists and channels, news and agenda sites, and whether each one is working",
        keywords: "fontes importar playlist youtube canais central editorial notícias saúde falhas status import",
        match: (p) => ["/admin/import", "/admin/editorial", sourceHealthHref].some((base) => startsWith(base)(p)),
      },
    ],
  },
  {
    id: "quality",
    label: "QUALITY",
    items: [
      { href: "/admin/translations", label: "Translations", icon: "translate", description: "Korean and Japanese texts: visitors' reports, corrections and automatic checks", keywords: "traduções tradução coreano japonês korean japanese idioma reportar revisar", match: startsWith("/admin/translations") },
      { href: gapsHref, label: "Gaps and links", icon: "link", description: "Missing members, eras and links in published content", keywords: "lacunas ligações vínculos integrantes eras concluídos", match: startsWith(gapsHref) },
      { href: "/admin/activity", label: "Activity", icon: "history", description: "Everything that changed and who changed it", keywords: "histórico atividades log mudanças registro", match: startsWith("/admin/activity") },
    ],
  },
  {
    id: "site",
    label: "SITE AND COMMUNITY",
    items: [
      { href: "/admin/games/daily-archive", label: "Daily Archive", icon: "puzzle", description: "Schedule the video and clues of each day", keywords: "jogo game arquivo diário adivinhar agenda", match: startsWith("/admin/games") },
      { href: "/admin/visual", label: "Visual", icon: "image", description: "Website images and era photos for avatars", keywords: "imagens fotos visual studio eras avatares", match: startsWith("/admin/visual") },
      {
        href: profilesHref, label: "Community", icon: "users", description: "Fan profiles and community reports",
        keywords: "comunidade perfis usuarios contas denuncias moderacao",
        match: (p) => p === profilesHref || p === moderationHref,
      },
    ],
  },
];

export const adminNavItems = adminNavigation.flatMap((section) => section.items);
