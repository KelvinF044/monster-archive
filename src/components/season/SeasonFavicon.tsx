"use client";

import { useEffect } from "react";

const CHRISTMAS_SVG = "/icons/icon-christmas.svg";
const CHRISTMAS_PNG = "/icons/icon-christmas-64.png";

/**
 * Browser tab icon with a Santa hat while the Christmas theme is on; the normal icon comes back when it ends
 * or is switched off. Installed apps keep their home-screen icon (phones only read it at install time).
 * Watches <head> because page changes can render the icon links again.
 */
export default function SeasonFavicon({ on }: { on: boolean }) {
  useEffect(() => {
    if (!on) return;
    const apply = () => {
      document.head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((link) => {
        if (link.dataset.seasonHref !== undefined) return;
        const original = link.getAttribute("href") ?? "";
        link.dataset.seasonHref = original;
        link.href = link.type === "image/svg+xml" || original.includes(".svg") ? CHRISTMAS_SVG : CHRISTMAS_PNG;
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
  }, [on]);
  return null;
}
