"use client";

import type { ReactNode } from "react";

import Icon from "@/components/Icon";
import { useLanguage } from "@/components/LanguageProvider";
import { haptic } from "@/lib/app/native";
import { closeSeasonCard } from "@/lib/design/season-choice";
import { useSeason } from "./SeasonProvider";
import SeasonToggle from "./SeasonToggle";

/** Shared frame of the themed Home cards: drawing, title, text, buttons, the theme's switch and the close button. */
export default function CardFrame({ title, art, decoration, tone, children, action }: {
  title: string; art: ReactNode; decoration?: ReactNode; tone: string; children: ReactNode; action: ReactNode;
}) {
  const season = useSeason();
  const { t } = useLanguage();
  return (
    <section aria-labelledby="season-card-title" className="season-card mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <div className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br p-5 pr-14 sm:p-6 sm:pr-16 ${tone}`}>
        {decoration}
        <div className="absolute right-2 top-2 z-10">
          <button
            type="button"
            onClick={() => {
              haptic();
              if (season) closeSeasonCard(season.id);
            }}
            aria-label={t("Fechar mensagem de boas-festas", "Close holiday message")}
            className="tap-target flex h-11 w-11 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          {art}
          <div className="min-w-0 flex-1">
            <h2 id="season-card-title" className="font-display text-2xl uppercase leading-none tracking-wide text-white sm:text-3xl">{title}</h2>
            {children}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {action}
            <SeasonToggle />
          </div>
        </div>
      </div>
    </section>
  );
}
