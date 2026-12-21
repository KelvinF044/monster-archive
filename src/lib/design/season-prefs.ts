"use client";

import { createStoredChoice } from "./useStoredChoice";

/** Falling snow during the Christmas theme; a fan can switch it off on this device. */
export const SNOW_KEY = "ma-snow";
export const useSnow = createStoredChoice<"on" | "off">(SNOW_KEY, "on", (value): value is "on" | "off" => value === "on" || value === "off");

/** The Home holiday greeting card, once closed, stays closed on this device. */
export const XMAS_CARD_KEY = "ma-xmas-card-2026";
export const useXmasCard = createStoredChoice<"shown" | "hidden">(XMAS_CARD_KEY, "shown", (value): value is "shown" | "hidden" => value === "shown" || value === "hidden");
