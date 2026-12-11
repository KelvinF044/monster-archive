"use client";

import { MEMBER_ACCENTS } from "./colors";
import { createStoredChoice } from "./useStoredChoice";

/** The fan's favorite member ("bias"); "" when none was picked. */
export const BIAS_KEY = "ma-bias";
export const useBias = createStoredChoice<string>(BIAS_KEY, "", (value): value is string => value === "" || value in MEMBER_ACCENTS);

/** Marathon mode: when a video ends, the next one starts by itself. */
export const useMarathon = createStoredChoice<"on" | "off">("ma-marathon", "off", (value): value is "on" | "off" => value === "on" || value === "off");
