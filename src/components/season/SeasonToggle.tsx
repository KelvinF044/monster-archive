"use client";

import { haptic } from "@/lib/app/native";
import { setSeasonEffects } from "@/lib/design/season-choice";
import { useLanguage } from "@/components/LanguageProvider";
import type { Season } from "@/lib/season";
import { useSeason } from "./SeasonProvider";

const LOOK: Record<Season, { on: string; icon: string; track: string; Icon: typeof SnowflakeIcon }> = {
  christmas: { on: "border-sky-200/40 bg-sky-300/10 text-sky-50", icon: "text-sky-200", track: "bg-sky-300/70", Icon: SnowflakeIcon },
  "new-year": { on: "border-amber-200/40 bg-amber-300/10 text-amber-50", icon: "text-amber-200", track: "bg-amber-300/70", Icon: FireworkIcon },
};

/** Switch for the effects of the current theme: what moves on the screen, the header, the logo's hat and the tab icon. */
export default function SeasonToggle({ className = "" }: { className?: string }) {
  const season = useSeason();
  const { t } = useLanguage();
  if (!season) return null;
  const { id, effects: on } = season;
  const look = LOOK[season.season];
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => {
        haptic();
        setSeasonEffects(id, !on);
      }}
      className={`tap-target inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition sm:text-sm ${
        on ? look.on : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-zinc-200"
      } ${className}`}
    >
      <look.Icon className={`h-4 w-4 ${on ? look.icon : "text-zinc-400"}`} />
      {season.season === "christmas" ? t("Tema de Natal", "Christmas theme") : t("Tema de Ano Novo", "New Year theme")}
      <span aria-hidden="true" className={`relative h-4 w-7 rounded-full transition ${on ? look.track : "bg-zinc-700"}`}>
        <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-[left] ${on ? "left-3.5" : "left-0.5"}`} />
      </span>
      <span className="sr-only">{on ? t("ligada", "on") : t("desligada", "off")}</span>
    </button>
  );
}

function SnowflakeIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="m9 4 3 2 3-2M9 20l3-2 3 2M4.2 10.5l3.4-.4-1.3-3.2M19.8 13.5l-3.4.4 1.3 3.2M4.2 13.5l3.4.4-1.3 3.2M19.8 10.5l-3.4-.4 1.3-3.2" />
    </svg>
  );
}

function FireworkIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M18.7 5.3l-2.8 2.8M8.1 15.9l-2.8 2.8" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
