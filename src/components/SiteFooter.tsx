"use client";

import Link from "@/components/SiteLink";
import { useSitePath } from "@/lib/i18n/navigation";

import BrandMark from "@/components/BrandMark";
import { useLanguage } from "@/components/LanguageProvider";

/** One footer for the whole site (the admin and the games have their own frames). */
export default function SiteFooter() {
  const pathname = useSitePath();
  const { t } = useLanguage();
  if (pathname.startsWith("/admin") || pathname.startsWith("/games/")) return null;
  const links = [
    { href: "/start-here", label: t("Comece aqui", "Start here") },
    { href: "/watch", label: t("Vídeos", "Videos") },
    { href: "/members", label: t("Integrantes", "Members") },
    { href: "/discography", label: t("Discografia", "Discography") },
    { href: "/schedule", label: t("Agenda", "Schedule") },
    { href: "/news", label: t("Notícias", "News") },
    { href: "/games", label: t("Jogos", "Games") },
    { href: "/app", label: t("Instalar o app", "Install the app") },
    { href: "/#about", label: t("Sobre", "About") },
  ];
  return (
    <footer className="border-t border-white/10 bg-black/20 text-white">
      <div className="mx-auto grid max-w-7xl gap-5 px-6 py-8 md:grid-cols-[auto_1fr] md:items-center md:gap-10">
        <p className="text-lg"><BrandMark /></p>
        <nav aria-label={t("Rodapé", "Footer")} className="md:justify-self-end">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {links.map((link) => <li key={link.href}><Link href={link.href} prefetch={false} className="inline-flex min-h-9 items-center text-sm font-semibold text-zinc-300 hover:text-white">{link.label}</Link></li>)}
          </ul>
        </nav>
        <p className="text-xs leading-5 text-zinc-400 md:col-span-2">
          {t("Projeto independente feito por fãs. Sem afiliação com a YG Entertainment.", "Independent fan-made project. Not affiliated with YG Entertainment.")}
        </p>
      </div>
    </footer>
  );
}
