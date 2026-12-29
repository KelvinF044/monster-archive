"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import Icon from "@/components/Icon";
import { languageOf } from "@/lib/i18n/config";

/** Makes a story image (1080x1920) and opens the phone's share sheet, or downloads it on a computer.
 *  `compact`: only the icon on phones. */
export default function StoryButton({ src, fileName, className = "", compact = false }: { src: string; fileName: string; className?: string; compact?: boolean }) {
  const { t, lang, locale } = useLanguage();
  // The games draw their cards only in Portuguese and English.
  const cardLang = languageOf(src.startsWith("/games/") ? locale : lang).query;
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    try {
      const url = `${src}${src.includes("?") ? "&" : "?"}lang=${cardLang}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("story failed");
      const blob = await response.blob();
      const file = new File([blob], `${fileName}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "MONSTER ARCHIVE" }).catch(() => undefined);
      } else {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      }
    } catch {
      window.open(src, "_blank", "noopener");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={share} disabled={busy}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/20 text-xs font-bold text-white transition hover:bg-white/10 disabled:opacity-60 ${compact ? "min-w-10 sm:px-4" : "px-4"} ${className}`}>
      <Icon name="story" className={`size-4 ${busy ? "animate-pulse" : ""}`} />
      <span className={compact ? "sr-only sm:not-sr-only" : ""}>{busy ? t("Gerando…", "Making…") : t("Cartão para story", "Story card")}</span>
    </button>
  );
}
