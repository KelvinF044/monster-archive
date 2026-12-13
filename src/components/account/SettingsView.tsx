"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AccountLogout } from "@/components/AccountForm";
import AccountTabs, { AccountMiniHeader } from "@/components/account/AccountTabs";
import TimeModeToggle from "@/components/editorial/TimeModeToggle";
import { useLanguage } from "@/components/LanguageProvider";
import MarathonToggle from "@/components/MarathonToggle";
import NotificationSettings from "@/components/app/NotificationSettings";
import { authMessages } from "@/lib/auth/messages";
import type { Locale } from "@/lib/i18n/config";

const copy = {
  "pt-BR": {
    title: "Configurações",
    language: "Idioma", languageHint: "Idioma do site neste aparelho.",
    time: "Horários da agenda", timeHint: "Mostrar os horários dos eventos no seu fuso ou no horário da Coreia.",
    marathon: "Modo maratona", marathonHint: "Ao terminar um vídeo, o próximo começa sozinho. Fica salvo na sua conta.",
    privacy: "Privacidade", public: "Seu perfil está público.", private: "Seu perfil está privado.",
    privacyHint: "Visibilidade, favoritos e histórico compartilhados ficam em Editar perfil.", editProfile: "Abrir Editar perfil",
    account: "Conta", email: "E-mail", password: "Senha", changePassword: "Trocar senha",
    passwordHint: "Enviamos um link para o seu e-mail para criar uma nova senha.",
  },
  en: {
    title: "Settings",
    language: "Language", languageHint: "Site language on this device.",
    time: "Schedule times", timeHint: "Show event times in your time zone or in Korea time.",
    marathon: "Marathon mode", marathonHint: "When a video ends, the next one starts by itself. Saved to your account.",
    privacy: "Privacy", public: "Your profile is public.", private: "Your profile is private.",
    privacyHint: "Visibility and shared favorites and history are in Edit profile.", editProfile: "Open Edit profile",
    account: "Account", email: "Email", password: "Password", changePassword: "Change password",
    passwordHint: "We send a link to your email to create a new password.",
  },
};

function Row({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-white/10 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-bold">{title}</p>
        {hint && <p className="mt-0.5 text-xs text-zinc-400">{hint}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 sm:px-5">
      <h2 className="pt-4 text-xs font-bold uppercase tracking-widest text-purple-300">{title}</h2>
      {children}
    </section>
  );
}

export default function SettingsView({ identity, stats, isPublic, email, canManage }: {
  identity: { name: string; handle: string | null; avatarUrl: string | null };
  stats: { favorites: number | null; lists: number | null; watched: number | null };
  isPublic: boolean;
  email?: string;
  canManage: boolean;
}) {
  const { locale, setLocale } = useLanguage();
  const text = copy[locale === "pt-BR" ? "pt-BR" : "en"];
  const auth = authMessages(locale);
  const languages: { value: Locale; label: string }[] = [{ value: "pt-BR", label: "Português" }, { value: "en", label: "English" }];

  return (
    <main className="community-surface min-h-[calc(100svh-5rem)] text-white">
      <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-6 sm:py-10">
        <h1 className="sr-only">{text.title}</h1>
        <AccountMiniHeader name={identity.name} handle={identity.handle} avatarUrl={identity.avatarUrl} />
        <AccountTabs active="settings" counts={stats} />

        <Card title={text.title}>
          <Row title={text.language} hint={text.languageHint}>
            <div role="group" aria-label={text.language} className="inline-flex gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
              {languages.map((option) => (
                <button key={option.value} type="button" onClick={() => setLocale(option.value)} aria-pressed={locale === option.value}
                  className={`rounded-full px-3 py-2 text-xs font-bold ${locale === option.value ? "bg-white text-black" : "text-zinc-300 hover:text-white"}`}>
                  {option.label}
                </button>
              ))}
            </div>
          </Row>
          <Row title={text.time} hint={text.timeHint}><TimeModeToggle locale={locale} /></Row>
          <Row title={text.marathon} hint={text.marathonHint}><MarathonToggle /></Row>
        </Card>

        <NotificationSettings />

        <Card title={text.privacy}>
          <Row title={isPublic ? text.public : text.private} hint={text.privacyHint}>
            <Link href="/account?edit=1" className="inline-flex rounded-full border border-white/20 px-4 py-2 text-xs font-bold hover:bg-white/10">{text.editProfile}</Link>
          </Row>
        </Card>

        <Card title={text.account}>
          <Row title={text.email}><span className="break-all text-sm text-zinc-300">{email}</span></Row>
          <Row title={text.password} hint={text.passwordHint}>
            <Link href="/forgot-password" className="inline-flex rounded-full border border-white/20 px-4 py-2 text-xs font-bold hover:bg-white/10">{text.changePassword}</Link>
          </Row>
          <div className="flex flex-wrap items-center gap-3 py-4">
            {canManage && <Link href="/admin" prefetch={false} className="rounded-full bg-purple-700 px-5 py-2.5 text-sm font-bold hover:bg-purple-600">{auth.manage}</Link>}
            <AccountLogout />
          </div>
        </Card>
      </div>
    </main>
  );
}
