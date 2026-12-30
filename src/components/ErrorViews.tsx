"use client";

import Link from "@/components/SiteLink";
import type { ReactNode } from "react";

import { useLanguage } from "@/components/LanguageProvider";

const copy = {
  "pt-BR": {
    notFound: "Esta página não existe",
    notFoundHint: "O link pode estar errado, ou o conteúdo mudou de endereço ou saiu do acervo.",
    failed: "Algo deu errado",
    failedHint: "Não foi possível carregar esta página agora. Tente de novo em alguns segundos.",
    retry: "Tentar de novo",
    links: { "/": "Início", "/watch": "Vídeos", "/schedule": "Agenda", "/news": "Notícias" },
  },
  en: {
    notFound: "This page doesn't exist",
    notFoundHint: "The link may be wrong, or the content has moved or left the archive.",
    failed: "Something went wrong",
    failedHint: "This page could not be loaded right now. Please try again in a few seconds.",
    retry: "Try again",
    links: { "/": "Home", "/watch": "Videos", "/schedule": "Schedule", "/news": "News" },
  },
};

function useCopy() {
  const { locale, t } = useLanguage();
  return t.all(copy[locale]);
}

function Frame({ code, title, hint, children }: { code?: string; title: string; hint: string; children?: ReactNode }) {
  const { links } = useCopy();
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-lg flex-col items-center justify-center px-6 py-16 text-center text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon-192.png" alt="" width={88} height={88} className="rounded-[22px] shadow-[0_0_40px_rgba(139,92,246,0.35)]" />
      {code && <p className="mt-8 font-display text-6xl leading-none text-violet-300" aria-hidden="true">{code}</p>}
      <h1 className={`${code ? "mt-3" : "mt-8"} text-3xl uppercase tracking-wide sm:text-4xl`}>{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-zinc-400">{hint}</p>
      {children}
      <nav className="mt-8 flex flex-wrap justify-center gap-2">
        {Object.entries(links).map(([href, label]) => (
          <Link key={href} href={href} className="tap-target inline-flex min-h-10 items-center rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm font-bold text-zinc-200 hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-purple-300">
            {label}
          </Link>
        ))}
      </nav>
    </main>
  );
}

export function NotFoundView() {
  const text = useCopy();
  return <Frame code="404" title={text.notFound} hint={text.notFoundHint} />;
}

export function FailedView({ title, onRetry }: { title?: string; onRetry: () => void }) {
  const text = useCopy();
  return (
    <Frame title={title ?? text.failed} hint={text.failedHint}>
      <button type="button" data-failed-view="" onClick={onRetry} className="mt-8 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(139,92,246,0.35)] focus-visible:outline-2 focus-visible:outline-purple-300">
        {text.retry}
      </button>
    </Frame>
  );
}
