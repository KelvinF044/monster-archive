"use client";

import { useEffect } from "react";

import type { Season } from "@/lib/season";

/**
 * Browser tab icon dressed for the season (Santa hat, party hat); the normal icon comes back when the theme ends
 * or is switched off. Installed apps keep their home-screen icon (phones only read it at install time).
 * Watches <head> because page changes can render the icon links again.
 */
export default function SeasonFavicon({ season }: { season: Season | undefined }) {
  useEffect(() => {
    if (!season) return;
    const apply = () => {
      document.head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((link) => {
        if (link.dataset.seasonHref !== undefined) return;
        const original = link.getAttribute("href") ?? "";
        link.dataset.seasonHref = original;
        link.href = link.type === "image/svg+xml" || original.includes(".svg") ? `/icons/icon-${season}.svg` : `/icons/icon-${season}-64.png`;
      });
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      document.head.querySelectorAll<HTMLLinkElement>("link[data-season-href]").forEach((link) => {
        link.setAttribute("href", link.dataset.seasonHref ?? "");
        delete link.dataset.seasonHref;
      });
    };
  }, [season]);
  return null;
}
