import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../../game.css";
import PacoteLab from "./pacote-lab";

/** Lab of package P5 (story of Fase 1, final evaluation, news and diary) with a sample game. Internal only: 404 on production, never indexed. */
export const metadata: Metadata = {
  title: "Monster Stage · lab pacote 5",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function MonsterStagePacoteLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <PacoteLab />;
}
