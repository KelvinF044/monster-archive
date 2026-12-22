"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

/** Asks the app's service worker to keep this page, in the current language, to open without internet at the venue. */
export default function KeepOffline({ path }: { path: string }) {
  const { locale } = useLanguage();
  const [kept, setKept] = useState(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const channel = new MessageChannel();
    channel.port1.onmessage = (event) => { if (event.data === true) setKept(true); };
    navigator.serviceWorker.ready
      .then((registration) => registration.active?.postMessage({ type: "keep-page", path }, [channel.port2]))
      .catch(() => undefined);
    return () => channel.port1.close();
  }, [path, locale]);

  if (!kept) return null;
  return (
    <p role="status" className="text-xs leading-snug text-emerald-200 sm:text-sm">
      <span aria-hidden="true">📶 </span>{locale === "pt-BR" ? "Guardado: abre mesmo sem internet" : "Saved: opens even without internet"}
    </p>
  );
}
