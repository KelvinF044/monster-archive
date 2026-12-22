"use client";

import { useSiteRouter } from "@/lib/i18n/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { clearInbox, markAllRead, readInbox, type InboxItem } from "@/lib/app/inbox";
import { haptic } from "@/lib/app/native";

const copy = {
  "pt-BR": {
    open: "Notificações",
    unread: (n: number) => `${n} nova${n > 1 ? "s" : ""}`,
    empty: "Nenhuma notificação ainda. Os avisos de comeback, vídeos novos e aniversários aparecem aqui.",
    clear: "Limpar",
    close: "Fechar",
    settings: "Escolher o que receber",
    now: "agora",
    minutes: (n: number) => `há ${n} min`,
    hours: (n: number) => `há ${n} h`,
    days: (n: number) => (n === 1 ? "ontem" : `há ${n} dias`),
  },
  en: {
    open: "Notifications",
    unread: (n: number) => `${n} new`,
    empty: "No notifications yet. Comeback alerts, new videos and birthdays show up here.",
    clear: "Clear",
    close: "Close",
    settings: "Choose what you get",
    now: "now",
    minutes: (n: number) => `${n} min ago`,
    hours: (n: number) => `${n} h ago`,
    days: (n: number) => (n === 1 ? "yesterday" : `${n} days ago`),
  },
};

function ago(at: number, text: (typeof copy)["en"]) {
  const minutes = Math.floor((Date.now() - at) / 60_000);
  if (minutes < 1) return text.now;
  if (minutes < 60) return text.minutes(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return text.hours(hours);
  return text.days(Math.floor(hours / 24));
}

/**
 * Bell in the header with the latest notifications received on this phone,
 * for fans who missed or swiped away an alert. Shown once notifications are turned on.
 */
export default function NotificationBell() {
  const { t } = useLanguage();
  const router = useSiteRouter();
  const { locale } = useLanguage();
  const text = t.all(copy[locale]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<InboxItem[]>([]);
  const [enabled, setEnabled] = useState(false);

  const load = useCallback(() => {
    readInbox()
      .then((list) => {
        setItems(list);
        const granted = typeof Notification !== "undefined" && Notification.permission === "granted";
        setEnabled(granted || list.length > 0);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "inbox:changed") load();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    navigator.serviceWorker?.addEventListener("message", onMessage);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("ma-push-changed", load);
    return () => {
      navigator.serviceWorker?.removeEventListener("message", onMessage);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("ma-push-changed", load);
    };
  }, [load]);

  if (!enabled) return null;
  const unread = items.filter((item) => !item.read).length;

  function openInbox() {
    haptic();
    dialog.current?.showModal();
    if (unread) markAllRead(items).then(load).catch(() => undefined);
  }

  function go(item: InboxItem) {
    dialog.current?.close();
    const url = new URL(item.url, window.location.origin);
    if (url.origin === window.location.origin) router.push(url.pathname + url.search + url.hash);
  }

  return (
    <>
      <button
        type="button"
        onClick={openInbox}
        aria-label={unread ? `${text.open}: ${text.unread(unread)}` : text.open}
        className="tap-target relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-200 transition hover:border-purple-400/50 hover:bg-white/10 hover:text-white"
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0" />
        </svg>
        {unread > 0 && (
          <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-hot px-1 text-[11px] font-bold leading-none text-white ring-2 ring-[#07060b]">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <dialog
        ref={dialog}
        aria-label={text.open}
        onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
        className="m-0 mt-auto max-h-[80dvh] w-full max-w-none rounded-t-3xl border border-white/10 bg-[#111217] p-0 pb-[env(safe-area-inset-bottom)] text-white backdrop:bg-black/70 sm:m-auto sm:max-h-[70vh] sm:w-[min(92vw,440px)] sm:rounded-3xl sm:pb-0"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 className="font-display text-2xl uppercase tracking-wide">{text.open}</h2>
          <div className="flex items-center gap-1">
            {items.length > 0 && (
              <button type="button" onClick={() => clearInbox().then(load)} className="rounded-full px-3 py-1.5 text-xs font-bold text-zinc-400 hover:bg-white/10 hover:text-white">
                {text.clear}
              </button>
            )}
            <button type="button" onClick={() => dialog.current?.close()} aria-label={text.close} className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-zinc-400 hover:bg-white/10 hover:text-white">
              ×
            </button>
          </div>
        </div>
        <ul className="max-h-[calc(80dvh-8.5rem)] overflow-y-auto p-2 sm:max-h-[calc(70vh-8.5rem)]">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => go(item)} className="flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left hover:bg-white/[0.05]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/icon-192.png" alt="" width={36} height={36} className="mt-0.5 h-9 w-9 shrink-0 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={`truncate text-sm ${item.read ? "font-semibold text-zinc-200" : "font-bold text-white"}`}>{item.title}</span>
                    <span className="shrink-0 text-[11px] text-zinc-400">{ago(item.at, text)}</span>
                  </span>
                  {item.body && <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-zinc-400">{item.body}</span>}
                </span>
              </button>
            </li>
          ))}
          {items.length === 0 && <li className="px-5 py-10 text-center text-sm leading-relaxed text-zinc-400">{text.empty}</li>}
        </ul>
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => { dialog.current?.close(); router.push("/app#notificacoes"); }}
            className="w-full rounded-full border border-white/10 bg-white/[0.03] py-2.5 text-xs font-bold text-zinc-200 hover:bg-white/10"
          >
            {text.settings}
          </button>
        </div>
      </dialog>
    </>
  );
}
