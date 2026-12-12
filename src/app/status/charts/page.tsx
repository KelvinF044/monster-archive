import { Suspense } from "react";
import { connection } from "next/server";

import ChartsView from "@/components/charts/ChartsView";
import { loadSpotifyCharts } from "@/lib/charts/data";
import { pageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";

export const metadata = pageMetadata({
  title: "Charts",
  description: "BABYMONSTER on Spotify and YouTube: total and daily streams per song and album, monthly listeners and more, updated every day.",
  path: "/status/charts",
});

export default function ChartsPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-transparent" />}>
      <ChartsContent />
    </Suspense>
  );
}

async function ChartsContent() {
  await connection();
  const db = await createClient();
  const spotify = await loadSpotifyCharts(db).catch((error) => {
    console.error("Could not load Spotify charts:", error);
    return null;
  });
  return <ChartsView spotify={spotify} />;
}
