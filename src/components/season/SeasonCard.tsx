"use client";

import dynamic from "next/dynamic";

import type { Season } from "@/lib/season";
import { useSeason } from "./SeasonProvider";

const CARDS: Record<Season, ReturnType<typeof dynamic>> = {
  christmas: dynamic(() => import("./ChristmasCard")),
  "new-year": dynamic(() => import("./NewYearCard")),
};

/** The Home card of the current theme. Once closed, it stays closed on this device until the next theme. */
export default function SeasonCard() {
  const season = useSeason();
  if (!season?.card) return null;
  const Card = CARDS[season.season];
  return <Card />;
}
