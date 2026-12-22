import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "../../../game.css";
import AgencyLab from "./agency-lab";

/** Lab for the agency building (light, seasons, rooms, people). Internal only: 404 on production, never indexed. */
export const metadata: Metadata = {
  title: "Monster Stage · lab prédio",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AgencyLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <AgencyLab />;
}
