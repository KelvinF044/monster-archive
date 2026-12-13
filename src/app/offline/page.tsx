import type { Metadata } from "next";

import OfflineView from "@/components/app/OfflineView";

export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false, follow: false },
};

/** Shown by the service worker when a page is opened without internet and no saved copy exists. */
export default function OfflinePage() {
  return <OfflineView />;
}
