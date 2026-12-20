import { createElement, type ReactNode } from "react";

import type { getCopy } from "../copy";
import type { Attr, Rank } from "../engine";
import { ACTIVITY_ICONS, TAB_ICONS } from "../icons";

/** Shared UI types and constants for the Monster Stage screens. */

export type Copy = ReturnType<typeof getCopy>;
export type Tab = "trainees" | "jobs" | "agency" | "auditions" | "goals";
export const TABS: Tab[] = ["trainees", "jobs", "agency", "auditions", "goals"];

/** Real milliseconds per in-game day: normal (10 s), fast, very fast. */
export const SPEED_MS = [0, 10000, 5000, 2000];
export type HelpKey = "event" | "proposal" | "tip" | "audition";
/** Drawn icons (icons.tsx) as ready elements, so `{TAB_ICON[tab]}` and `{ACT_ICON[a]}` keep working in JSX. */
export const TAB_ICON = Object.fromEntries(
  (Object.keys(TAB_ICONS) as Tab[]).map((t) => [t, createElement(TAB_ICONS[t], { size: 20, className: "inline-block align-[-0.2em]" })]),
) as Record<Tab, ReactNode>;
export const ACT_ICON = Object.fromEntries(
  (Object.keys(ACTIVITY_ICONS) as (Attr | "rest")[]).map((a) => [a, createElement(ACTIVITY_ICONS[a], { size: 14, duo: false, className: "inline-block align-[-0.15em]" })]),
) as Record<Attr | "rest", ReactNode>;

export const RANK_STYLE: Record<Rank, string> = {
  D: "bg-zinc-700 text-zinc-100",
  C: "bg-sky-700 text-white",
  B: "bg-emerald-600 text-white",
  A: "bg-violet-600 text-white",
  S: "bg-amber-400 text-black",
  SS: "bg-gradient-to-r from-[#ff2e88] to-amber-300 text-black",
};

/** Formats money for the current language. */
export type MoneyFn = (n: number) => string;
