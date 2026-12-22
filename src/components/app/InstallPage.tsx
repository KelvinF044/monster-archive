"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import InstallGuide from "@/components/app/InstallGuide";
import NotificationSettings from "@/components/app/NotificationSettings";
import { promptInstall, useInstallPlatform, type InstallPlatform } from "@/lib/app/install";

const copy = {
  "pt-BR": {
    kicker: "App grátis, sem loja",
    title: "Monster Archive no seu celular",
    intro: "Instale direto do navegador. Não ocupa espaço como um app de loja e se atualiza sozinho.",
    perks: [
      ["Tela cheia", "Abre pelo ícone na tela inicial, sem barra do navegador."],
      ["Funciona sem internet", "As páginas que você já abriu continuam disponíveis."],
      ["Atalhos", "Segure o ícone para ir direto à Agenda, Novidades ou Arquivo Diário."],
      ["Notificações", "Avisos de vídeos novos, notícias, eventos e aniversários."],
    ],
    install: "Instalar agora",
    installed: "Você já está usando o app. Obrigado por fazer parte!",
    otherPhone: "Ajudar alguém com outro celular?",
    iphone: "iPhone",
    android: "Android",
  },
  en: {
    kicker: "Free app, no store",
    title: "Monster Archive on your phone",
    intro: "Install it right from your browser. It doesn't take up space like a store app and updates itself.",
    perks: [
      ["Full screen", "Opens from your home screen icon, without the browser bar."],
      ["Works offline", "Pages you've already opened stay available."],
      ["Shortcuts", "Long-press the icon to jump to Schedule, What's new or Daily Archive."],
      ["Notifications", "Alerts for new videos, news, events and birthdays."],
    ],
    install: "Install now",
    installed: "You're already using the app. Thanks for being here!",
    otherPhone: "Helping someone with another phone?",
    iphone: "iPhone",
    android: "Android",
  },
};

export default function InstallPage() {
  const { t } = useLanguage();
  const { locale } = useLanguage();
  const text = t.all(copy[locale]);
  const platform = useInstallPlatform();
  const [other, setOther] = useState<InstallPlatform>("ios-safari");

  return (
    <main className="mx-auto w-full max-w-xl px-5 pb-16 pt-10 text-white">
      <div className="flex flex-col items-center text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" width={96} height={96} className="rounded-[24px] shadow-[0_0_48px_rgba(139,92,246,0.4)]" />
        <p className="mt-6 text-xs font-bold uppercase tracking-widest text-violet-300">{text.kicker}</p>
        <h1 className="mt-2 text-4xl uppercase leading-none tracking-wide sm:text-5xl">{text.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">{text.intro}</p>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-2">
        {text.perks.map(([title, body]) => (
          <li key={title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
            <p className="text-sm font-bold">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">{body}</p>
          </li>
        ))}
      </ul>

      <section className="mt-8 min-h-40">
        {platform === "installed" ? (
          <p className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4 text-center text-sm font-semibold">{text.installed}</p>
        ) : platform === "android" ? (
          <button
            type="button"
            onClick={() => promptInstall()}
            className="w-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-4 text-base font-bold shadow-[0_0_24px_rgba(139,92,246,0.4)]"
          >
            {text.install}
          </button>
        ) : platform !== "unknown" ? (
          <InstallGuide platform={platform} />
        ) : null}
      </section>

      <div id="notificacoes" className="mt-8 scroll-mt-24"><NotificationSettings /></div>

      <details className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
        <summary className="cursor-pointer text-sm font-bold text-zinc-300">{text.otherPhone}</summary>
        <div className="mt-4 flex gap-2">
          {([["ios-safari", text.iphone], ["android-manual", text.android]] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setOther(value)}
              aria-pressed={other === value}
              className={`rounded-full border px-4 py-1.5 text-xs font-bold ${other === value ? "border-violet-400/50 bg-violet-500/20 text-white" : "border-white/10 text-zinc-300"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4"><InstallGuide platform={other} /></div>
      </details>
    </main>
  );
}
