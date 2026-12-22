"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { languageOf } from "@/lib/i18n/config";

const copy = {
  "pt-BR": { share: "Compartilhar", copied: "Link copiado", failed: "Não foi possível copiar" },
  en: { share: "Share", copied: "Link copied", failed: "Could not copy" },
};

/** Opens the phone's share sheet when available, otherwise copies the page link.
 *  The link carries ?lang so the preview (WhatsApp, X...) and the page open in the sharer's language. */
export default function ShareButton({ path, title }: { path: string; title: string }) {
  const { lang, locale, t } = useLanguage();
  const text = t.all(copy[locale]);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function share() {
    const link = new URL(path, window.location.origin);
    link.searchParams.set("lang", languageOf(lang).query);
    const url = link.toString();
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-3.5 text-sm font-semibold text-zinc-200 hover:border-purple-400/50 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-purple-400"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" /><path d="m16 6-4-4-4 4" /><path d="M12 2v13" />
      </svg>
      <span aria-live="polite">{status === "copied" ? text.copied : status === "failed" ? text.failed : text.share}</span>
    </button>
  );
}
