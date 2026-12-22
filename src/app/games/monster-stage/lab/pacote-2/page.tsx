import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../../game.css";
import PacoteLab from "./pacote-lab";

/** Lab of package P2 (routine and building): every window with a sample game. Internal only: 404 on production, never indexed. */
export const metadata: Metadata = {
  title: "Monster Stage · lab pacote 2",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function MonsterStagePacoteLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <PacoteLab />;
}
