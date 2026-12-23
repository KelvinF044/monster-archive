import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../../game.css";
import PacoteLab from "./pacote-lab";

/** Lab of package P6 (guide, opinion card, end of Fase 0) with a sample game. Internal only: 404 on production, never indexed. */
export const metadata: Metadata = {
  title: "Monster Stage · lab pacote 6",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function MonsterStagePacoteLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <PacoteLab />;
}
