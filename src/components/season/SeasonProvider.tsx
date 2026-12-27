"use client";

import dynamic from "next/dynamic";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";

import { useSeasonChoices, type SeasonChoices } from "@/lib/design/season-choice";
import { useSitePath } from "@/lib/i18n/navigation";
import { activeTheme, readTheme, seasonExcluded, type Season, type Theme } from "@/lib/season";
import SeasonFavicon from "./SeasonFavicon";

// Each theme's effects are a separate download made after the page is ready: they weigh nothing the rest of the year.
const EFFECTS: Record<Season, ReturnType<typeof dynamic>> = {
  christmas: dynamic(() => import("./ChristmasEffects"), { ssr: false }),
  "new-year": dynamic(() => import("./NewYearEffects"), { ssr: false }),
};

export type ActiveSeason = Theme & {
  /** False when this fan switched the effects off. */
  effects: boolean;
  /** False when this fan closed the Home card. */
  card: boolean;
  /** Date of the page on the server (ISO) and the theme pinned for testing, for themes that depend on the hour. */
  now: string;
  forced: string | null;
};

const SeasonContext = createContext<ActiveSeason | null>(null);

/** The seasonal theme active on this page (null outside the season, in /admin and in /games). */
export function useSeason() {
  return useContext(SeasonContext);
}

// Re-check the date every minute and whenever the page comes back (open tab or installed app crossing midnight).
function subscribe(callback: () => void) {
  const timer = window.setInterval(callback, 60_000);
  document.addEventListener("visibilitychange", callback);
  window.addEventListener("pageshow", callback);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", callback);
    window.removeEventListener("pageshow", callback);
  };
}

export default function SeasonProvider({ now, forced, choices, children }: {
  now: string; forced: string | null; choices: SeasonChoices; children: ReactNode;
}) {
  const pathname = useSitePath();
  const id = useSyncExternalStore(subscribe, () => activeTheme(new Date(), forced), () => activeTheme(new Date(now), forced));
  const { off, card } = useSeasonChoices(choices);
  const theme = id && !seasonExcluded(pathname) ? readTheme(id) : null;
  const active = theme && { ...theme, effects: off !== theme.id, card: card !== theme.id, now, forced };
  const shown = active?.effects ? active.season : undefined;
  const Effects = shown && EFFECTS[shown];
  return (
    <SeasonContext value={active}>
      <div className="contents" data-season={shown}>
        {children}
        <SeasonFavicon season={shown} />
        {Effects && <Effects />}
      </div>
    </SeasonContext>
  );
}
