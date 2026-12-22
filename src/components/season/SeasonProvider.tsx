"use client";

import { useSitePath } from "@/lib/i18n/navigation";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";

import { useSnow } from "@/lib/design/season-prefs";
import { activeSeason, seasonExcluded, type Season } from "@/lib/season";
import SeasonFavicon from "./SeasonFavicon";
import SleighFlyover from "./SleighFlyover";
import Snowfall from "./Snowfall";

const SeasonContext = createContext<Season | null>(null);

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

export default function SeasonProvider({ initial, forced, children }: {
  initial: Season | null; forced: string | null; children: ReactNode;
}) {
  const pathname = useSitePath();
  const season = useSyncExternalStore(subscribe, () => activeSeason(new Date(), forced), () => initial);
  const [effects] = useSnow();
  const active = seasonExcluded(pathname) ? null : season;
  return (
    <SeasonContext value={active}>
      <div className="contents" data-season={active ?? undefined}>
        {children}
        <SeasonFavicon on={active === "christmas" && effects !== "off"} />
        {active === "christmas" && (
          <>
            <Snowfall />
            <SleighFlyover />
          </>
        )}
      </div>
    </SeasonContext>
  );
}
