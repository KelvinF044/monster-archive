import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../game.css";
import Lab from "./lab";

/**
 * Monster Stage visual lab: compares today's interface with the Etapa R proposals using fixed
 * example data. Internal only: 404 on the production site, never indexed, linked from nowhere.
 */
export const metadata: Metadata = {
  title: "Monster Stage · lab",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function MonsterStageLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <Lab />;
}
