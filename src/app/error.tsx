"use client";

import { useEffect } from "react";

import { FailedView } from "@/components/ErrorViews";

/** Any page that fails while loading: keeps the header and offers another try. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <FailedView onRetry={retry} />;
}
