"use client";

import { useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { mapsUrl, wazeUrl } from "@/lib/shows/model";

const pill = "inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-bold text-zinc-100 transition hover:border-violet-300 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-purple-400";

/** Opens the venue in a map app or copies the address (to paste in a ride app). */
export default function PlaceActions({ venue, address }: { venue: string; address: string }) {
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const place = `${venue}, ${address}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(place);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <a href={mapsUrl(place)} target="_blank" rel="noopener noreferrer" className={pill}><span aria-hidden="true">🗺️</span> Google Maps</a>
      <a href={wazeUrl(place)} target="_blank" rel="noopener noreferrer" className={pill}><span aria-hidden="true">🚗</span> Waze</a>
      <button type="button" onClick={copy} className={pill}>
        <span aria-hidden="true">📋</span>
        <span aria-live="polite">
          {status === "copied" ? (pt ? "Endereço copiado" : "Address copied") : status === "failed" ? (pt ? "Não deu para copiar" : "Could not copy") : (pt ? "Copiar endereço" : "Copy address")}
        </span>
      </button>
    </div>
  );
}
