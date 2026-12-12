import TrophiesComingSoon from "@/components/charts/TrophiesComingSoon";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Trophy Room",
  description: "BABYMONSTER's music show wins, awards and certifications.",
  path: "/status/trophies",
  robots: { index: false },
});

export default function TrophiesPage() {
  return <TrophiesComingSoon />;
}
