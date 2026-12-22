"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import Icon from "@/components/Icon";
import { localPath } from "@/lib/i18n/paths";

/** Asks the app's service worker to keep this page, in the current language, to open without internet at the venue. */
export default function KeepOffline({ path }: { path: string }) {
  const { lang, t } = useLanguage();
  const [kept, setKept] = useState(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const worker = navigator.serviceWorker;
    let channel: MessageChannel | null = null;
    let open = true;
    const ask = () => {
      worker.ready.then((registration) => {
        if (!open) return;
        channel?.port1.close();
        channel = new MessageChannel();
        channel.port1.onmessage = (event) => { if (event.data === true) setKept(true); };
        registration.active?.postMessage({ type: "keep-page", path: localPath(path, lang) }, [channel.port2]);
      }).catch(() => undefined);
    };
    ask();
    // After a site update the first answer may come from the old worker, which does not know this request.
    worker.addEventListener("controllerchange", ask);
    return () => { open = false; worker.removeEventListener("controllerchange", ask); channel?.port1.close(); };
  }, [path, lang]);

  if (!kept) return null;
  return (
    <p role="status" className="text-xs leading-snug text-emerald-200 sm:text-sm">
      <Icon name="offline" className="mr-1" />{t("Guardado: abre mesmo sem internet", "Saved: opens even without internet")}
    </p>
  );
}
