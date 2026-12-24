import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../../game.css";
import FaseLab from "./fase-lab";

/** Lab of Fase 2, package 3 (night of the debut, result, wall of the fans, the agency after it) with sample games. Internal only: 404 on production, never indexed. */
export const metadata: Metadata = {
  title: "Monster Stage · lab fase 2 pacote 3",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function MonsterStageFaseLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <FaseLab />;
}
