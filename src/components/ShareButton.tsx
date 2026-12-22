"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { languageOf } from "@/lib/i18n/config";
import Icon from "@/components/Icon";

const copy = {
  "pt-BR": { share: "Compartilhar", copied: "Link copiado", failed: "Não foi possível copiar" },
  en: { share: "Share", copied: "Link copied", failed: "Could not copy" },
};

/** Opens the phone's share sheet when available, otherwise copies the page link.
 *  The link carries ?lang so the preview (WhatsApp, X...) and the page open in the sharer's language.
 *  `compact`: only the icon on phones. */
export default function ShareButton({ path, title, compact = false }: { path: string; title: string; compact?: boolean }) {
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
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/15 text-sm font-semibold text-zinc-200 hover:border-purple-400/50 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-purple-400 ${compact ? "min-w-10 sm:px-4" : "px-4"} ${status !== "idle" && compact ? "px-4" : ""}`}
    >
      <Icon name="share" className="size-4" />
      <span aria-live="polite" className={compact && status === "idle" ? "sr-only sm:not-sr-only" : ""}>{status === "copied" ? text.copied : status === "failed" ? text.failed : text.share}</span>
    </button>
  );
}
