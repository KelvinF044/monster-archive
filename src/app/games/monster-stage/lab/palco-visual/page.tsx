import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../../game.css";
import PalcoVisualLab from "./palco-lab";

/** Lab for the look of the stage (places, styles, hype, sections, notes). Internal only: 404 on production, never indexed. */
export const metadata: Metadata = {
  title: "Monster Stage · lab palco visual",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function PalcoVisualLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <PalcoVisualLab />;
}
