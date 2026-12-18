import type { getCopy } from "../copy";
import type { Attr, Rank } from "../engine";

/** Shared UI types and constants for the Monster Stage screens. */

export type Copy = ReturnType<typeof getCopy>;
export type Tab = "trainees" | "jobs" | "agency" | "auditions" | "goals";
export const TABS: Tab[] = ["trainees", "jobs", "agency", "auditions", "goals"];

/** Real milliseconds per in-game day: normal (10 s), fast, very fast. */
export const SPEED_MS = [0, 10000, 5000, 2000];
export type HelpKey = "event" | "proposal" | "tip" | "audition";
export const TAB_ICON: Record<Tab, string> = { trainees: "👥", jobs: "💼", agency: "🏢", auditions: "🎤", goals: "🎯" };
export const ACT_ICON: Record<Attr | "rest", string> = { rest: "💤", vocal: "🎤", dance: "💃", rap: "🎧", visual: "📸", charisma: "✨", variety: "😂" };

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
