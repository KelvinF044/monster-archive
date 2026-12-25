import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../../game.css";
import TestPage from "./test-page";

/** Test page of the Preview: one button per stage of Fase 2, each one opens the game right there. Internal only: 404 on production, never indexed. */
export const metadata: Metadata = {
  title: "Monster Stage · testes",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function MonsterStageTestsPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <TestPage />;
}
