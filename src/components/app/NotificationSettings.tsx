"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import NavigationLink from "@/components/NavigationLink";
import { disablePush, enablePush, pushSupport, savedTopics, sendTestPush, updateTopics, type PushSupport } from "@/lib/push/client";
import { PUSH_TOPICS, TOPIC_LABELS, type PushTopic } from "@/lib/push/topics";

const copy = {
  "pt-BR": {
    title: "Notificações",
    intro: "Receba avisos no celular, como num app. Escolha o que interessa e mude quando quiser.",
    enable: "Ativar notificações",
    enabling: "Ativando...",
    on: "Notificações ativadas neste aparelho.",
    test: "Enviar um teste",
    testSent: "Teste enviado! Deve chegar em alguns segundos.",
    testFailed: "O teste não chegou. Tente de novo em alguns segundos.",
    off: "Desativar neste aparelho",
    denied: "As notificações estão bloqueadas para este site. Libere nas configurações do navegador (ícone de cadeado ou ⋮ → Configurações do site → Notificações) e tente de novo.",
    needsInstall: "No iPhone, a Apple só permite notificações no app instalado. Instale o Monster Archive na tela inicial e abra por lá para ativar.",
    installLink: "Como instalar",
    unsupported: "Este navegador não recebe notificações. Abra o site no Chrome (Android) ou instale o app no iPhone.",
    error: "Não deu certo. Verifique sua conexão e tente de novo.",
    loading: "Carregando...",
  },
  en: {
    title: "Notifications",
    intro: "Get alerts on your phone, just like an app. Pick what you care about and change it anytime.",
    enable: "Turn on notifications",
    enabling: "Turning on...",
    on: "Notifications are on for this device.",
    test: "Send a test",
    testSent: "Test sent! It should arrive in a few seconds.",
    testFailed: "The test didn't arrive. Try again in a few seconds.",
    off: "Turn off on this device",
    denied: "Notifications are blocked for this site. Allow them in your browser settings (lock icon or ⋮ → Site settings → Notifications) and try again.",
    needsInstall: "On iPhone, Apple only allows notifications in the installed app. Add Monster Archive to your home screen and open it from there to turn them on.",
    installLink: "How to install",
    unsupported: "This browser can't receive notifications. Open the site in Chrome (Android) or install the app on iPhone.",
    error: "Something went wrong. Check your connection and try again.",
    loading: "Loading...",
  },
};

const noop = () => () => undefined;

/** Turn notifications on/off for this phone and choose topics. Works without an account. */
export default function NotificationSettings({ id = "notificacoes" }: { id?: string }) {
  const { locale } = useLanguage();
  const lang = locale === "pt-BR" ? "pt-BR" : "en";
  const text = copy[lang];
  const support = useSyncExternalStore<PushSupport | null>(noop, pushSupport, () => null);
  const [topics, setTopics] = useState<PushTopic[] | null>(null);
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (support !== "supported") return;
    savedTopics()
      .then((saved) => {
        setDenied(Notification.permission === "denied");
        setTopics(saved);
      })
      .catch(() => setTopics(null));
  }, [support]);

  // Keep the saved language in step with the site's language.
  useEffect(() => {
    if (topics) updateTopics(topics, lang).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  async function turnOn() {
    setBusy(true);
    setNote(null);
    try {
      const result = await enablePush(lang);
      if (result.ok) setTopics(result.topics);
      else setDenied(result.permission === "denied");
    } catch {
      setNote(text.error);
    } finally {
      setBusy(false);
    }
  }

  async function toggle(topic: PushTopic) {
    if (!topics) return;
    const next = topics.includes(topic) ? topics.filter((item) => item !== topic) : [...topics, topic];
    setTopics(next);
    try {
      setTopics(await updateTopics(next, lang));
    } catch {
      setTopics(topics);
      setNote(text.error);
    }
  }

  async function turnOff() {
    setBusy(true);
    try {
      await disablePush();
      setTopics(null);
    } catch {
      setNote(text.error);
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setNote(null);
    setNote((await sendTestPush(lang).catch(() => false)) ? text.testSent : text.testFailed);
  }

  return (
    <section id={id} className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/40 to-fuchsia-500/30">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0" />
          </svg>
        </span>
        <h2 className="text-2xl uppercase tracking-wide">{text.title}</h2>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text.intro}</p>

      <div className="mt-4">
        {support === null ? (
          <p className="text-sm text-zinc-500">{text.loading}</p>
        ) : support === "needs-install" ? (
          <p className="text-sm leading-relaxed text-zinc-300">
            {text.needsInstall}{" "}
            <NavigationLink href="/app" className="font-bold text-violet-300 underline underline-offset-4">{text.installLink}</NavigationLink>
          </p>
        ) : support === "unsupported" ? (
          <p className="text-sm leading-relaxed text-zinc-300">{text.unsupported}</p>
        ) : denied ? (
          <p className="text-sm leading-relaxed text-zinc-300">{text.denied}</p>
        ) : topics === null ? (
          <button
            type="button"
            onClick={turnOn}
            disabled={busy}
            className="w-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_24px_rgba(139,92,246,0.35)] disabled:opacity-60"
          >
            {busy ? text.enabling : text.enable}
          </button>
        ) : (
          <>
            <p className="text-sm font-semibold text-emerald-300">{text.on}</p>
            <ul className="mt-3 divide-y divide-white/5 rounded-2xl border border-white/10">
              {PUSH_TOPICS.map((topic) => {
                const [label, hint] = TOPIC_LABELS[topic][lang];
                const checked = topics.includes(topic);
                return (
                  <li key={topic}>
                    <label className="flex cursor-pointer items-center gap-3 px-4 py-3">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-white">{label}</span>
                        <span className="block text-xs text-zinc-400">{hint}</span>
                      </span>
                      <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => toggle(topic)} />
                      <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full bg-white/15 transition-colors peer-checked:bg-violet-500 peer-focus-visible:outline-2 peer-focus-visible:outline-violet-300 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
                    </label>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={test} className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold text-white">{text.test}</button>
              <button type="button" onClick={turnOff} disabled={busy} className="rounded-full px-4 py-2 text-sm font-bold text-zinc-400 hover:text-white">{text.off}</button>
            </div>
          </>
        )}
        {note && <p role="status" className="mt-3 text-xs text-zinc-300">{note}</p>}
      </div>
    </section>
  );
}
