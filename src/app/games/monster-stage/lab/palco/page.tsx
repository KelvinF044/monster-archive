import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../../game.css";
import PalcoLab from "./palco-lab";

/** Lab of the Stage: jump straight to a performance. Internal only: 404 on production, never indexed. */
export const metadata: Metadata = {
  title: "Monster Stage · lab palco",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function MonsterStagePalcoLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <PalcoLab />;
}
