"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { localPath, readPath } from "@/lib/i18n/paths";

const copy = {
  "pt-BR": {
    title: "Sem conexão",
    body: "Parece que você está sem internet. Assim que a conexão voltar, é só tentar de novo.",
    retry: "Tentar de novo",
    saved: "Páginas salvas no seu celular",
    savedHint: "Elas abrem mesmo sem internet.",
    home: "Início",
    pages: { "/schedule": "Agenda", "/watch": "Vídeos", "/members": "Integrantes", "/whats-new": "Novidades", "/votes": "Votações", "/start-here": "Comece aqui", "/discography": "Discografia", "/on-this-day": "Neste dia", "/news": "Notícias", "/status/charts": "Charts", "/status/trophies": "Sala de Troféus", "/games/daily-archive": "Arquivo Diário" } as Record<string, string>,
  },
  en: {
    title: "You're offline",
    body: "Looks like there's no internet right now. Once you're back online, just try again.",
    retry: "Try again",
    saved: "Pages saved on your phone",
    savedHint: "They open even without internet.",
    home: "Home",
    pages: { "/schedule": "Schedule", "/watch": "Videos", "/members": "Members", "/whats-new": "What's new", "/votes": "Votes", "/start-here": "Start here", "/discography": "Discography", "/on-this-day": "On this day", "/news": "News", "/status/charts": "Charts", "/status/trophies": "Trophy Room", "/games/daily-archive": "Daily Archive" } as Record<string, string>,
  },
};

type SavedPage = { href: string; label: string };

function labelFor(href: string, home: string, pages: Record<string, string>) {
  const { path } = readPath(href);
  if (path === "/") return home;
  if (pages[path]) return pages[path];
  const last = decodeURIComponent(path.split("?")[0].split("/").filter(Boolean).pop() ?? path);
  return last.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function OfflineView() {
  const { lang, locale, t } = useLanguage();
  const text = t.all(copy[locale]);
  const [saved, setSaved] = useState<SavedPage[]>([]);

  useEffect(() => {
    if (!("caches" in window)) return;
    caches
      .keys()
      .then((keys) => keys.find((key) => key.startsWith("ma-pages-")))
      .then((key) => (key ? caches.open(key).then((cache) => cache.keys()) : []))
      .then((requests) => {
        const paths = requests.map((request) => {
          const url = new URL(request.url);
          return url.pathname + url.search;
        });
        // A page kept in two languages shows once, in the visitor's language when there is a copy in it.
        const newest = paths.reverse();
        const pages = new Map(newest.map((href) => [localPath(href, "en"), newest.find((other) => other === localPath(href, lang)) ?? href]));
        setSaved([...pages.values()].slice(0, 12).map((href) => ({ href, label: labelFor(href, text.home, text.pages) })));
      })
      .catch(() => undefined);
  }, [lang, text]);

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center px-6 py-16 text-center text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon-192.png" alt="" width={88} height={88} className="rounded-[22px] shadow-[0_0_40px_rgba(139,92,246,0.35)]" />
      <h1 className="mt-8 text-4xl uppercase tracking-wide">{text.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400">{text.body}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-8 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(139,92,246,0.35)]"
      >
        {text.retry}
      </button>

      {saved.length > 0 && (
        <section className="mt-12 w-full text-left">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">{text.saved}</h2>
          <p className="mt-1 text-xs text-zinc-400">{text.savedHint}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {saved.map((page) => (
              <li key={page.href}>
                {/* Plain links: a full page load lets the service worker serve the saved copy. */}
                <a href={page.href} className="chip inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-200">
                  {page.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
