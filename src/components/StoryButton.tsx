"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

/** Makes a story image (1080x1920) and opens the phone's share sheet, or downloads it on a computer. */
export default function StoryButton({ src, fileName, className = "" }: { src: string; fileName: string; className?: string }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    try {
      const url = `${src}${src.includes("?") ? "&" : "?"}lang=${pt ? "pt" : "en"}`;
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
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/20 px-4 text-xs font-bold text-white transition hover:bg-white/10 disabled:opacity-60 ${className}`}>
      <span aria-hidden="true">{busy ? "⏳" : "📲"}</span>
      {busy ? (pt ? "Gerando…" : "Making…") : (pt ? "Cartão para story" : "Story card")}
    </button>
  );
}
