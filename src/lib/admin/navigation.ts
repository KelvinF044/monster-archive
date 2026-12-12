import { profilesHref } from "@/lib/admin/community-profiles/model";
import { moderationHref } from "@/lib/moderation/model";

export type AdminNavItem = {
  href: string;
  label: string;
  icon: string;
  description: string;
  /** Extra words that the quick search should also match. */
  keywords?: string;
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
      { href: "/admin", label: "Dashboard", icon: "D", description: "What needs attention today", keywords: "home inicio painel", match: (p) => p === "/admin" },
      { href: reviewHref, label: "Review", icon: "R", description: "Everything waiting for your decision", keywords: "inbox revisão caixa pendentes alertas", match: startsWith(reviewHref) },
      { href: gapsHref, label: "Gaps and links", icon: "G", description: "Missing members, eras and links in published content", keywords: "lacunas ligações vínculos integrantes eras concluídos", match: startsWith(gapsHref) },
      { href: sourceHealthHref, label: "Source health", icon: "SH", description: "Which automatic sources are working and which are failing", keywords: "saúde fontes falhas erros monitor status", match: startsWith(sourceHealthHref) },
      { href: "/admin/activity", label: "Activity", icon: "H", description: "Everything that changed and who changed it", keywords: "histórico atividades log mudanças registro", match: startsWith("/admin/activity") },
    ],
  },
  {
    id: "archive",
    label: "ARCHIVE",
    items: [
      {
        href: "/admin/videos", label: "Watch Videos", icon: "W", description: "Browse and edit registered videos", keywords: "videos watch acervo",
        match: (p) => p === "/admin/videos" || (p.startsWith("/admin/videos/") && p !== "/admin/videos/new"),
      },
      { href: "/admin/videos/new", label: "Add New Video", icon: "+", description: "Register a new video", keywords: "novo adicionar", match: (p) => p === "/admin/videos/new" },
      { href: "/admin/import", label: "Content Import Center", icon: "I", description: "Discover and review YouTube playlist videos", keywords: "importar playlist youtube", match: startsWith("/admin/import") },
      { href: "/admin/eras", label: "Era Management", icon: "E", description: "Manage the central era catalog", keywords: "eras campanhas", match: startsWith("/admin/eras") },
      { href: "/admin/games/daily-archive", label: "Daily Archive", icon: "DA", description: "Schedule the video and clues of each day", keywords: "jogo game arquivo diário adivinhar agenda", match: startsWith("/admin/games") },
      { href: "/admin/visual", label: "Visual Studio", icon: "V", description: "Manage website images and visual assets", keywords: "imagens fotos", match: startsWith("/admin/visual") },
    ],
  },
  {
    id: "editorial",
    label: "NEWS AND AGENDA",
    items: [
      { href: "/admin/news", label: "News", icon: "N", description: "Manage archive news", keywords: "noticias", match: startsWith("/admin/news") },
      { href: "/admin/schedule", label: "Events", icon: "EV", description: "Manage the official schedule", keywords: "agenda eventos", match: startsWith("/admin/schedule") },
      { href: "/admin/editorial", label: "Sources and editorial queue", icon: "S", description: "Manage sources and editorial review", keywords: "fontes editorial fila", match: startsWith("/admin/editorial") },
    ],
  },
  {
    id: "community",
    label: "COMMUNITY",
    items: [
      { href: moderationHref, label: "Moderation", icon: "M", description: "Review community reports", keywords: "denuncias moderacao", match: (p) => p === moderationHref },
      { href: profilesHref, label: "Community profiles", icon: "PF", description: "Manage community profiles", keywords: "perfis usuarios contas", match: (p) => p === profilesHref },
    ],
  },
];

export const adminNavItems = adminNavigation.flatMap((section) => section.items);
