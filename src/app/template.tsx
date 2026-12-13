import { ViewTransition, type ReactNode } from "react";

/**
 * App-like page change: the new page fades in and rises slightly while the header and the
 * bottom tab bar stay put (see "Page transitions" in globals.css). Only link navigations animate;
 * refreshes, filters and the browser's back gesture do not.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
