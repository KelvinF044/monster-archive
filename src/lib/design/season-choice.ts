"use client";

import { SEASON_CARD_COOKIE, SEASON_OFF_COOKIE } from "@/lib/season";
import { saveCookieChoice, useCookieChoice } from "./cookie-choice";

/** What a fan switched off in a seasonal theme: the effects and the Home card. Each cookie holds the edition
    ("new-year-2027"), so the next theme starts fresh. */
export type SeasonChoices = { off: string; card: string };

export function useSeasonChoices(initial: SeasonChoices): SeasonChoices {
  return { off: useCookieChoice(SEASON_OFF_COOKIE, initial.off), card: useCookieChoice(SEASON_CARD_COOKIE, initial.card) };
}

export const setSeasonEffects = (theme: string, on: boolean) => saveCookieChoice(SEASON_OFF_COOKIE, on ? "" : theme);
export const closeSeasonCard = (theme: string) => saveCookieChoice(SEASON_CARD_COOKIE, theme);
