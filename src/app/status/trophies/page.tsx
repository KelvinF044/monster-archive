import { Suspense } from "react";
import { connection } from "next/server";

import { PageSkeleton } from "@/components/Skeletons";
import TrophyRoom from "@/components/trophies/TrophyRoom";
import { loadTrophies } from "@/lib/trophies/data";
import { pageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";

export const metadata = pageMetadata({
  title: "Trophy Room",
  description: "BABYMONSTER's music show wins, awards and certifications, each one with its source.",
  path: "/status/trophies",
});

export default function TrophiesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TrophiesContent />
    </Suspense>
  );
}

async function TrophiesContent() {
  await connection();
  const db = await createClient();
  const trophies = await loadTrophies(db).catch((error) => {
    console.error("Could not load trophies:", error);
    return [];
  });
  return <TrophyRoom trophies={trophies} />;
}
