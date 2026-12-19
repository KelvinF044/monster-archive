import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../../game.css";
import FxLab from "./fx-lab";

/** Lab for the R3 effects (toasts, stamp, confetti). Internal only: 404 on production, never indexed. */
export const metadata: Metadata = {
  title: "Monster Stage · lab fx",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function MonsterStageFxLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <FxLab />;
}
