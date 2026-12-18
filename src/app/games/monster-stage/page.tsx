import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "./game.css";
import MonsterStageGame from "./game";

/**
 * Monster Stage prototype. Kept out of production on purpose: it only renders on Preview and
 * local builds, is never indexed and has no link in the site menu until the owner approves it.
 */
export const metadata: Metadata = {
  title: "Monster Stage (prototype)",
  robots: { index: false, follow: false },
};

export default function MonsterStagePage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <MonsterStageGame />;
}
